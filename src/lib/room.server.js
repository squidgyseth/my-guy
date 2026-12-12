// The crew's room, inside this app. One RoomMessage timeline per business: a
// message that @mentions a teammate wakes them, they reply, and the chain carries
// on through whoever they mention, until it runs out of people or hits the limits
// below. No Oasis, no external room — the agents live in the Agent entity.
// Server-only: every read and write goes through a server function.

import { waitUntil } from "base44:runtime";
import { extractJson, shapeRoom } from "@/lib/agent-room";
import { DEMO_SLUG } from "@/lib/demo";
import { tradeLabel } from "@/lib/signup";

export const MAX_TURNS = 12;
export const MAX_CRITIC_ROUNDS = 2;
const CHAIN_MS = 10 * 60 * 1000;
const HISTORY = 25;

// The two who read the open web while they work.
const WEB_SEARCH = new Set(["monitor", "press"]);

// What each job's json block has to carry, so the studio can read it back.
const DATA_HINT = {
  monitor:
    '{"named": 0, "total": 5, "answers": [{"question": "", "named": false, "named_instead": [], "sources": []}], "top_competitors": [], "sources_ai_relies_on": []}',
  strategist: '{"core_message": "", "customer_profiles": [], "angles": []}',
  copywriter:
    '{"question": "", "title": "", "slug": "", "meta_description": "", "answer_snippet": "", "sections": [], "owner_quote": "", "faqs": []}',
  critic: '{"item": "", "round": 1, "score": 0, "decision": "pass", "fixes": []}',
  site: '{"base44_prompt": "", "outline": {}, "round": 1}',
  geo: '{"citation_plan": [{"target": "", "why": ""}], "llms_txt": ""}',
  press: '{"pitches": [{"outlet": "", "angle": "", "subject": "", "body": ""}]}',
  carousel: '{"slides": [{"headline": "", "body": "", "photo": ""}], "caption": ""}',
  video: '{"source": "", "cuts": [{"in": "", "out": "", "caption": ""}], "hook": ""}',
};

export const APP_SENDER = { type: "app", id: "app", name: "My Guy app" };

function items(value) {
  return Array.isArray(value) ? value : value?.items || [];
}

function listOf(values) {
  return (Array.isArray(values) ? values : []).map((value) => String(value).trim()).filter(Boolean);
}

export async function listAgents(base44) {
  return items(await base44.entities.Agent.filter({}, { sort: "created_date", limit: 50 }));
}

export async function demoBusiness(base44) {
  return items(await base44.entities.Business.filter({ slug: DEMO_SLUG }, { limit: 1 }))[0] || null;
}

// The pipeline never waits for the crew: the chain runs after the response.
function background(promise) {
  const done = promise.catch((error) => console.error("room chain:", error?.message || error));
  try {
    waitUntil(done);
  } catch {
    // No waitUntil in this runtime: the promise still runs on its own.
  }
}

// Save a message and wake everyone it mentions. Never throws for the caller's
// sake: a room that can't be written to must not break the pipeline.
export async function postToRoom(
  base44,
  { business_id, content, mentions = [], thread_root_id = "", round = 1, sender = APP_SENDER },
) {
  if (!business_id) return { ok: false, reason: "no business" };
  const agents = await listAgents(base44);
  const ids = [...new Set(mentions.filter(Boolean))].slice(0, 6);

  // The @Name tokens live in the text, the way the room reads them.
  let text = String(content || "").trim();
  for (const id of ids) {
    const agent = agents.find((item) => item.agent_id === id);
    if (agent && !text.includes(`(agent:${id})`)) text += `\n\n@[${agent.name}](agent:${id})`;
  }

  const saved = await base44.entities.RoomMessage.create({
    business_id,
    sender_type: sender.type,
    sender_id: sender.id,
    sender_name: sender.name,
    content: text,
    data: extractJson(text) || {},
    mentions: ids,
    thread_root_id: thread_root_id || "",
    round,
  });

  const seeds = ids.filter((id) => agents.find((agent) => agent.agent_id === id && agent.active !== false));
  if (seeds.length) background(runChain(base44, business_id, seeds, thread_root_id || saved.id, round));
  return { ok: true, id: saved.id, saved };
}

// One chain: seeds in, replies out, bounded by turns, Critic rounds and age.
async function runChain(base44, businessId, seeds, rootId, round) {
  const state = { turns: 0, critic: 0, started: Date.now(), done: new Set() };
  const queue = [...seeds];

  while (queue.length && state.turns < MAX_TURNS && Date.now() - state.started < CHAIN_MS) {
    // Everyone mentioned gets their turn before anyone goes round again.
    const fresh = queue.findIndex((id) => !state.done.has(id));
    const agentId = queue.splice(fresh === -1 ? 0 : fresh, 1)[0];
    const next = await runAgent(base44, agentId, businessId, rootId, round, state);
    state.turns += 1;
    state.done.add(agentId);
    for (const id of next) if (!queue.includes(id)) queue.push(id);
  }
}

// One teammate's turn. Returns the agent_ids it hands off to.
async function runAgent(base44, agentId, businessId, rootId, round, state) {
  const agents = await listAgents(base44);
  const agent = agents.find((item) => item.agent_id === agentId);
  if (!agent) return [];

  if (agent.key === "critic" && state.critic >= MAX_CRITIC_ROUNDS) return [];

  if (agent.active === false) {
    await base44.entities.RoomMessage.create({
      business_id: businessId,
      sender_type: "app",
      sender_id: "app",
      sender_name: "My Guy app",
      content: `${agent.name} is switched off, so it sat this one out.`,
      data: {},
      mentions: [],
      thread_root_id: rootId,
      round,
    });
    return [];
  }

  let text = "";
  try {
    const prompt = await buildPrompt(base44, agent, businessId);
    const reply = await base44.integrations.Core.InvokeLLM({
      prompt,
      ...(WEB_SEARCH.has(agent.key)
        ? { add_context_from_internet: true, model: "gemini_3_flash" }
        : {}),
    });
    text = typeof reply === "string" ? reply : JSON.stringify(reply);
  } catch (error) {
    text = `Couldn't finish this turn: ${String(error?.message || error).slice(0, 300)}`;
  }

  const next = mentionsIn(text, agents).filter((id) => id !== agent.agent_id).slice(0, 3);
  await base44.entities.RoomMessage.create({
    business_id: businessId,
    sender_type: "agent",
    sender_id: agent.agent_id,
    sender_name: agent.name,
    content: text,
    data: extractJson(text) || {},
    mentions: next,
    thread_root_id: rootId,
    round,
  });

  if (agent.key === "critic") {
    state.critic += 1;
    // Two rounds is the limit: no more hand-backs after the second verdict.
    if (state.critic >= MAX_CRITIC_ROUNDS) return [];
  }
  return next;
}

// Who the message hands work to: an @Name (or a raw agent token) for each.
function mentionsIn(text, agents) {
  const found = [];
  for (const agent of agents) {
    const token = text.indexOf(`(agent:${agent.agent_id})`);
    const named = text.search(new RegExp(`@\\[?${agent.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\]?`, "i"));
    const at = token !== -1 ? token : named;
    if (at !== -1) found.push({ id: agent.agent_id, at });
  }
  // In the order they're mentioned, so the hand-off reads the way it was written.
  return found.sort((a, b) => a.at - b.at).map((item) => item.id);
}

async function buildPrompt(base44, agent, businessId) {
  const [business, checks, interviews, pages, history] = await Promise.all([
    base44.entities.Business.get(businessId).catch(() => null),
    base44.entities.VisibilityCheck.filter(
      { business_id: businessId, phase: "baseline" },
      { sort: "-created_date", limit: 5 },
    ),
    base44.entities.Interview.filter({ business_id: businessId }, { sort: "-created_date", limit: 1 }),
    base44.entities.ContentPiece.filter(
      { business_id: businessId, status: "published" },
      { limit: 10 },
    ),
    base44.entities.RoomMessage.filter(
      { business_id: businessId },
      { sort: "-created_date", limit: HISTORY },
    ),
  ]);

  const rows = items(history).reverse();
  const interview = items(interviews)[0] || null;
  const area = [business?.neighborhood, business?.city].filter(Boolean).join(", ");
  const proud = business?.proud_job?.title
    ? `${business.proud_job.title} — ${business.proud_job.story || ""}`
    : "none";
  const checksList = items(checks);
  const named = checksList.filter((check) => check.mentioned === true).length;

  return `${agent.system_prompt}

--- THE BUSINESS (the only facts you may use) ---
Name: ${business?.business_name || "unknown"}
Owner: ${business?.owner_name || "the owner"}
Trade: ${tradeLabel(business?.trade)}
Area: ${area || "unknown"}
Phone: ${business?.phone || "not given"}
Services: ${listOf(business?.services).join("; ") || "not given"}
Different from the rest: ${listOf(business?.differentiators).join("; ") || "not given"}
Owner's own words: ${listOf(business?.owner_quotes).map((quote) => `"${quote}"`).join(" ") || "none yet"}
Job they're proud of: ${proud}
News right now: ${business?.current_news || "none"}
How they talk: ${business?.tone_notes || "plain and friendly"}

--- AI VISIBILITY (baseline) ---
${
  checksList.length
    ? `Named in ${named} of ${checksList.length} AI answers. ${checksList
        .map((check) => `${check.prompt} — ${check.mentioned ? "named" : "not named"}`)
        .join(" | ")}`
    : "No baseline check yet."
}

--- THE OWNER'S CALL ---
${interview?.summary || "No call summary yet."}
${listOf(interview?.extracted?.owner_quotes || business?.owner_quotes).slice(0, 6).map((quote) => `- "${quote}"`).join("\n") || "- no quotes yet"}

--- PAGES ALREADY LIVE ---
${items(pages).map((page) => `- ${page.title} (${page.status})`).join("\n") || "none yet"}

--- THE ROOM SO FAR (oldest first) ---
${rows.map((row) => `${row.sender_name}: ${String(row.content || "").slice(0, 700)}`).join("\n\n") || "(the room is empty)"}

--- YOUR TURN ---
You are ${agent.name}. Write your next message in the room. Under 220 words, plain local language, no em dashes. Put your output in one fenced json block first (skip the block only if your job produces no data), then two lines of plain summary, then @mention the teammate who goes next, by name. Never mention yourself. Never invent a fact, review, price or quote.
${DATA_HINT[agent.key] ? `Shape of your json block: ${DATA_HINT[agent.key]}` : ""}`;
}

// The room for one business, shaped exactly like the Oasis room used to be.
export async function readRoom(base44, businessId) {
  const business = await base44.entities.Business.get(businessId).catch(() => null);
  const rows = items(
    await base44.entities.RoomMessage.filter(
      { business_id: businessId },
      { sort: "created_date", limit: 120 },
    ),
  );

  const main = [];
  const threads = {};
  for (const row of rows) {
    const message = {
      id: row.id,
      sender_id: row.sender_id,
      sender_name: row.sender_name || "",
      content: row.content || "",
      sent_at: row.created_date,
      thread_root_message_id: row.thread_root_id || "",
      reply_count: 0,
    };
    if (message.thread_root_message_id) {
      (threads[message.thread_root_message_id] ||= []).push(message);
    } else {
      main.push(message);
    }
  }
  for (const [rootId, replies] of Object.entries(threads)) {
    const root = main.find((item) => item.id === rootId);
    if (root) root.reply_count = replies.length;
  }

  return {
    live: true,
    room_id: business?.slug || "",
    business: {
      id: business?.id || businessId,
      name: business?.business_name || "",
      place: [business?.neighborhood, business?.city].filter(Boolean).join(" · "),
    },
    ...shapeRoom(main, threads, []),
  };
}

// The latest message one teammate posted that carries the data we need.
export async function latestAgentMessage(base44, businessId, agentId, pick = () => true) {
  const rows = items(
    await base44.entities.RoomMessage.filter(
      { business_id: businessId, sender_id: agentId },
      { sort: "-created_date", limit: 40 },
    ),
  );
  for (const message of rows) {
    const data = message.data || extractJson(message.content) || {};
    if (pick(data)) return { message, data };
  }
  return null;
}