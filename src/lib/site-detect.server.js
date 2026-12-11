// "Here's my website": read the homepage fast, so the guy can say the business
// name, trade and neighbourhood back on the call. The full scan still runs after.

const FETCH_MS = 6000;

const DETECT_SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string" },
    trade: {
      type: "string",
      enum: ["plumber", "electrician", "roofer", "hvac", "general_contractor", "painter", "locksmith", "other"],
    },
    neighborhood: { type: "string" },
    since: { type: "string" },
  },
  required: ["name"],
};

export function normaliseWebsite(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://${raw.replace(/^\/+/, "")}`;
}

export function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return String(url || "");
  }
}

function match(html, pattern) {
  return String(html || "").match(pattern)?.[1] || "";
}

function clean(value) {
  return String(value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Title, meta description, h1 and any schema.org block, then one fast read.
export async function detectFromHomepage(base44, website) {
  const url = normaliseWebsite(website);
  if (!url) return null;

  let html = "";
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_MS);
    const response = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: { "user-agent": "Mozilla/5.0 (compatible; MyGuyBot/1.0)" },
    });
    clearTimeout(timer);
    if (response.ok) html = (await response.text()).slice(0, 200000);
  } catch {
    html = "";
  }

  if (!html) return { website: url, host: hostOf(url), name: "", trade: "", neighborhood: "", since: "" };

  const title = clean(match(html, /<title[^>]*>([\s\S]*?)<\/title>/i));
  const description = String(
    match(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i) ||
      match(html, /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i),
  ).trim();
  const h1 = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)]
    .slice(0, 2)
    .map((m) => clean(m[1]))
    .join(" | ");
  const jsonld = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)]
    .map((m) => m[1])
    .join("\n")
    .slice(0, 6000);
  const text = clean(
    html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " "),
  ).slice(0, 2500);

  let found = {};
  try {
    found = await base44.integrations.Core.InvokeLLM({
      prompt: `Read this trade business's homepage and say who they are. Use only what the page says; leave a field empty if the page does not say it. Never guess.

URL: ${url}
Title: ${title}
Meta description: ${description}
H1: ${h1}
Schema.org data: ${jsonld || "none"}
Page text: ${text}

Return JSON { name, trade, neighborhood, since }.
- name: their real trading name.
- trade: one of plumber, electrician, roofer, hvac, general_contractor, painter, locksmith, other.
- neighborhood: the neighbourhood or town they work from, e.g. "East Village, Manhattan".
- since: the four-digit year they were founded, if the page states it.`,
      model: "gpt_5_mini",
      response_json_schema: DETECT_SCHEMA,
    });
  } catch {
    found = {};
  }

  return {
    website: url,
    host: hostOf(url),
    title,
    name: String(found?.name || "").trim(),
    trade: String(found?.trade || "").trim(),
    neighborhood: String(found?.neighborhood || "").trim(),
    since: String(found?.since || "").trim(),
  };
}