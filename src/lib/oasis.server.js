// The crew's room, kept under its old name so every caller (scan, call, content,
// the room screens) keeps working. The room itself now lives in this app:
// RoomMessage records written and run by room.server.js. Oasis is gone — no
// OASIS_API_KEY or OASIS_ROOM_ID is read anywhere.

import { demoBusiness, postToRoom, readRoom, APP_SENDER } from "@/lib/room.server";
import snapshot from "@/lib/agent-room-snapshot.json";

// Kept for existing code that looks teammates up by id (call.server.js).
export const OASIS_TEAM = {
  visibilityMonitor: "a4283f91-5d1c-4e1a-bc2a-3ee903e249ea",
  strategist: "01fdbde8-8f1c-4185-b02c-1a3c0d88dc58",
  copywriter: "5cde5000-d210-4adb-99f2-4bbee7c2514d",
  critic: "1d63a125-006b-4dc7-a502-7dd478fbc1aa",
};

// A message in the business's room, from the app, waking whoever it mentions.
export async function postToOasis(base44, businessId, { content, mentions = [] }) {
  return postToRoom(base44, { business_id: businessId, content, mentions, sender: APP_SENDER });
}

// Pipeline hooks: the room hears each stage, as it always did.
export const oasisBrief = {
  // After checkVisibility(baseline)
  baseline: (base44, business, checks) =>
    postToOasis(base44, business.id, {
      content: `New business: ${business.business_name} (${business.trade}, ${business.neighborhood}). Baseline: named in ${checks.filter((c) => c.mentioned).length} of ${checks.length} AI answers. Questions: ${checks.map((c) => c.prompt).join(" | ")}. Visibility Monitor: confirm and list who AI names instead and the sources it cites, then hand off to the Strategist.`,
      mentions: [OASIS_TEAM.visibilityMonitor],
    }),
  // After the interview (vapiWebhook end-of-call-report)
  interview: (base44, business, summary, quotes = []) =>
    postToOasis(base44, business.id, {
      content: `Call done with ${business.owner_name || "the owner"} of ${business.business_name}. Summary: ${summary}. Owner quotes (verbatim): ${quotes.join(" | ") || "none"}. Strategist: build the core message, customer profiles and angles, then hand off to the Copywriter.`,
      mentions: [OASIS_TEAM.strategist],
    }),
  // After writeWithCritic, for each page
  pageScored: (base44, business, page, report) =>
    postToOasis(base44, business.id, {
      content: `Page "${page.title}" for ${business.business_name}: Critic score ${report.score}/100, ${report.pass ? "PASSED" : "REJECTED"}. Rounds: ${(report.history || []).map((h) => h.score).join(" -> ")}. Fixes applied: ${(report.fixes || []).join(" | ") || "none"}. Critic: double-check it and post your verdict.`,
      mentions: [OASIS_TEAM.critic],
    }),
};

// Latest messages of the room, for the admin panel.
export async function readOasisRoom(base44, limit = 30) {
  const business = await demoBusiness(base44);
  if (!business) return { ok: false, reason: "No business in the room yet", messages: [] };
  const room = await readRoom(base44, business.id);
  return { ok: true, messages: room.feed.slice(-limit) };
}

// Whole room for the Agent Room screen, shaped exactly as before. `live` is
// always true now — the recording is only the replay on /room.
export async function readAgentRoom(base44) {
  const business = await demoBusiness(base44);
  if (!business) return { live: false, room_id: "", ...snapshot };
  return readRoom(base44, business.id);
}