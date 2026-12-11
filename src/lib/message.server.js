import { secrets } from "base44:runtime";

// Stage 6: the ONE place an outbound message is created. Every channel goes
// through here — the guy's replies, the voice summary, the post-publish "Done".
// Nothing else may write an `out` Message.

const TWILIO_URL = "https://api.twilio.com/2010-04-01";
const GATEWAY_PATH = "/3rdparty/v1/messages";

async function configuredProvider(base44) {
  const found = await base44.entities.Config.filter({ key: "sms_provider" }, { limit: 1 });
  const row = (Array.isArray(found) ? found : found.items || [])[0];
  const value = String(row?.value || secrets.get("SMS_PROVIDER") || "")
    .trim()
    .toLowerCase();
  return value === "twilio" || value === "gateway" ? value : "";
}

async function sendTwilio(number, body) {
  const sid = secrets.get("TWILIO_ACCOUNT_SID");
  const token = secrets.get("TWILIO_AUTH_TOKEN");
  const from = secrets.get("TWILIO_FROM_NUMBER");
  if (!sid || !token || !from) return { ok: false, error: "Twilio secrets missing" };

  const response = await fetch(`${TWILIO_URL}/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${sid}:${token}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ To: number, From: from, Body: body }).toString(),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) return { ok: false, error: data?.message || `Twilio answered ${response.status}` };
  return { ok: true, provider_id: data?.sid || "" };
}

async function sendGateway(number, body) {
  const url = secrets.get("SMS_GATEWAY_URL");
  const user = secrets.get("SMS_GATEWAY_USERNAME");
  const pass = secrets.get("SMS_GATEWAY_PASSWORD");
  if (!url || !user || !pass) return { ok: false, error: "sms-gate.app secrets missing" };

  const response = await fetch(`${url.replace(/\/+$/, "")}${GATEWAY_PATH}`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${user}:${pass}`)}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message: body, phoneNumbers: [number] }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) return { ok: false, error: data?.message || `sms-gate.app answered ${response.status}` };
  return { ok: true, provider_id: data?.id || "" };
}

async function businessFor(base44, businessId) {
  return base44.entities.Business.get(businessId).catch(() => null);
}

/**
 * Create the outbound Message and, where a channel can deliver it, deliver it.
 * `via`:
 *   auto  — send it (SMS through the configured provider)
 *   twiml — an inbound webhook is replying in its TwiML, so it is already sent
 *   agent — the WhatsApp agent sends the reply itself
 * `reply` — the owner texted us first, so a reply goes out even without consent.
 * With no SMS provider configured the message is still saved, as not_sent.
 */
export async function sendMessage(base44, { business_id, channel, body, to, via = "auto", reply = false }) {
  const text = String(body || "").trim();
  if (!business_id || !text) return { ok: false, status: "not_sent", error: "Nothing to send." };

  let status = "not_sent";
  let status_reason = "";
  let provider_id = "";
  let error = "";

  if (channel === "sms") {
    if (via === "twiml") {
      status = "sent";
    } else {
      const business = await businessFor(base44, business_id);
      // A2P: we only start a text to a business that ticked the consent box.
      if (!reply && business?.sms_consent !== true) {
        status_reason = "no_consent";
      } else {
        const provider = await configuredProvider(base44);
        if (provider) {
          const number = to || business?.phone || "";
          const result = number
            ? provider === "twilio"
              ? await sendTwilio(number, text)
              : await sendGateway(number, text)
            : { ok: false, error: "No phone number on this business" };
          if (result.ok) {
            status = "sent";
            provider_id = result.provider_id || "";
          } else {
            status = "failed";
            error = result.error || "";
          }
        }
      }
    }
  } else if (channel === "whatsapp") {
    // The in-app agent delivers this one on the channel; we keep the record.
    status = via === "agent" || via === "auto" ? "sent" : "not_sent";
  }

  const message = await base44.entities.Message.create({
    business_id,
    direction: "out",
    channel,
    body: text.slice(0, 1200),
    status,
    status_reason,
    provider_id,
  });

  return { ok: status === "sent", status, message, error };
}