// The room's public/server API for the screens: read the live room, post as the
// team, start a full studio run. Every write needs a signed-in admin; the demo
// business's room is readable by anyone (the /room screen).

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { APP_SENDER, demoBusiness, listAgents, postToRoom, readRoom } from "@/lib/room.server";
import { DEMO_SLUG } from "@/lib/demo";
import { tradeLabel } from "@/lib/signup";

const isAdmin = (user) => user?.role === "admin";
const EMPTY = { live: false, room_id: "", business: null, feed: [], baseline: null, strategy: null, pages: [], working: [], last_at: null };

export const getRoom = createServerFn({ method: "GET" })
  .validator(z.object({ business_id: z.string().max(64).optional() }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const business = data.business_id
      ? await base44.entities.Business.get(data.business_id).catch(() => null)
      : await demoBusiness(base44);
    if (!business) return EMPTY;

    // Every other business's room is the team's business only.
    if (business.slug !== DEMO_SLUG) {
      const user = await context.getBase44().auth.me().catch(() => null);
      if (!isAdmin(user)) return EMPTY;
    }
    return readRoom(base44, business.id);
  });

// Names and jobs only: never the instructions.
export const getCrew = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const agents = await listAgents(context.getBase44().asServiceRole);
  return agents.map((agent) => ({
    agent_id: agent.agent_id,
    key: agent.key,
    name: agent.name,
    role: agent.role,
    description: agent.description,
    plush: agent.plush,
    active: agent.active !== false,
  }));
});

// A message from the team, waking whoever it mentions.
export const postRoomMessage = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      business_id: z.string().min(1).max(64),
      content: z.string().min(1).max(4000),
      mentions: z.array(z.string().max(64)).max(6).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    if (!isAdmin(context.user)) return { ok: false, error: "Only the team can post here." };
    return postToRoom(context.getBase44().asServiceRole, {
      business_id: data.business_id,
      content: data.content,
      mentions: data.mentions || [],
      sender: { type: "human", id: context.user.id, name: context.user.full_name || "The team" },
    });
  });

// The brief that sets the whole studio off: the Strategist picks it up and hands
// the work to the Copywriter, Site Builder, GEO Engineer, Press Agent and Carousel Maker.
export const runFullStudio = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ business_id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    if (!isAdmin(context.user)) return { ok: false, error: "Only the team can start the studio." };
    const base44 = context.getBase44().asServiceRole;
    const business = await base44.entities.Business.get(data.business_id).catch(() => null);
    if (!business) return { ok: false, error: "That business isn't here." };

    const agents = await listAgents(base44);
    const strategist = agents.find((agent) => agent.key === "strategist");
    if (!strategist) return { ok: false, error: "The Strategist isn't in the crew yet." };

    // The Strategist runs first and hands off; the four studio agents are woken
    // in the same brief so a full run never leaves one of them out.
    const studio = ["site", "geo", "press", "carousel"];
    const studioAgents = studio.map((key) => agents.find((agent) => agent.key === key)).filter(Boolean);

    const place = [business.neighborhood, business.city].filter(Boolean).join(", ");
    const content = `Full studio run for ${business.business_name} (${tradeLabel(business.trade)}, ${place || "the area"}). Strategist: set the core message and the angles, hand the pages to the Copywriter, then take the site, GEO, press and carousel pieces through to the Critic. Site Builder, GEO Engineer, Press Agent, Carousel Maker: your piece is due this run — post it in this room. Everything stays a private draft until the owner says OK.`;

    return postToRoom(base44, {
      business_id: business.id,
      content,
      mentions: [strategist, ...studioAgents].map((agent) => agent.agent_id),
      sender: APP_SENDER,
    });
  });