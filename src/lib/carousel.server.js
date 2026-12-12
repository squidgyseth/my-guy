// Carousel Maker → finished slides (owner: Mars). The Carousel Maker writes one
// carousel as JSON (slides, photo picks, caption) in our own room. This module
// picks up its latest carousel from the RoomMessages, with the Critic's latest
// verdict on it, so /carousel can render the real slides. Without one in the room
// it serves the recorded M&T run. Server-only.

import { extractJson } from "@/lib/agent-room";
import { demoBusiness, latestAgentMessage } from "@/lib/room.server";
import snapshot from "@/lib/carousel-snapshot.json";

export const CAROUSEL_MAKER_ID = "869db2a9-4ef8-4b48-a3ba-3828a35a55ce";
const CRITIC_ID = "1d63a125-006b-4dc7-a502-7dd478fbc1aa";

function isCarousel(data) {
  return Array.isArray(data?.slides) && data.slides.length >= 3 && data.slides.every((s) => s && s.headline);
}

export async function readCarousel(base44) {
  try {
    const business = await demoBusiness(base44);
    if (!business) return { ...snapshot, live: false };

    const found = await latestAgentMessage(base44, business.id, CAROUSEL_MAKER_ID, isCarousel);
    if (!found) return { ...snapshot, live: false };

    // The Critic's verdict on it, if one has landed since.
    const critic = await latestAgentMessage(
      base44,
      business.id,
      CRITIC_ID,
      (data) => Boolean(data && (data.score != null || data.score_percent != null || data.verdict)),
    );
    const after = critic && critic.message.created_date >= found.message.created_date ? critic.data : null;

    return {
      live: true,
      carousel: found.data,
      sentAt: found.message.created_date,
      critic: after
        ? {
            score: after.score ?? after.score_percent ?? after.total ?? null,
            verdict: after.verdict ?? after.decision ?? after.status ?? null,
          }
        : null,
    };
  } catch {
    return { ...snapshot, live: false };
  }
}