import { secrets, waitUntil } from "base44:runtime";
import { tradeLabel } from "@/lib/signup";
import { generateContent } from "@/lib/content.server";

// Writing three pages takes longer than one request should hold, so it runs
// after the response. Status flips to content_ready when it finishes.
function generateInBackground(base44, businessId) {
  waitUntil(generateContent(base44, businessId).catch(() => {}));
}

const VAPI_CALL_URL = "https://api.vapi.ai/call";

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

// The owner gets one voice-summary message per call. No SMS provider is wired
// yet, so it is stored as not_sent.
async function saveVoiceSummary(base44, businessId, summary) {
  const body = String(summary || "").trim().slice(0, 300);
  if (!body) return null;
  return base44.entities.Message.create({
    business_id: businessId,
    direction: "out",
    channel: "voice",
    body,
    status: "not_sent",
  });
}

export async function startCall(base44, businessId, mode = "interview") {
  const business = await base44.entities.Business.get(businessId);

  const apiKey = secrets.get("VAPI_API_KEY");
  const assistantId = secrets.get("VAPI_ASSISTANT_ID");
  const phoneNumberId = secrets.get("VAPI_PHONE_NUMBER_ID");

  if (!apiKey || !assistantId || !phoneNumberId) {
    return {
      ok: false,
      error: "Vapi not configured — add VAPI_API_KEY, VAPI_ASSISTANT_ID and VAPI_PHONE_NUMBER_ID in Secrets.",
    };
  }
  if (!business.phone) {
    return { ok: false, error: "This business has no phone number yet — add one on the Profile tab." };
  }

  const response = await fetch(VAPI_CALL_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      assistantId,
      phoneNumberId,
      customer: { number: business.phone, name: business.owner_name || business.business_name },
      assistantOverrides: {
        variableValues: {
          call_mode: mode,
          business_id: business.id,
          owner_name: business.owner_name || "",
          business_name: business.business_name || "",
          trade: business.trade || "",
          neighborhood: business.neighborhood || "",
          city: business.city || "",
          scan_summary: business.scan_summary || "",
          top_gap: (business.gaps || [])[0] || "",
          top_question: (business.target_questions || [])[0] || "",
        },
      },
      metadata: { business_id: business.id, mode },
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return { ok: false, error: data?.message || data?.error || `Vapi refused the call (${response.status}).` };
  }

  await base44.entities.Interview.create({
    business_id: businessId,
    vapi_call_id: data.id || "",
    status: "calling",
  });
  await base44.entities.Business.update(businessId, { status: "calling" });

  return { ok: true, interview_id: data.id || "" };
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
  if (!businessId) return { error: "No business_id." };

  if (name === "get_context") {
    const business = await base44.entities.Business.get(businessId);
    return {
      business_name: business.business_name,
      owner_name: business.owner_name || "",
      trade: business.trade || "",
      neighborhood: business.neighborhood || "",
      city: business.city || "",
      address: business.address || "",
      phone: business.phone || "",
      website: business.website || "",
      scan_summary: business.scan_summary || "",
      gaps: business.gaps || [],
      target_questions: business.target_questions || [],
      services: business.services || [],
      service_area: business.service_area || [],
      differentiators: business.differentiators || [],
      owner_quotes: business.owner_quotes || [],
      proud_job: business.proud_job || {},
      current_news: business.current_news || "",
      tone_notes: business.tone_notes || "",
    };
  }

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

  const record = {
    vapi_call_id: callId || interview?.vapi_call_id || "",
    status: "ended",
    transcript,
    summary: summary || structured?.summary || "",
    extracted: { ...(structured || {}), _raw: message },
    recording_url: recording,
  };

  if (interview) await base44.entities.Interview.update(interview.id, record);
  else await base44.entities.Interview.create({ business_id: businessId, ...record });

  await applyExtraction(base44, businessId, structured || {});
  await base44.entities.Business.update(businessId, { status: "interviewed" });
  await saveVoiceSummary(base44, businessId, summary || structured?.summary || "");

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
  // Every other message type: answer 200 {} and move on.
  return {};
}