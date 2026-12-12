// Video Editor → render server (owner: Mars). The Video Editor turns the owner's
// raw phone video into an edit decision list (EDL): cuts, captions in the owner's
// own words, hook, end card. This module picks up its latest EDL from the room,
// sends it to our ffmpeg render server on capServ (fixed pipeline, 1080x1920,
// burned captions, end card) and posts the mp4 link back in the room for the
// Critic and the owner. Server-only.
// Secrets: VIDEO_RENDER_URL (https://video-myguy.178.105.88.114.nip.io) and
// VIDEO_RENDER_TOKEN (sent as the X-Render-Token header).

import { secrets } from "base44:runtime";
import { demoBusiness, latestAgentMessage, postToRoom, APP_SENDER } from "@/lib/room.server";

export const VIDEO_EDITOR_ID = "b7343949-ab1f-499c-b02a-fc1e30fa3e80";
const CRITIC_ID = "1d63a125-006b-4dc7-a502-7dd478fbc1aa";

function secret(name) {
  try {
    return secrets.get(name) || null;
  } catch {
    return null;
  }
}

// Latest Video Editor message in the room that carries an EDL.
export async function latestEdl(base44) {
  const business = await demoBusiness(base44);
  if (!business) return { ok: false, reason: "No business in the room yet" };
  const found = await latestAgentMessage(
    base44,
    business.id,
    VIDEO_EDITOR_ID,
    (data) => Boolean(data?.source && Array.isArray(data?.cuts) && data.cuts.length),
  );
  if (!found) return { ok: false, reason: "No Video Editor EDL with cuts and a source in the room yet" };
  return { ok: true, business, message: found.message, data: found.data };
}

export async function renderVideoFromOasis(base44) {
  const base = secret("VIDEO_RENDER_URL");
  const token = secret("VIDEO_RENDER_TOKEN");
  if (!base || !token) return { ok: false, reason: "VIDEO_RENDER_URL or VIDEO_RENDER_TOKEN not set" };
  const edl = await latestEdl(base44);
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
  const root = edl.message.thread_root_id || edl.message.id;
  await postToRoom(base44, {
    business_id: edl.business.id,
    content: `Rendered the Video Editor's round ${round} edit: ${out.url} (${out.seconds} s, 1080x1920, captions burned in). Draft, not posted anywhere. Critic: please check the clip against the EDL before the owner sees it.`,
    mentions: [CRITIC_ID],
    thread_root_id: root,
    sender: APP_SENDER,
  });

  return { ok: true, url: out.url, seconds: out.seconds, round };
}