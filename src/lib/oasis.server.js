// Oasis bridge (owner: Mars). The app hands work to the Oasis back office: one room
// per business where the Visibility Monitor, Strategist, Copywriter and Critic
// teammates work together and the judges can watch. Server-only.
// Secrets: OASIS_API_KEY (Oasis Settings -> API), OASIS_ROOM_ID (demo room
// "mt-plumbing": 69c06694-b370-496e-828e-2a34f7657060).
// REST docs: https://joinoasis.com/docs/api

import { secrets } from "base44:runtime";
import { shapeRoom } from "@/lib/agent-room";
import snapshot from "@/lib/agent-room-snapshot.json";

const BASE = "https://api.joinoasis.com/api/v1";

// Teammate IDs in Mars's Oasis workspace.
export const OASIS_TEAM = {
  visibilityMonitor: "a4283f91-5d1c-4e1a-bc2a-3ee903e249ea",
  strategist: "01fdbde8-8f1c-4185-b02c-1a3c0d88dc58",
  copywriter: "5cde5000-d210-4adb-99f2-4bbee7c2514d",
  critic: "1d63a125-006b-4dc7-a502-7dd478fbc1aa",
};

function config() {
  try {
    const apiKey = secrets.get("OASIS_API_KEY");
    const roomId = secrets.get("OASIS_ROOM_ID");
    return apiKey && roomId ? { apiKey, roomId } : null;
  } catch {
    return null;
  }
}

// Posts a message in the business's Oasis room and wakes the mentioned teammates.
// Never throws: the app keeps working if Oasis is down; the result says what happened.
export async function postToOasis({ content, mentions = [], idempotencyKey }) {
  const cfg = config();
  if (!cfg) return { ok: false, reason: "OASIS_API_KEY or OASIS_ROOM_ID not set" };
  try {
    const res = await fetch(`${BASE}/rooms/${cfg.roomId}/messages`, {
      method: "POST",
      headers: { "X-API-Key": cfg.apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        content,
        mentions,
        ...(idempotencyKey ? { idempotency_key: idempotencyKey } : {}),
      }),
    });
    const body = await res.text();
    return res.ok ? { ok: true, response: body.slice(0, 500) } : { ok: false, status: res.status, reason: body.slice(0, 500) };
  } catch (error) {
    return { ok: false, reason: String(error) };
  }
}

// Latest messages of the room, for the admin "Agent room" panel.
export async function readOasisRoom(limit = 30) {
  const cfg = config();
  if (!cfg) return { ok: false, reason: "OASIS_API_KEY or OASIS_ROOM_ID not set", messages: [] };
  try {
    const res = await fetch(`${BASE}/rooms/${cfg.roomId}/messages?limit=${limit}`, {
      headers: { "X-API-Key": cfg.apiKey },
    });
    if (!res.ok) return { ok: false, status: res.status, reason: (await res.text()).slice(0, 500), messages: [] };
    const data = await res.json();
    return { ok: true, messages: data.messages || [] };
  } catch (error) {
    return { ok: false, reason: String(error), messages: [] };
  }
}

// Pipeline hooks: call these at each stage so the Oasis team works alongside the app.
export const oasisBrief = {
  // After checkVisibility(baseline)
  baseline: (business, checks) =>
    postToOasis({
      content: `New business: ${business.business_name} (${business.trade}, ${business.neighborhood}). Baseline: named in ${checks.filter((c) => c.mentioned).length} of ${checks.length} AI answers. Questions: ${checks.map((c) => c.prompt).join(" | ")}. Visibility Monitor: confirm and list who AI names instead and the sources it cites, then hand off to the Strategist.`,
      mentions: [OASIS_TEAM.visibilityMonitor],
      idempotencyKey: `baseline-${business.id}`,
    }),
  // After the interview (vapiWebhook end-of-call-report)
  interview: (business, summary, quotes = []) =>
    postToOasis({
      content: `Call done with ${business.owner_name || "the owner"} of ${business.business_name}. Summary: ${summary}. Owner quotes (verbatim): ${quotes.join(" | ") || "none"}. Strategist: build the core message, customer profiles and angles, then hand off to the Copywriter.`,
      mentions: [OASIS_TEAM.strategist],
      idempotencyKey: `interview-${business.id}`,
    }),
  // After writeWithCritic, for each page
  pageScored: (business, page, report) =>
    postToOasis({
      content: `Page "${page.title}" for ${business.business_name}: Critic score ${report.score}/100, ${report.pass ? "PASSED" : "REJECTED"}. Rounds: ${(report.history || []).map((h) => h.score).join(" -> ")}. Fixes applied: ${(report.fixes || []).join(" | ") || "none"}. Critic: double-check it and post your verdict.`,
      mentions: [OASIS_TEAM.critic],
      idempotencyKey: `page-${business.id}-${page.slug}-${report.score}`,
    }),
};

// Whole room for the Agent Room screen: main timeline plus every thread, shaped.
// Falls back to the recorded M&T run (12:39 to 12:53, 11 Dec) if Oasis can't be reached.
export async function readAgentRoom() {
  const cfg = config();
  if (cfg) {
    try {
      const headers = { "X-API-Key": cfg.apiKey };
      const res = await fetch(`${BASE}/rooms/${cfg.roomId}/messages?limit=50`, { headers });
      if (res.ok) {
        const main = await res.json();
        const roots = (main.messages || []).filter((m) => m.reply_count > 0);
        const threads = {};
        await Promise.all(
          roots.map(async (m) => {
            const r = await fetch(`${BASE}/rooms/${cfg.roomId}/threads/${m.id}`, { headers });
            if (r.ok) threads[m.id] = (await r.json()).replies?.messages || [];
          }),
        );
        return { live: true, room_id: cfg.roomId, ...shapeRoom(main.messages, threads, main.thinking_agent_ids || []) };
      }
    } catch {
      // fall through to the recording
    }
  }
  return { live: false, room_id: "69c06694-b370-496e-828e-2a34f7657060", ...snapshot };
}
