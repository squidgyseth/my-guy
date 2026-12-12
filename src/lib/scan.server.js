import { secrets, waitUntil } from "base44:runtime";
import { tradeLabel } from "@/lib/signup";
import { SITE_HOST } from "@/lib/site-url";
import { oasisBrief } from "@/lib/oasis.server";
import { logActivity } from "@/lib/activity.server";

// Only the Gemini models on the gateway can search the web.
const SEARCH_MODEL = "gemini_3_flash";
const PERPLEXITY_URL = "https://api.perplexity.ai/chat/completions";

// A citation pointing at our own host means one of our pages was cited.
const PUBLIC_PAGE_HOST = SITE_HOST;

// Every function here takes a service-role client: the pipeline runs for a
// signed-out visitor right after sign-up, and the admin buttons bypass the
// admin-only record rules on purpose.
const SCAN_SCHEMA = {
  type: "object",
  properties: {
    website: { type: "string" },
    google_rating: { type: "number" },
    review_count: { type: "number" },
    listings: {
      type: "array",
      items: {
        type: "object",
        properties: { site: { type: "string" }, url: { type: "string" } },
        required: ["site", "url"],
      },
    },
    mentions: {
      type: "array",
      items: {
        type: "object",
        properties: { site: { type: "string" }, url: { type: "string" }, snippet: { type: "string" } },
        required: ["site", "url"],
      },
    },
    gaps: { type: "array", items: { type: "string" } },
    facts: {
      type: "array",
      items: {
        type: "object",
        properties: { fact: { type: "string" }, source_url: { type: "string" } },
        required: ["fact", "source_url"],
      },
    },
    target_questions: { type: "array", items: { type: "string" } },
    scan_summary: { type: "string" },
  },
  required: ["gaps", "facts", "target_questions", "scan_summary"],
};

function scanPrompt(business) {
  const place = [business.neighborhood, business.city].filter(Boolean).join(", ");
  return `You are researching a small local trade business so a marketing assistant can represent it accurately.

Business name: ${business.business_name}
Trade: ${tradeLabel(business.trade)}
Area: ${place || "unknown"}
Phone on file: ${business.phone || "none"}
Website on file: ${business.website || "none"}

Search the web for this business and report what a customer would see if they looked it up today.

Rules:
- Only state facts you actually found, and give the URL you found each one on. Never invent a fact, a rating, a review count or a URL.
- If you find very little, return empty arrays and say so honestly in scan_summary.

Return:
- website: their own site if you can find it ("" if none).
- google_rating / review_count: from their Google Business Profile or a directory showing them (0 if unknown).
- listings: directories or profiles listing the business (Google, Yelp, Facebook, Nextdoor, BBB, trade directories) with site name and url.
- mentions: other pages that talk about the business, with site, url and a short snippet.
- gaps: 3 to 6 short plain sentences on what is missing or weak online (no website, few reviews, no photos, thin profile, not on Maps, no pages answering customer questions).
- facts: the handful of verifiable statements worth putting on their pages.
- target_questions: exactly 5 natural questions a local customer would type into an AI assistant like ChatGPT. Each must name the neighbourhood or a local landmark/street type and a specific job or problem, in the customer's voice — specific and low-competition, never generic. Example shape: "Who's a reliable licensed plumber near Union Square for an old building?"
- scan_summary: 2-3 plain-English sentences a phone agent can read out loud, describing what you found.`;
}

export async function scanPresence(base44, businessId) {
  const business = await base44.entities.Business.get(businessId);

  const found = await base44.integrations.Core.InvokeLLM({
    prompt: scanPrompt(business),
    add_context_from_internet: true,
    model: SEARCH_MODEL,
    response_json_schema: SCAN_SCHEMA,
  });

  // Keep every fact already on the record (seeded or from an earlier scan).
  const facts = [...(business.facts || [])];
  const seen = new Set(facts.map((f) => String(f?.fact || "").trim().toLowerCase()));
  for (const fact of found.facts || []) {
    const text = String(fact?.fact || "").trim();
    const source = String(fact?.source_url || "").trim();
    if (!text || !source) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    facts.push({ fact: text, source_url: source });
  }

  const update = {
    status: "scanned",
    scan_summary: String(found.scan_summary || "").trim(),
    gaps: (found.gaps || []).map((gap) => String(gap).trim()).filter(Boolean).slice(0, 8),
    target_questions: (found.target_questions || []).map((q) => String(q).trim()).filter(Boolean).slice(0, 5),
    facts,
    presence: {
      website: found.website || business.website || "",
      google_rating: found.google_rating || null,
      review_count: found.review_count || null,
      listings: found.listings || [],
      mentions: found.mentions || [],
      checked_at: new Date().toISOString(),
    },
  };
  if (!business.website && found.website) update.website = found.website;

  // No site of their own: we build them one. They already have one: we write
  // the blog beside it and link back to it.
  const website = update.website || business.website || "";
  update.site_mode = website ? "blog" : "full_site";

  const saved = await base44.entities.Business.update(businessId, update);

  await logActivity(
    base44,
    businessId,
    `Found you: ${saved.business_name}, ${tradeLabel(saved.trade).toLowerCase()}${saved.neighborhood ? `, ${saved.neighborhood}` : ""}`,
  );
  await logActivity(
    base44,
    businessId,
    `Found ${(update.presence.listings || []).length} listings and ${update.gaps.length} gaps`,
  );

  return saved;
}

// "M&T Plumbing & Heating" and "M and T Plumbing and Heating" must match.
const NOISE = new Set(["the", "and", "inc", "co", "llc", "ltd", "corp", "company", "limited"]);

function squash(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((word) => word && !NOISE.has(word))
    .join("");
}

function namesBusiness(answer, businessName) {
  const target = squash(businessName);
  if (target.length < 4) return false;
  return squash(answer).includes(target);
}

function shape(engine, business, question, answer, citations) {
  const text = String(answer || "").trim();
  return {
    engine,
    prompt: question,
    mentioned: namesBusiness(text, business.business_name),
    our_page_cited: (citations || []).some((url) => String(url).includes(PUBLIC_PAGE_HOST)),
    citations: (citations || []).filter(Boolean).slice(0, 8),
    answer_excerpt: text.slice(0, 300),
  };
}

const ANSWER_RULES =
  "Answer as a helpful local assistant would. When you would recommend a local business, name it by its real name. Keep it to three or four sentences.";

async function askPerplexity(key, business, question) {
  const response = await fetch(PERPLEXITY_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "sonar",
      max_tokens: 500,
      messages: [
        { role: "system", content: ANSWER_RULES },
        { role: "user", content: question },
      ],
    }),
  });
  if (!response.ok) throw new Error(`Perplexity responded ${response.status}`);
  const data = await response.json();
  const answer = data.choices?.[0]?.message?.content || "";
  const citations = data.citations || (data.search_results || []).map((result) => result?.url).filter(Boolean);
  return shape("perplexity", business, question, answer, citations);
}

// No key, or Perplexity failing: answer through the gateway's web search. It
// gives no citation list, so citations stay empty.
async function askGateway(base44, business, question) {
  const answer = await base44.integrations.Core.InvokeLLM({
    prompt: `${ANSWER_RULES}\n\nQuestion: ${question}`,
    add_context_from_internet: true,
    model: SEARCH_MODEL,
  });
  return shape("invoke_llm", business, question, answer, []);
}

export async function checkVisibility(base44, businessId, phase) {
  const business = await base44.entities.Business.get(businessId);
  const questions = (business.target_questions || []).map((q) => String(q).trim()).filter(Boolean).slice(0, 5);

  if (questions.length === 0) {
    throw Object.assign(new Error("No target questions yet — run the scan first."), { status: 400 });
  }

  const key = secrets.get("PERPLEXITY_API_KEY");
  await logActivity(
    base44,
    businessId,
    `Asking ${key ? "Perplexity" : "AI search"} ${questions.length} questions customers ask`,
  );
  // One at a time: Perplexity answers a burst of five with a 429, and the whole
  // point of the key is its own citations.
  const results = [];
  for (const question of questions) {
    if (key) {
      try {
        results.push(await askPerplexity(key, business, question));
        continue;
      } catch {
        // A Perplexity outage must not lose the run — fall through to the gateway.
      }
    }
    results.push(await askGateway(base44, business, question));
  }

  // Re-running a phase replaces that phase's answers instead of stacking them.
  await base44.entities.VisibilityCheck.deleteMany({ business_id: businessId, phase });
  const saved = await base44.entities.VisibilityCheck.bulkCreate(
    results.map((result) => ({ business_id: businessId, phase, ...result })),
  );

  const named = results.filter((result) => result.mentioned).length;
  await logActivity(base44, businessId, `Named in ${named} of ${questions.length} AI answers`);

  // The Oasis room hears the baseline. Never blocks or fails the pipeline.
  if (phase === "baseline") {
    const checks = Array.isArray(saved) ? saved : saved.items || [];
    await oasisBrief.baseline(base44, business, checks);
  }
  return saved;
}

// The whole post-sign-up pipeline: scan, then the baseline visibility run.
export async function runPipelineFor(base44, businessId) {
  try {
    await base44.entities.Business.update(businessId, { status: "scanning" });
    await scanPresence(base44, businessId);
    await checkVisibility(base44, businessId, "baseline");
  } catch (error) {
    const current = await base44.entities.Business.get(businessId).catch(() => null);
    if (current?.status === "scanning") {
      await base44.entities.Business.update(businessId, { status: "new" }).catch(() => {});
    }
    throw error;
  }
}

// Keeps the pipeline running after the sign-up response is already sent, so the
// form never waits on a scan.
export function startPipelineInBackground(base44, businessId) {
  waitUntil(runPipelineFor(base44, businessId));
}

// A mid-call "here's my website": rescan the presence, then rerun the baseline
// visibility check. Runs after the tool response, so the guy can answer straight away.
export function startScanInBackground(base44, businessId) {
  waitUntil(
    (async () => {
      try {
        await scanPresence(base44, businessId);
        await checkVisibility(base44, businessId, "baseline");
      } catch {
        // The call already got its answer; a failed rescan must not surface there.
      }
    })(),
  );
}