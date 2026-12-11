import { waitUntil } from "base44:runtime";
import { tradeLabel } from "@/lib/signup";
import { generateContent } from "@/lib/content.server";
import { buildContentPlan, buildGuyContext, findBusinessByPhone } from "@/lib/brain.server";
import { startScanInBackground } from "@/lib/scan.server";
import { sendMessage } from "@/lib/message.server";
import { OASIS_TEAM, oasisBrief, postToOasis } from "@/lib/oasis.server";
import { logActivity } from "@/lib/activity.server";
import { detectFromHomepage, normaliseWebsite } from "@/lib/site-detect.server";

// Outbound calls live in their own module so brain.server.js can place one
// without importing this file. Re-exported so callers stay as they were.
export { startCall } from "@/lib/call-out.server";

// Writing three pages takes longer than one request should hold, so it runs
// after the response. Status flips to content_ready when it finishes.
function generateInBackground(base44, businessId) {
  waitUntil(generateContent(base44, businessId).catch(() => {}));
}

const ARRAY_FIELDS = ["services", "service_area", "differentiators", "owner_quotes"];

// Every function here takes a service-role client: the webhook is public and the
// admin buttons bypass the admin-only record rules on purpose.

const EXTRACT_SCHEMA = {
  type: "object",
  properties: {
    services: { type: "array", items: { type: "string" } },
    service_area: { type: "array", items: { type: "string" } },
    differentiators: { type: "array", items: { type: "string" } },
    owner_quotes: { type: "array", items: { type: "string" } },
    proud_job: {
      type: "object",
      properties: { title: { type: "string" }, story: { type: "string" }, location: { type: "string" } },
    },
    current_news: { type: "string" },
    tone_notes: { type: "string" },
    summary: { type: "string" },
  },
  required: ["summary"],
};

function extractPrompt(business, transcript) {
  const place = [business.neighborhood, business.city].filter(Boolean).join(", ");
  return `Below is a transcript of a phone call between My Guy and the owner of ${business.business_name}, a ${tradeLabel(business.trade)} in ${place || "an unknown area"}.

Pull out only what the owner actually said. Never invent, never tidy their words into marketing.

- services: the jobs they do, in their words.
- service_area: the neighbourhoods or towns they cover.
- differentiators: what makes them different (licences, years in business, guarantees, specialities).
- owner_quotes: 2 to 4 short quotes, as close to verbatim as possible, that sound like the owner.
- proud_job: { title, story, location } for the job they are proudest of (empty object if none).
- current_news: anything happening right now (new van, new hire, busy season) — "" if none.
- tone_notes: how they speak, so we can write the way they talk.
- summary: 2 or 3 plain sentences on what was learned.

Transcript:
${transcript}`;
}

export async function extractFromTranscript(base44, business, transcript) {
  return base44.integrations.Core.InvokeLLM({
    prompt: extractPrompt(business, transcript),
    response_json_schema: EXTRACT_SCHEMA,
  });
}

// Merges the owner's answers onto the business without wiping what the scan or
// an earlier call already found.
async function applyExtraction(base44, businessId, data) {
  const business = await base44.entities.Business.get(businessId);
  const patch = {};

  for (const field of ARRAY_FIELDS) {
    const incoming = (Array.isArray(data?.[field]) ? data[field] : []).map((v) => String(v).trim()).filter(Boolean);
    if (incoming.length === 0) continue;
    const existing = Array.isArray(business[field]) ? business[field] : [];
    const seen = new Set(existing.map((v) => String(v).trim().toLowerCase()));
    const merged = [...existing];
    for (const value of incoming) {
      const key = value.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(value);
    }
    patch[field] = merged;
  }

  if (data?.proud_job && typeof data.proud_job === "object" && Object.keys(data.proud_job).length) {
    patch.proud_job = data.proud_job;
  }
  if (data?.current_news) patch.current_news = String(data.current_news).trim();
  if (data?.tone_notes) patch.tone_notes = String(data.tone_notes).trim();

  if (Object.keys(patch).length === 0) return null;
  return base44.entities.Business.update(businessId, patch);
}

// The owner gets one voice-summary message per call. It goes through
// sendMessage like every other outbound message; voice has no delivery path, so
// it is stored as not_sent.
async function saveVoiceSummary(base44, businessId, summary) {
  const body = String(summary || "").trim().slice(0, 300);
  if (!body) return null;
  const sent = await sendMessage(base44, { business_id: businessId, channel: "voice", body });
  return sent.message || null;
}

// The manual fallback: a transcript pasted from wherever, extracted the same way.
export async function saveTranscript(base44, businessId, transcript) {
  const text = String(transcript || "").trim();
  if (text.length < 20) return { ok: false, error: "That transcript is too short to work with." };

  const business = await base44.entities.Business.get(businessId);
  const extracted = await extractFromTranscript(base44, business, text);

  const interview = await base44.entities.Interview.create({
    business_id: businessId,
    status: "pasted",
    transcript: text,
    summary: extracted?.summary || "",
    extracted,
  });

  await applyExtraction(base44, businessId, extracted);
  await base44.entities.Business.update(businessId, { status: "interviewed" });
  await saveVoiceSummary(base44, businessId, extracted?.summary || "");
  // The room hears the interview. Never blocks or fails the pipeline.
  await oasisBrief.interview(business, extracted?.summary || "", (extracted?.owner_quotes || []).filter(Boolean));

  // A finished interview is the trigger: write the pages, then mark content_ready.
  generateInBackground(base44, businessId);

  return { ok: true, interview_id: interview.id };
}

function parseArguments(value) {
  if (!value) return {};
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
}

async function runTool(base44, name, args, message) {
  const businessId = args.business_id || message?.call?.metadata?.business_id || "";
  // The caller's own number is the fallback key: the same one guyBrain uses.
  const phone = args.phone || message?.call?.customer?.number || "";

  if (name === "get_context") {
    // The exact same builder guyBrain uses, so the voice assistant answers from
    // the same facts, persona and thread as the texts.
    const context = await buildGuyContext(base44, { businessId, phone });
    if (!context) return { error: "No business on file." };

    // A check-in call carries its reason: startCall puts it on the call metadata,
    // and the assistant can pass it as an argument too.
    const reason = String(
      args.call_reason ||
        message?.call?.metadata?.call_reason ||
        message?.call?.assistantOverrides?.variableValues?.call_reason ||
        "",
    ).trim();

    // The demo business is flagged so the assistant knows it is a live demo.
    const demo = /m\s*(?:&|and)\s*t/i.test(context.business.business_name || "") && /plumbing/i.test(context.business.business_name || "");

    if (!reason) return demo ? { DEMO_BUSINESS: "yes", ...context } : context;

    // The reason and the plan come first so the assistant leads with them.
    const extra = { call_reason: reason };
    if (demo) extra.DEMO_BUSINESS = "yes";
    // A content check-in gets the plan to walk the owner through: the Strategist
    // picks the three pieces, the plan is kept on the business so the next call
    // (and every text) sees it, and the Oasis room is briefed with it.
    if (/content|page|post|blog|month/i.test(reason)) {
      let plan = Array.isArray(context.business.content_plan) ? context.business.content_plan : [];
      try {
        const fresh = await buildContentPlan(base44, context);
        if (fresh.length) plan = fresh;
      } catch {
        // Keep the plan we already hold rather than losing the call.
      }
      if (plan.length) {
        await base44.entities.Business.update(context.business_id, {
          content_plan: plan,
          content_plan_at: new Date().toISOString(),
        });
        await postToOasis({
          content: `Check-in call with ${context.business.owner_name || "the owner"} of ${context.business.business_name} about this month's content. Plan: ${plan
            .map((item, i) => `${i + 1}. ${item.topic} (${item.why})`)
            .join(" | ")}. Strategist: pressure-test these angles and hand the chosen ones to the Copywriter.`,
          mentions: [OASIS_TEAM.strategist],
          idempotencyKey: `plan-${context.business_id}-${new Date().toISOString().slice(0, 10)}`,
        });
      }
      extra.content_plan = plan;
    }
    return { ...extra, ...context };
  }

  // "My website is mtplumbing.com": read the homepage fast, say who they are
  // back on the call, then run the full scan in the background.
  if (name === "set_website") {
    const website = normaliseWebsite(args.url);
    if (!website) return { error: "No website given." };

    const business =
      (await findBusinessByPhone(base44, phone)) ||
      (businessId ? await base44.entities.Business.get(businessId).catch(() => null) : null);

    const detected = await detectFromHomepage(base44, website);

    if (!business) {
      // Not on file: still read the site so the call is not a dead end.
      return {
        saved: false,
        website,
        found: detected,
        reply: detected?.name
          ? `Found it: ${detected.name}. I've got the site, but I don't have your details on file yet.`
          : "I couldn't read that site. Say the address again and I'll try once more.",
      };
    }

    const patch = { website, site_mode: "blog" };
    if (!business.business_name && detected?.name) patch.business_name = detected.name;
    if (!business.trade && detected?.trade) patch.trade = detected.trade;
    if (!business.neighborhood && detected?.neighborhood) patch.neighborhood = detected.neighborhood;
    const saved = await base44.entities.Business.update(business.id, patch);

    await logActivity(base44, business.id, `Got your website: ${detected?.host || website}`);
    if (detected?.name) {
      await logActivity(
        base44,
        business.id,
        `Found you: ${detected.name}${detected.trade ? `, ${tradeLabel(detected.trade).toLowerCase()}` : ""}${detected.neighborhood ? `, ${detected.neighborhood}` : ""}`,
      );
    }

    startScanInBackground(base44, business.id);

    const host = detected?.host || website;
    const trade = detected?.trade ? tradeLabel(detected.trade).toLowerCase() : "";
    const place = detected?.neighborhood || "";
    const since = /^\d{4}$/.test(detected?.since || "") ? ` since ${detected.since}` : "";
    const kind = trade && place ? `a ${trade} in ${place}` : trade ? `a ${trade}` : place ? `based in ${place}` : "";
    const reply = detected?.name
      ? `Found it: ${detected.name}${kind ? `, ${kind}` : ""}${since}. I'm reading the rest now.`
      : `Got it, I'm having a look at ${host} now. Your board will update in a minute.`;

    return {
      saved: true,
      business_id: saved?.id || business.id,
      website,
      found: detected,
      reply,
    };
  }

  if (!businessId) return { error: "No business_id." };

  if (name === "save_update") {
    const patch = {};
    for (const field of ARRAY_FIELDS) {
      if (Array.isArray(args[field]) && args[field].length) patch[field] = args[field];
    }
    if (args.proud_job && typeof args.proud_job === "object") patch.proud_job = args.proud_job;
    if (args.current_news) patch.current_news = String(args.current_news);
    if (args.tone_notes) patch.tone_notes = String(args.tone_notes);
    if (Object.keys(patch).length === 0) return { saved: false };

    await applyExtraction(base44, businessId, patch);
    return { saved: true, fields: Object.keys(patch) };
  }

  if (name === "request_page") {
    const question = String(args.question || args.topic || "").trim();
    if (!question) return { error: "No question given." };
    const piece = await base44.entities.ContentPiece.create({
      business_id: businessId,
      question,
      status: "draft",
    });
    return { requested: question, page_id: piece.id };
  }

  return { error: `Unknown tool: ${name}` };
}

async function runToolCalls(base44, message) {
  const list = message.toolCallList || message.toolCalls || [];
  const results = [];

  for (const item of list) {
    const name = item?.function?.name || "";
    const args = parseArguments(item?.function?.arguments);
    let payload;
    try {
      payload = await runTool(base44, name, args, message);
    } catch (error) {
      payload = { error: String(error?.message || error) };
    }
    results.push({ toolCallId: item.id, result: JSON.stringify(payload) });
  }

  return results;
}

// Vapi's status-update: ringing / in-progress / ended. The owner board shows a
// live banner while the interview says in_call.
const LIVE_CALL_STATUSES = new Set(["ringing", "queued", "forwarding", "in-progress"]);

async function recordCallStatus(base44, message) {
  const call = message.call || {};
  const callId = call.id || message.callId || "";
  if (!callId) return {};

  const status = String(message.status || call.status || "").toLowerCase();
  const phone = call.customer?.number || message.customer?.number || "";

  const found = await base44.entities.Interview.filter({ vapi_call_id: callId }, { limit: 1 });
  const interview = (Array.isArray(found) ? found : found.items || [])[0] || null;

  if (LIVE_CALL_STATUSES.has(status)) {
    if (interview) {
      if (interview.status !== "in_call") {
        await base44.entities.Interview.update(interview.id, {
          status: "in_call",
          started_at: interview.started_at || new Date().toISOString(),
        });
      }
      return {};
    }

    const business = await findBusinessByPhone(base44, phone);
    if (!business) return {};

    await base44.entities.Interview.create({
      business_id: business.id,
      vapi_call_id: callId,
      status: "in_call",
      started_at: new Date().toISOString(),
    });
    await logActivity(base44, business.id, "Call started");
    return {};
  }

  if (status === "ended" || status === "completed") {
    if (!interview || interview.status === "ended") return {};
    await base44.entities.Interview.update(interview.id, {
      status: "ended",
      started_at: interview.started_at || interview.created_date,
      ended_at: new Date().toISOString(),
    });
    await logActivity(base44, interview.business_id, "Call finished");
  }

  return {};
}

async function recordCallReport(base44, message) {
  const call = message.call || {};
  const callId = call.id || message.callId || "";
  const metadataId = call.metadata?.business_id || message.metadata?.business_id || "";

  let interview = null;
  if (callId) {
    const found = await base44.entities.Interview.filter({ vapi_call_id: callId }, { limit: 1 });
    interview = (Array.isArray(found) ? found : found.items || [])[0] || null;
  }
  if (!interview && metadataId) {
    const found = await base44.entities.Interview.filter(
      { business_id: metadataId },
      { sort: "-created_date", limit: 1 },
    );
    interview = (Array.isArray(found) ? found : found.items || [])[0] || null;
  }

  const businessId = metadataId || interview?.business_id || "";
  if (!businessId) return {};

  const transcript = message.artifact?.transcript || message.transcript || "";
  const summary = message.analysis?.summary || "";
  let structured = message.analysis?.structuredData || null;
  const recording = message.recordingUrl || message.artifact?.recordingUrl || "";

  const business = await base44.entities.Business.get(businessId);
  if (!structured || Object.keys(structured).length === 0) {
    if (transcript) structured = await extractFromTranscript(base44, business, transcript);
  }

  const announceEnd = interview?.status !== "ended";

  const record = {
    vapi_call_id: callId || interview?.vapi_call_id || "",
    status: "ended",
    started_at: interview?.started_at || call.startedAt || new Date().toISOString(),
    ended_at: new Date().toISOString(),
    transcript,
    summary: summary || structured?.summary || "",
    extracted: { ...(structured || {}), _raw: message },
    recording_url: recording,
  };

  if (interview) await base44.entities.Interview.update(interview.id, record);
  else await base44.entities.Interview.create({ business_id: businessId, ...record });
  if (announceEnd) await logActivity(base44, businessId, "Call finished");

  await applyExtraction(base44, businessId, structured || {});
  await base44.entities.Business.update(businessId, { status: "interviewed" });
  await saveVoiceSummary(base44, businessId, summary || structured?.summary || "");
  // The room hears the interview. Never blocks or fails the pipeline.
  await oasisBrief.interview(
    business,
    summary || structured?.summary || "",
    (structured?.owner_quotes || business.owner_quotes || []).filter(Boolean),
  );

  // A finished interview is the trigger: write the pages, then mark content_ready.
  generateInBackground(base44, businessId);

  return {};
}

export async function handleVapiMessage(base44, message) {
  if (message?.type === "tool-calls") {
    return { results: await runToolCalls(base44, message) };
  }
  if (message?.type === "end-of-call-report") {
    return recordCallReport(base44, message);
  }
  if (message?.type === "status-update") {
    return recordCallStatus(base44, message);
  }
  // Every other message type: answer 200 {} and move on.
  return {};
}