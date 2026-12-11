import { findBusinessByPhone } from "@/lib/brain.server";
import { sendMessage } from "@/lib/message.server";

// A2P 10DLC: opt-out, opt-in and help are answered here, before the guy ever
// sees the message. Carriers require these exact keywords to be handled.

export const SUPPORT_EMAIL_KEY = "SUPPORT_EMAIL";
const SUPPORT_PLACEHOLDER = "SUPPORT_EMAIL";

export async function supportEmail(base44) {
  const found = await base44.entities.Config.filter({ key: SUPPORT_EMAIL_KEY }, { limit: 1 });
  const row = (Array.isArray(found) ? found : found.items || [])[0];
  return String(row?.value || "").trim() || SUPPORT_PLACEHOLDER;
}

const STOP_WORDS = ["STOP", "STOPALL", "UNSUBSCRIBE", "CANCEL", "END", "QUIT"];
const START_WORDS = ["START", "UNSTOP"];
const HELP_WORDS = ["HELP", "INFO"];

// Only a message that is just the keyword counts, as the carriers specify.
export function keywordFor(text) {
  const word = String(text || "")
    .trim()
    .toUpperCase()
    .replace(/[.!?]+$/, "");
  if (STOP_WORDS.includes(word)) return "stop";
  if (START_WORDS.includes(word)) return "start";
  if (HELP_WORDS.includes(word)) return "help";
  return null;
}

/**
 * Handle one keyword message. Returns { handled: false } when the message is
 * not a keyword, so the caller hands it to the brain as usual.
 */
export async function handleKeyword(base44, { phone, message, channel = "sms", via = "auto" }) {
  const keyword = keywordFor(message);
  if (!keyword) return { handled: false };

  const business = await findBusinessByPhone(base44, phone);
  if (!business) return { handled: false };

  await base44.entities.Message.create({
    business_id: business.id,
    direction: "in",
    channel,
    body: String(message).slice(0, 200),
    status: "delivered",
  });

  let reply;
  if (keyword === "stop") {
    await base44.entities.Business.update(business.id, {
      sms_consent: false,
      sms_consent_at: new Date().toISOString(),
    });
    reply = "My Guy: you're unsubscribed and won't get more texts. Reply START to resubscribe.";
  } else if (keyword === "start") {
    await base44.entities.Business.update(business.id, {
      sms_consent: true,
      sms_consent_at: new Date().toISOString(),
    });
    reply = "My Guy: you're back on. Reply STOP to opt out.";
  } else {
    const email = await supportEmail(base44);
    reply = `My Guy: AI marketing help for local trades. Questions: ${email}. Msg & data rates may apply. Reply STOP to opt out.`;
  }

  const sent = await sendMessage(base44, {
    business_id: business.id,
    channel,
    body: reply,
    to: business.phone,
    via,
    reply: true,
  });

  return { handled: true, reply, status: sent.status, business_id: business.id };
}