// Site Builder → Base44 (owner: Mars). The Site Builder teammate in Oasis writes the
// client's one-page site outline and a Base44 build prompt. This module picks up its
// latest brief from the business's Oasis room, asks Base44 to build the site as a new
// app in our workspace, and posts the link back in the room for the Critic and the
// owner. Server-only.
// Secrets: OASIS_API_KEY, OASIS_ROOM_ID (as in oasis.server.js) and BASE44_API_TOKEN
// (a personal access token of the agency workspace: Base44 > Workspace settings >
// API keys and tokens).

import { secrets } from "base44:runtime";
import { extractJson } from "@/lib/agent-room";

const OASIS = "https://api.joinoasis.com/api/v1";
const BASE44 = "https://app.base44.com/api";
export const SITE_BUILDER_ID = "4619ccf1-a6ce-49d9-95de-52ece769011c";
const CRITIC_ID = "1d63a125-006b-4dc7-a502-7dd478fbc1aa";

const LOOK =
  "Look: My Guy brand. Geist font, ink #0B0B0B on paper #FAFAF7, one red accent #FF4A1C for the call to action only. Small banner at top: Draft prepared by My Guy, not published.";

function secret(name) {
  try {
    return secrets.get(name) || null;
  } catch {
    return null;
  }
}

// Latest Site Builder message in the room (main timeline and threads) that carries
// a base44_prompt, newest round first.
export async function latestSiteBrief() {
  const apiKey = secret("OASIS_API_KEY");
  const roomId = secret("OASIS_ROOM_ID");
  if (!apiKey || !roomId) return { ok: false, reason: "OASIS_API_KEY or OASIS_ROOM_ID not set" };
  const headers = { "X-API-Key": apiKey };
  const res = await fetch(`${OASIS}/rooms/${roomId}/messages?limit=50`, { headers });
  if (!res.ok) return { ok: false, reason: `Oasis ${res.status}` };
  const main = (await res.json()).messages || [];
  const all = [...main];
  await Promise.all(
    main
      .filter((m) => m.reply_count > 0)
      .map(async (m) => {
        const r = await fetch(`${OASIS}/rooms/${roomId}/threads/${m.id}`, { headers });
        if (r.ok) all.push(...((await r.json()).replies?.messages || []));
      }),
  );
  const briefs = all
    .filter((m) => m.sender_id === SITE_BUILDER_ID)
    .map((m) => ({ message: m, data: extractJson(m.content) }))
    .filter((b) => b.data?.base44_prompt && b.data?.outline)
    .sort((a, b) => (a.message.sent_at < b.message.sent_at ? 1 : -1));
  if (!briefs.length) return { ok: false, reason: "No Site Builder brief with a base44_prompt in the room yet" };
  const { message, data } = briefs[0];
  return { ok: true, roomId, apiKey, message, data };
}

// The Site Builder's own words go to Base44 unchanged, followed by its outline.
export function base44Prompt(data) {
  return `${data.base44_prompt}\n\nRevised outline (from the Site Builder agent, Oasis):\n${JSON.stringify(data.outline, null, 1)}\n\n${LOOK}`;
}

export async function buildSiteFromOasis({ businessName = "M&T Plumbing & Heating" } = {}) {
  const token = secret("BASE44_API_TOKEN");
  if (!token) return { ok: false, reason: "BASE44_API_TOKEN not set" };
  const brief = await latestSiteBrief();
  if (!brief.ok) return brief;

  const res = await fetch(`${BASE44}/apps`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      name: `${businessName} site (draft by My Guy)`,
      user_description: "One-page site written by the My Guy Site Builder agent in Oasis, built by Base44.",
      initial_message: { content: base44Prompt(brief.data) },
    }),
  });
  if (!res.ok) return { ok: false, reason: `Base44 ${res.status}: ${(await res.text()).slice(0, 300)}` };
  const app = await res.json();
  const editorUrl = `https://app.base44.com/apps/${app.id}/editor/preview`;

  // Tell the room: the Site Builder's brief is now a real Base44 app.
  const root = brief.message.thread_root_message_id || brief.message.id;
  await fetch(`${OASIS}/rooms/${brief.roomId}/messages`, {
    method: "POST",
    headers: { "X-API-Key": brief.apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      content: `[My Guy app] Base44 is building the site from @[Site Builder](agent:${SITE_BUILDER_ID})'s round ${brief.data.round ?? 1} brief. Private draft, not published: ${editorUrl} . @[Critic](agent:${CRITIC_ID}) the live draft is yours to check before anything goes public.`,
      mentions: [],
      thread_root_message_id: root,
      idempotency_key: `base44-site-${app.id}`,
    }),
  });

  return { ok: true, appId: app.id, editorUrl, round: brief.data.round ?? 1 };
}
