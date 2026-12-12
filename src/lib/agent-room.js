// Turns the raw Oasis room (main timeline + threads) into what the Agent Room
// screen shows: the AI visibility baseline, the Strategist's plan, every Critic
// verdict per page and round, and a readable feed of hand-offs. Pure function,
// shared by the server (live) and the recorded snapshot.

export const AGENTS = {
  "a4283f91-5d1c-4e1a-bc2a-3ee903e249ea": { key: "monitor", name: "Visibility Monitor", job: "Asks AI what customers ask" },
  "01fdbde8-8f1c-4185-b02c-1a3c0d88dc58": { key: "strategist", name: "Strategist", job: "Decides what to say, to whom" },
  "5cde5000-d210-4adb-99f2-4bbee7c2514d": { key: "copywriter", name: "Copywriter", job: "Writes pages AI can quote" },
  "1d63a125-006b-4dc7-a502-7dd478fbc1aa": { key: "critic", name: "Critic", job: "Blocks anything unproven" },
  "4619ccf1-a6ce-49d9-95de-52ece769011c": { key: "site", name: "Site Builder", job: "Builds the site on Base44" },
  "c8511d73-4dd8-4cf4-a384-62373b158652": { key: "geo", name: "GEO Engineer", job: "Makes AI find and cite them" },
  "962c2db8-11ce-472d-ae44-8f867eede268": { key: "press", name: "Press Agent", job: "Gets local press to mention them" },
  "869db2a9-4ef8-4b48-a3ba-3828a35a55ce": { key: "carousel", name: "Carousel Maker", job: "Turns the message into carousels" },
  "b7343949-ab1f-499c-b02a-fc1e30fa3e80": { key: "video", name: "Video Editor", job: "Cuts the owner's phone video into a clip" },
};

// First balanced {...} block in a message, parsed; null if none parses.
export function extractJson(text) {
  if (!text) return null;
  let start = text.indexOf("{");
  while (start !== -1) {
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let i = start; i < text.length; i++) {
      const ch = text[i];
      if (inString) {
        if (escaped) escaped = false;
        else if (ch === "\\") escaped = true;
        else if (ch === '"') inString = false;
        continue;
      }
      if (ch === '"') inString = true;
      else if (ch === "{") depth++;
      else if (ch === "}") {
        depth--;
        if (depth === 0) {
          try {
            return JSON.parse(text.slice(start, i + 1));
          } catch {
            break;
          }
        }
      }
    }
    start = text.indexOf("{", start + 1);
  }
  return null;
}

// Human-readable lines of a message: mentions made plain, JSON and code fences removed.
export function plainText(text) {
  if (!text) return "";
  text = text.replace(/```[\s\S]*?```/g, " ").replace(/```[\s\S]*$/, " ");
  const json = text.indexOf("{");
  const fence = text.indexOf("```");
  const cut = [json, fence].filter((i) => i > 0);
  const head = cut.length ? text.slice(0, Math.min(...cut)) : text;
  const tailStart = Math.max(text.lastIndexOf("}"), text.lastIndexOf("```") + 3);
  const tail = cut.length && tailStart > 0 ? text.slice(tailStart + 1) : "";
  return `${head} ${tail}`
    .replace(/@\[([^\]]+)\]\(agent:[^)]+\)\s*/g, "")
    .replace(/@\[([^\]]+)\]\(user:[^)]+\)/g, "@$1")
    .replace(/(Entries are|Same format|Hard fails were checked|Round \d+ drafts are up)[^.]*\.\s*/g, (m, k) => (k.startsWith("Round") ? m : ""))
    .replace(/\s+/g, " ")
    .trim();
}

export function shapeRoom(mainMessages = [], threads = {}, thinkingIds = []) {
  const all = [];
  for (const m of mainMessages) {
    if (m.kind) continue; // "participant_added" events
    if ((m.content || "").startsWith("[My Guy app] Connection test")) continue;
    all.push(m);
    for (const r of threads[m.id] || []) all.push(r);
  }
  all.sort((a, b) => (a.sent_at < b.sent_at ? -1 : 1));

  let baseline = null;
  let strategy = null;
  const verdicts = [];
  const feed = [];

  for (const m of all) {
    const agent = AGENTS[m.sender_id];
    const data = extractJson(m.content);
    if (data && typeof data.named_in === "number" && Array.isArray(data.answers)) {
      baseline = {
        named_in: data.named_in,
        tested: data.answers_tested ?? data.answers.length,
        competitors: (data.top_3_competitors || []).map((c) => ({ name: c.name, answers: c.answers })),
        answers: data.answers.map((a) => ({ question: a.question, named: Boolean(a.business_named), instead: a.named_instead || [] })),
      };
    }
    if (data && data.core_message) {
      strategy = {
        core_message: data.core_message,
        profiles: (data.customer_profiles || []).map((p) => ({
          name: p.id ? p.id.replace(/_/g, " ") : p.name || "",
          who: p.who_and_why || p.trigger_moment || "",
          fear: p.fear || "",
        })),
      };
    }
    if (data && data.page && typeof data.score_percent === "number") {
      verdicts.push({
        page: data.page,
        round: data.round ?? 1,
        score: Math.round(data.score_percent),
        pass: data.decision === "pass" || data.decision === "approve",
        hard_fails: (data.hard_fails || []).map((h) => (typeof h === "string" ? h : h.quote || h.type)),
        missing: (data.escalation_priorities || data.top_fixes || []).slice(0, 2),
        zeros: countZeros(data.criteria),
      });
    }
    const prev = feed[feed.length - 1];
    if (prev && prev.who === "human" && !agent && prev.text === plainText(m.content).slice(0, 320)) continue; // duplicate post
    if (m.content && m.content.trim()) {
      feed.push({
        id: m.id,
        at: m.sent_at,
        who: agent ? agent.key : "human",
        name: agent ? agent.name : m.sender_name || "My Guy app",
        text: plainText(m.content).slice(0, 320),
        to: mentionsOf(m.content),
        card: cardOf(data),
        // The raw block, so a bubble can show the work itself.
        data: data || null,
        // Replies carry the message they hang off.
        root: m.thread_root_message_id || null,
      });
    }
  }

  const pages = {};
  for (const v of verdicts) {
    pages[v.page] = pages[v.page] || { page: v.page, rounds: [] };
    pages[v.page].rounds.push(v);
  }

  const last = feed[feed.length - 1] || null;
  return {
    baseline,
    strategy,
    pages: Object.values(pages),
    feed,
    working: thinkingIds.map((id) => AGENTS[id]?.key).filter(Boolean),
    last_at: last?.at || null,
  };
}

function countZeros(criteria) {
  if (!criteria) return [];
  const zeros = [];
  for (const [framework, items] of Object.entries(criteria)) {
    for (const [name, val] of Object.entries(items || {})) {
      const score = Array.isArray(val) ? val[0] : val?.score;
      if (score === 0) zeros.push(`${framework.replace(/_/g, " ")}: ${name.replace(/_/g, " ")}`);
    }
  }
  return zeros;
}

// Teammates a message hands work to (@mentions), as agent keys, in order.
function mentionsOf(text) {
  const keys = [];
  for (const m of (text || "").matchAll(/\(agent:([0-9a-f-]{36})\)/g)) {
    const key = AGENTS[m[1]]?.key;
    if (key && !keys.includes(key)) keys.push(key);
  }
  return keys;
}

// The work product attached to a message, reduced to what a bubble can draw.
function cardOf(data) {
  if (!data) return null;
  if (typeof data.named_in === "number" && Array.isArray(data.answers)) {
    return { type: "baseline", named_in: data.named_in, tested: data.answers_tested ?? data.answers.length, instead: (data.top_3_competitors || []).map((c) => c.name.split(/,|&| Plumbing| Plumbers/)[0].trim()) };
  }
  if (data.core_message) {
    return { type: "strategy", core_message: data.core_message, profiles: (data.customer_profiles || []).length };
  }
  if (data.asset && typeof data.score_percent === "number") {
    return { type: "verdict", page: data.asset, round: 1, score: Math.round(data.score_percent), pass: data.decision === "pass" || data.decision === "approve" };
  }
  if (Array.isArray(data.assets)) {
    const first = data.assets.find((a) => typeof a.score_percent === "number");
    if (first) return { type: "verdict", page: first.asset, round: 1, score: Math.round(first.score_percent), pass: first.decision === "pass" };
  }
  if (data.page && typeof data.score_percent === "number") {
    return { type: "verdict", page: data.page, round: data.round ?? 1, score: Math.round(data.score_percent), pass: data.decision === "pass" || data.decision === "approve" };
  }
  if (Array.isArray(data.pages)) {
    return { type: "drafts", round: data.round ?? 1, titles: data.pages.map((p) => p.h1 || p.target_question).filter(Boolean) };
  }
  return null;
}