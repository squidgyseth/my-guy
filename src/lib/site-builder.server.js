// Site Builder → Base44 (owner: Mars). The Site Builder writes the client's
// one-page outline and a Base44 build prompt in our own room (RoomMessage). This
// module picks up its latest brief from that room, asks Base44 to build the site
// as a new app in our workspace, and posts the link back in the room for the
// Critic and the owner. Server-only.
// Secrets: BASE44_API_TOKEN (a personal access token of the agency workspace:
// Base44 > Workspace settings > API keys and tokens).

import { secrets } from "base44:runtime";
import { extractJson } from "@/lib/agent-room";
import { demoBusiness, latestAgentMessage, postToRoom, APP_SENDER } from "@/lib/room.server";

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

// Latest Site Builder message in the room that carries a base44_prompt.
export async function latestSiteBrief(base44) {
  const business = await demoBusiness(base44);
  if (!business) return { ok: false, reason: "No business in the room yet" };
  const found = await latestAgentMessage(
    base44,
    business.id,
    SITE_BUILDER_ID,
    (data) => Boolean(data?.base44_prompt && data?.outline),
  );
  if (!found) return { ok: false, reason: "No Site Builder brief with a base44_prompt in the room yet" };
  return { ok: true, business, message: found.message, data: found.data };
}

// The Site Builder's own words go to Base44 unchanged, followed by its outline.
export function base44Prompt(data) {
  return `${data.base44_prompt}\n\nRevised outline (from the Site Builder agent):\n${JSON.stringify(data.outline, null, 1)}\n\n${LOOK}`;
}

export async function buildSiteFromOasis(base44, { businessName = "M&T Plumbing & Heating" } = {}) {
  const token = secret("BASE44_API_TOKEN");
  if (!token) return { ok: false, reason: "BASE44_API_TOKEN not set" };
  const brief = await latestSiteBrief(base44);
  if (!brief.ok) return brief;

  const res = await fetch(`${BASE44}/apps`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      name: `${businessName} site (draft by My Guy)`,
      user_description: "One-page site written by the My Guy Site Builder agent, built by Base44.",
      initial_message: { content: base44Prompt(brief.data) },
    }),
  });
  if (!res.ok) return { ok: false, reason: `Base44 ${res.status}: ${(await res.text()).slice(0, 300)}` };
  const app = await res.json();
  const editorUrl = `https://app.base44.com/apps/${app.id}/editor/preview`;

  // Tell the room: the Site Builder's brief is now a real Base44 app.
  const root = brief.message.thread_root_id || brief.message.id;
  await postToRoom(base44, {
    business_id: brief.business.id,
    content: `Base44 is building the site from the Site Builder's round ${brief.data.round ?? 1} brief. Private draft, not published: ${editorUrl} . Critic: the live draft is yours to check before anything goes public.`,
    mentions: [CRITIC_ID],
    thread_root_id: root,
    sender: APP_SENDER,
  });

  return { ok: true, appId: app.id, editorUrl, round: brief.data.round ?? 1 };
}