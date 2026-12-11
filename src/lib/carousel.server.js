// Carousel Maker → finished slides (owner: Mars). The Carousel Maker teammate in Oasis
// writes one carousel as JSON (slides, photo picks from our licensed library, caption).
// This module picks up its latest carousel from the business's Oasis room, with the
// Critic's latest verdict on it, so /carousel can render the real slides. Without
// Oasis secrets it serves the recorded M&T run. Server-only.
// Secrets: OASIS_API_KEY, OASIS_ROOM_ID (as in oasis.server.js).

import { secrets } from "base44:runtime";
import { extractJson } from "@/lib/agent-room";
import snapshot from "@/lib/carousel-snapshot.json";

const OASIS = "https://api.joinoasis.com/api/v1";
export const CAROUSEL_MAKER_ID = "869db2a9-4ef8-4b48-a3ba-3828a35a55ce";
const CRITIC_ID = "1d63a125-006b-4dc7-a502-7dd478fbc1aa";

function secret(name) {
  try {
    return secrets.get(name) || null;
  } catch {
    return null;
  }
}

function isCarousel(data) {
  return Array.isArray(data?.slides) && data.slides.length >= 3 && data.slides.every((s) => s && s.headline);
}

export async function readCarousel() {
  const apiKey = secret("OASIS_API_KEY");
  const roomId = secret("OASIS_ROOM_ID");
  if (!apiKey || !roomId) return { ...snapshot, live: false };
  try {
    const headers = { "X-API-Key": apiKey };
    const res = await fetch(`${OASIS}/rooms/${roomId}/messages?limit=50`, { headers });
    if (!res.ok) return { ...snapshot, live: false };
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
    all.sort((a, b) => (a.sent_at < b.sent_at ? -1 : 1));
    const made = all
      .filter((m) => m.sender_id === CAROUSEL_MAKER_ID)
      .map((m) => ({ message: m, data: extractJson(m.content) }))
      .filter((c) => isCarousel(c.data));
    if (!made.length) return { ...snapshot, live: false };
    const latest = made[made.length - 1];
    // The Critic's first verdict after this carousel, if any.
    const verdictMsg = all.find(
      (m) => m.sender_id === CRITIC_ID && m.sent_at > latest.message.sent_at && /score|verdict|pass|revise/i.test(m.content || ""),
    );
    const verdict = verdictMsg ? extractJson(verdictMsg.content) : null;
    return {
      live: true,
      carousel: latest.data,
      sentAt: latest.message.sent_at,
      critic: verdict ? { score: verdict.score ?? verdict.total ?? null, verdict: verdict.verdict ?? verdict.status ?? null } : null,
    };
  } catch {
    return { ...snapshot, live: false };
  }
}
