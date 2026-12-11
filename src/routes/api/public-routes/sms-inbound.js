import { createFileRoute } from "@tanstack/react-router";
import { guyBrain } from "@/lib/brain.server";
import { handleKeyword } from "@/lib/consent.server";

// PUBLIC: the SMS provider posts here. Two shapes, one brain.
//   Twilio    — form-encoded (From, Body), answers with TwiML so the reply is the
//               text message itself.
//   sms-gate  — JSON webhook, answers with the reply as JSON.

const esc = (value) =>
  String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

function twiml(reply) {
  const message = reply ? `<Message>${esc(reply)}</Message>` : "";
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<Response>${message}</Response>`, {
    status: 200,
    headers: { "Content-Type": "text/xml; charset=utf-8" },
  });
}

function firstValue(...values) {
  for (const value of values) {
    const text = String(value || "").trim();
    if (text) return text;
  }
  return "";
}

export const Route = createFileRoute("/api/public-routes/sms-inbound")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const base44 = context.getBase44().asServiceRole;
        const type = request.headers.get("content-type") || "";

        // sms-gate.app JSON webhook
        if (type.includes("application/json")) {
          const body = await request.json().catch(() => ({}));
          const from = firstValue(body?.from, body?.sender, body?.source, body?.phoneNumber);
          const text = firstValue(body?.message, body?.body, body?.text);

          // Opt-out, opt-in and help are answered before the guy ever sees them.
          const keyword = await handleKeyword(base44, { phone: from, message: text, channel: "sms", via: "auto" });
          if (keyword.handled) {
            return Response.json({ ok: true, reply: keyword.reply, status: keyword.status || "", call: null });
          }

          const result = await guyBrain(base44, { phone: from, channel: "sms", message: text });
          return Response.json({
            ok: result.ok,
            reply: result.reply,
            status: result.status || "",
            call: result.call || null,
          });
        }

        // Twilio form post — the TwiML reply is the outbound message.
        const form = await request.formData().catch(() => null);
        const from = firstValue(form?.get("From"), form?.get("from"));
        const text = firstValue(form?.get("Body"), form?.get("body"));

        const keyword = await handleKeyword(base44, { phone: from, message: text, channel: "sms", via: "twiml" });
        if (keyword.handled) return twiml(keyword.reply);

        const result = await guyBrain(base44, { phone: from, channel: "sms", message: text, via: "twiml" });
        return twiml(result.reply);
      },
    },
  },
});