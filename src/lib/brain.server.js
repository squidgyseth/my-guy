import { tradeLabel } from "@/lib/signup";
import { siteUrl } from "@/lib/site-url";
import { sendMessage } from "@/lib/message.server";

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

  const found = await base44.entities.Business.filter({ phone: normalised }, { limit: 1 });
  return (Array.isArray(found) ? found : found.items || [])[0] || null;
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
    },
    recent_messages: messages,
    pages,
  };
}

const REPLY_SCHEMA = {
  type: "object",
  properties: { reply: { type: "string" } },
  required: ["reply"],
};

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

Write your reply as the guy. Reply with JSON {"reply": "..."} and nothing else.`;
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

  const reply = String(answer?.reply || "").trim();
  if (!reply) return { ok: false, business_id: business.id, reply: "", error: "The guy had nothing to say." };

  const sent = await sendMessage(base44, {
    business_id: business.id,
    channel,
    body: reply,
    to: business.phone,
    via,
  });

  return { ok: true, business_id: business.id, reply, status: sent.status };
}