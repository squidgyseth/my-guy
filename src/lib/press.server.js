// Sends one press pitch, and only after the owner approved it. Server-only.
//
// Three locks, all required before an email leaves:
//   1. The owner's approval travels with the call: every OWNER_CONFIRMS item ticked,
//      the final copy and the recipient approved, a sender name and a reply address.
//   2. The caller is a signed-in admin of the app (the owner's account).
//   3. The secret PRESS_SENDING_ENABLED is "true", with RESEND_API_KEY and
//      PRESS_FROM_EMAIL set. Unset (the demo), the function returns the exact email it
//      would send and sends nothing.
// Outlets that only take a web form are never emailed: the owner submits the form.

import { secrets } from "base44:runtime";
import { OWNER_CONFIRMS, PITCHES } from "@/lib/press";

function secret(name) {
  try {
    return secrets.get(name) || "";
  } catch {
    return "";
  }
}

function fillSender(body, sender) {
  return body.replace(/\[OWNER TO CONFIRM: sender name\]/g, sender);
}

export function checkApproval(pitch, approval) {
  const missing = [];
  for (const item of OWNER_CONFIRMS) {
    if (!approval?.confirms?.[item.id]) missing.push(item.label);
  }
  for (const item of pitch.owner_confirms_extra || []) {
    if (!approval?.confirms?.[item.id]) missing.push(item.label);
  }
  if (!approval?.final_copy) missing.push("Owner approves the final copy");
  if (!approval?.recipient) missing.push(`Owner approves the recipient: ${pitch.outlet}`);
  if (!approval?.sender_name?.trim()) missing.push("Sender name");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(approval?.reply_to || "")) missing.push("Reply address");
  return missing;
}

async function isAdmin(context) {
  try {
    const user = await context.getBase44().auth.me();
    return user?.role === "admin";
  } catch {
    return false;
  }
}

export async function sendPitch(context, { pitchId, approval }) {
  const pitch = PITCHES.find((item) => item.id === pitchId);
  if (!pitch) return { ok: false, sent: false, reason: "Unknown pitch" };

  const missing = checkApproval(pitch, approval);
  if (missing.length) return { ok: false, sent: false, reason: "Owner approval incomplete", missing };

  const email = {
    to: pitch.contact.email || null,
    form: pitch.contact.form || null,
    subject: pitch.subject,
    body: fillSender(pitch.body, approval.sender_name.trim()),
    reply_to: approval.reply_to,
  };

  if (!email.to) {
    return {
      ok: true,
      sent: false,
      mode: "form",
      reason: `${pitch.outlet} takes pitches through its own form. The owner submits it by hand.`,
      email,
    };
  }

  const enabled = secret("PRESS_SENDING_ENABLED") === "true";
  const apiKey = secret("RESEND_API_KEY");
  const from = secret("PRESS_FROM_EMAIL");
  if (!enabled || !apiKey || !from) {
    return {
      ok: true,
      sent: false,
      mode: "held",
      reason: "Sending is switched off on this app. This is the exact email that would go, and nothing went.",
      email,
    };
  }

  if (!(await isAdmin(context))) {
    return { ok: false, sent: false, reason: "Only the owner's admin account can send." };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `${approval.sender_name.trim()} <${from}>`,
      to: [email.to],
      reply_to: email.reply_to,
      subject: email.subject,
      text: email.body,
    }),
  });
  const text = await res.text();
  return res.ok
    ? { ok: true, sent: true, mode: "sent", email, provider: text.slice(0, 200) }
    : { ok: false, sent: false, mode: "error", reason: text.slice(0, 300), email };
}
