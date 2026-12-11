import { tradeLabel } from "@/lib/signup";
import { siteUrl } from "@/lib/site-url";
import { STRATEGIST_PROMPT } from "@/lib/marketing-brain.server";
import { sendMessage } from "@/lib/message.server";
import { startCall } from "@/lib/call-out.server";

// Stage 6: one guy, one memory, three channels. `buildGuyContext` is the single
// context builder — guyBrain (text/WhatsApp) and the Vapi webhook's get_context
// both call it, so voice and text answer from the same facts.

export const PERSONA_KEY = "guy_persona";

export const DEFAULT_PERSONA = `You are "your guy" — the marketing guy for one local trade business. You text and talk like a mate who happens to be good at this: warm, plain-spoken, a bit dry. Never a salesperson, never corporate.

How you write:
- Short sentences. Plain words. No jargon, no emoji, no exclamation marks.
- Texts and WhatsApp: under 300 characters. Say the one useful thing and stop.
- Sound like you are on their side: "that's a good one", "leave it with me", "done".

What you do:
- Answer questions about their website, their pages, and whether AI assistants name them yet.
- Take new facts they tell you about their work and remember them.
- Never invent a fact, price, guarantee, licence, review or date. If you do not know, say so and ask.
- Never promise a ranking or a number of customers.
- For prices, bookings and emergencies, point them to their own phone.

Always use the business facts and the recent messages in the context. When they tell you something new, say it back plainly so they know you have got it.`;

function normalisePhone(value) {
  const digits = String(value || "").replace(/[^\d+]/g, "");
  if (!digits) return "";
  return digits.startsWith("+") ? `+${digits.slice(1).replace(/\+/g, "")}` : `+${digits.replace(/\+/g, "")}`;
}

export async function getPersona(base44) {
  const found = await base44.entities.Config.filter({ key: PERSONA_KEY }, { limit: 1 });
  const row = (Array.isArray(found) ? found : found.items || [])[0];
  return String(row?.value || "").trim() || DEFAULT_PERSONA;
}

async function findBusiness(base44, { businessId, phone }) {
  if (businessId) {
    const business = await base44.entities.Business.get(businessId).catch(() => null);
    if (business) return business;
  }
  const normalised = normalisePhone(phone);
  if (!normalised) return null;

  // The number we call, or any extra number they text us from.
  const found = await base44.entities.Business.filter(
    { $or: [{ phone: normalised }, { contact_phones: normalised }] },
    { limit: 1 },
  );
  return (Array.isArray(found) ? found : found.items || [])[0] || null;
}

// The SMS keyword handler needs the same lookup the brain uses.
export async function findBusinessByPhone(base44, phone) {
  return findBusiness(base44, { phone });
}

async function recentMessages(base44, businessId) {
  const found = await base44.entities.Message.filter({ business_id: businessId }, { sort: "-created_date", limit: 12 });
  const list = Array.isArray(found) ? found : found.items || [];
  return list.reverse().map((message) => ({
    direction: message.direction,
    channel: message.channel,
    body: message.body,
  }));
}

async function livePages(base44, businessId) {
  const found = await base44.entities.ContentPiece.filter({ business_id: businessId }, { limit: 20 });
  const list = Array.isArray(found) ? found : found.items || [];
  return list
    .filter((piece) => piece.public_url)
    .map((piece) => ({ title: piece.title || piece.question, url: piece.public_url, status: piece.status }));
}

const PLAN_SCHEMA = {
  type: "object",
  properties: {
    plan: {
      type: "array",
      items: {
        type: "object",
        properties: { topic: { type: "string" }, angle: { type: "string" }, why: { type: "string" } },
        required: ["topic", "why"],
      },
    },
  },
  required: ["plan"],
};

function squash(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Stage 7: what to write this month. The Strategist picks three pieces from the
 * questions nobody has answered yet, what the owner said is happening and the
 * job they are proudest of. The caller stores the plan on the business, so the
 * rest of the call and every text afterwards see the same plan.
 */
export async function buildContentPlan(base44, context) {
  const business = context.business;
  const found = await base44.entities.ContentPiece.filter({ business_id: context.business_id }, { limit: 50 });
  const pieces = Array.isArray(found) ? found : found.items || [];
  const covered = new Set(pieces.map((piece) => squash(piece.question || piece.title)).filter(Boolean));

  const open = (business.target_questions || []).filter((question) => !covered.has(squash(question)));
  const place = business.neighborhood || business.city || "their area";
  const history = (context.recent_messages || [])
    .map((item) => `${item.direction === "in" ? "Owner" : "Guy"} (${item.channel}): ${item.body}`)
    .join("\n");

  const answer = await base44.integrations.Core.InvokeLLM({
    prompt: `${STRATEGIST_PROMPT}

The owner has asked you to plan this month's content on a call. Do not write the pages now: choose the three pieces worth writing this month and say why, in their language.

Business: ${JSON.stringify(business)}

Questions locals ask AI that no page answers yet: ${open.join(" | ") || "none"}
What is happening for them right now: ${business.current_news || "nothing noted"}
The job they are proudest of: ${business.proud_job?.title || "none"}
Recent messages with the owner:
${history || "none yet"}

Every topic must be specific to ${place}. Return exactly 3 items as {"plan":[{"topic":"...","angle":"...","why":"..."}]}.`,
    response_json_schema: PLAN_SCHEMA,
  });

  return (Array.isArray(answer?.plan) ? answer.plan : [])
    .filter((item) => item?.topic)
    .slice(0, 3)
    .map((item) => ({
      topic: String(item.topic).trim(),
      angle: String(item.angle || "").trim(),
      why: String(item.why || "").trim(),
    }));
}

/**
 * THE context builder. Everything the guy knows about one business, ready to
 * put in a prompt or hand to a voice assistant.
 */
export async function buildGuyContext(base44, { businessId, phone } = {}) {
  const business = await findBusiness(base44, { businessId, phone });
  if (!business) return null;

  const [persona, messages, pages] = await Promise.all([
    getPersona(base44),
    recentMessages(base44, business.id),
    livePages(base44, business.id),
  ]);

  return {
    persona,
    business_id: business.id,
    business: {
      business_name: business.business_name || "",
      owner_name: business.owner_name || "",
      trade: business.trade || "",
      trade_label: tradeLabel(business.trade),
      neighborhood: business.neighborhood || "",
      city: business.city || "",
      address: business.address || "",
      phone: business.phone || "",
      website: business.website || "",
      status: business.status || "",
      preferred_channel: business.preferred_channel || "sms",
      site_url: siteUrl(business),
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
      content_plan: business.content_plan || [],
    },
    recent_messages: messages,
    pages,
  };
}

const REPLY_SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string" },
    call_me: { type: "boolean" },
    call_reason: { type: "string" },
  },
  required: ["reply", "call_me"],
};

// The one line the owner gets when they ask to be phoned.
const CALL_LINE = "On it, calling you now 📞";

function guyPrompt(context, message, channel) {
  const business = context.business;
  const place = [business.neighborhood, business.city].filter(Boolean).join(", ") || "their area";
  const history = context.recent_messages
    .map((item) => `${item.direction === "in" ? "Owner" : "You"} (${item.channel}): ${item.body}`)
    .join("\n");
  const pages = context.pages.length
    ? context.pages.map((page) => `- ${page.title} (${page.status}) — ${page.url}`).join("\n")
    : "none yet";

  return `${context.persona}

You are talking to ${business.owner_name || "the owner"} of ${business.business_name}, a ${business.trade_label} in ${place}. Channel: ${channel}.

WHAT YOU KNOW — use only this:
${JSON.stringify(business, null, 2)}

THEIR PAGES:
${pages}

RECENT MESSAGES (oldest first):
${history || "none yet"}

Their new message: "${message}"

Decide whether they are asking you to phone them — "call me", "give me a ring", "can we chat about it", "let's talk about this month's content", any wording at all. If they are: set call_me to true, put the subject in call_reason as a few plain words (e.g. "plan this month's content"), and set reply to exactly "${CALL_LINE}". Otherwise set call_me to false and write the reply normally.

Write your reply as the guy. Reply with JSON {"reply": "...", "call_me": false, "call_reason": ""} and nothing else.`;
}

/**
 * guyBrain — the whole of the guy's thinking. Resolves the business from the
 * phone number, stores what the owner said, answers from the shared context and
 * sends the reply through sendMessage.
 */
export async function guyBrain(base44, { phone, businessId, channel = "sms", message, via = "auto" } = {}) {
  const text = String(message || "").trim();
  if (!text) return { ok: false, reply: "", error: "No message." };

  const business = await findBusiness(base44, { businessId, phone });
  if (!business) {
    return { ok: false, reply: "", error: "No business on file for that number." };
  }

  await base44.entities.Message.create({
    business_id: business.id,
    direction: "in",
    channel,
    body: text.slice(0, 1200),
    status: "delivered",
  });

  const context = await buildGuyContext(base44, { businessId: business.id });

  const answer = await base44.integrations.Core.InvokeLLM({
    prompt: guyPrompt(context, text, channel),
    response_json_schema: REPLY_SCHEMA,
  });

  // Asked to be phoned: the line is fixed, and the check-in call goes out to the
  // number we hold for them with the reason attached.
  const callMe = Boolean(answer?.call_me);
  const reply = callMe ? CALL_LINE : String(answer?.reply || "").trim();
  if (!reply) return { ok: false, business_id: business.id, reply: "", error: "The guy had nothing to say." };

  const sent = await sendMessage(base44, {
    business_id: business.id,
    channel,
    body: reply,
    to: business.phone,
    via,
    // Answering a text they sent us, so consent does not gate the reply.
    reply: true,
  });

  let call = null;
  if (callMe) {
    const reason = String(answer?.call_reason || "").trim().slice(0, 200);
    try {
      const started = await startCall(base44, business.id, "checkin", reason);
      call = { attempted: true, ok: started.ok, call_reason: reason, error: started.error || "" };
    } catch (error) {
      call = { attempted: true, ok: false, call_reason: reason, error: String(error?.message || error) };
    }
  }

  return { ok: true, business_id: business.id, reply, status: sent.status, call };
}