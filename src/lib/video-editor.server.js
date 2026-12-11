// Video Editor → render server (owner: Mars). The Video Editor teammate in Oasis turns
// the owner's raw phone video into an edit decision list (EDL): cuts, captions in the
// owner's own words, hook, end card. This module picks up its latest EDL from the
// business's Oasis room, sends it to our ffmpeg render server on capServ (fixed
// pipeline, 1080x1920, burned captions, end card) and posts the mp4 link back in the
// room for the Critic and the owner. Server-only.
// Secrets: OASIS_API_KEY, OASIS_ROOM_ID (as in oasis.server.js), VIDEO_RENDER_URL
// (https://video-myguy.178.105.88.114.nip.io) and VIDEO_RENDER_TOKEN (sent as the
// X-Render-Token header; on capServ it lives in /root/.myguy-video-token).

import { secrets } from "base44:runtime";
import { extractJson } from "@/lib/agent-room";

const OASIS = "https://api.joinoasis.com/api/v1";
export const VIDEO_EDITOR_ID = "b7343949-ab1f-499c-b02a-fc1e30fa3e80";
const CRITIC_ID = "1d63a125-006b-4dc7-a502-7dd478fbc1aa";

function secret(name) {
  try {
    return secrets.get(name) || null;
  } catch {
    return null;
  }
}

// Latest Video Editor message in the room (main timeline and threads) that carries
// an EDL with cuts and a source, newest round first.
export async function latestEdl() {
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
  const edls = all
    .filter((m) => m.sender_id === VIDEO_EDITOR_ID)
    .map((m) => ({ message: m, data: extractJson(m.content) }))
    .filter((e) => e.data?.source && Array.isArray(e.data?.cuts) && e.data.cuts.length)
    .sort((a, b) => (a.message.sent_at < b.message.sent_at ? 1 : -1));
  if (!edls.length) return { ok: false, reason: "No Video Editor EDL with cuts and a source in the room yet" };
  const { message, data } = edls[0];
  return { ok: true, roomId, apiKey, message, data };
}

export async function renderVideoFromOasis() {
  const base = secret("VIDEO_RENDER_URL");
  const token = secret("VIDEO_RENDER_TOKEN");
  if (!base || !token) return { ok: false, reason: "VIDEO_RENDER_URL or VIDEO_RENDER_TOKEN not set" };
  const edl = await latestEdl();
  if (!edl.ok) return edl;

  const res = await fetch(`${base.replace(/\/$/, "")}/render`, {
    method: "POST",
    headers: { "X-Render-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ video_url: edl.data.source, edl: edl.data }),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || !out.url) return { ok: false, reason: `Render ${res.status}: ${out.error || "no url"}` };

  // Tell the room: the Video Editor's EDL is now a real clip.
  const round = edl.data.round ?? 1;
  const root = edl.message.thread_root_message_id || edl.message.id;
  await fetch(`${OASIS}/rooms/${edl.roomId}/messages`, {
    method: "POST",
    headers: { "X-API-Key": edl.apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      content: `[My Guy app] Rendered @[Video Editor](agent:${VIDEO_EDITOR_ID})'s round ${round} edit: ${out.url} (${out.seconds} s, 1080x1920, captions burned in). Draft, not posted anywhere. @[Critic](agent:${CRITIC_ID}) please check the clip against the EDL before the owner sees it.`,
      mentions: [],
      thread_root_message_id: root,
      idempotency_key: `video-render-${edl.message.id}`,
    }),
  });

  return { ok: true, url: out.url, seconds: out.seconds, round };
}
