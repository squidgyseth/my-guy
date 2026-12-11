import { secrets } from "base44:runtime";

// Stage 7: the ONE place an outbound call is placed. guyBrain calls it when the
// owner asks to be phoned ("call me"), and the admin Call tab calls it directly.
// It sits apart from call.server.js so brain.server.js can use it without a
// circular import — call.server.js already reads the guy context.

const VAPI_CALL_URL = "https://api.vapi.ai/call";

export async function startCall(base44, businessId, mode = "interview", reason = "") {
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
          call_reason: reason,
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
      // The reason rides on the call too, so get_context finds it even when the
      // assistant does not pass it as a tool argument.
      metadata: { business_id: business.id, mode, call_reason: reason },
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