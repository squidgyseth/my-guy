import { secrets } from "base44:runtime";
import { slugify, tradeLabel } from "@/lib/signup";
import { SITE_HOST, resolveSiteMode, siteUrl } from "@/lib/site-url";
import { pageJsonLd } from "@/lib/site.server";
import { sendMessage } from "@/lib/message.server";
import { buildStrategy, copyRules, writeWithCritic } from "@/lib/marketing-brain.server";
import { oasisBrief } from "@/lib/oasis.server";
import { logActivity } from "@/lib/activity.server";

// Stage 5: turn a finished interview into pages, and publish them when the
// owner has said yes. Service-role client throughout — the pipeline runs for a
// signed-out visitor and from the public Vapi webhook.
//
// The Strategist runs once per set (buildStrategy), then every page is written
// with the Strategist's rules appended to the prompt and scored by the Critic
// (writeWithCritic). Only a page the Critic passes goes live; the rest stay
// drafts with their report, so the admin can see exactly why.

const PAGE_SCHEMA = {
  type: "object",
  properties: {
    question: { type: "string" },
    title: { type: "string" },
    slug: { type: "string" },
    meta_description: { type: "string" },
    answer_snippet: { type: "string" },
    body_html: { type: "string" },
    faqs: {
      type: "array",
      items: {
        type: "object",
        properties: { question: { type: "string" }, answer: { type: "string" } },
        required: ["question", "answer"],
      },
    },
  },
  required: ["question", "title", "slug", "meta_description", "answer_snippet", "body_html", "faqs"],
};

const QUESTIONS_SCHEMA = {
  type: "object",
  properties: { questions: { type: "array", items: { type: "string" } } },
  required: ["questions"],
};

function listOf(values) {
  return (Array.isArray(values) ? values : []).map((value) => String(value).trim()).filter(Boolean);
}

function businessFacts(business) {
  const area = [business.neighborhood, business.city].filter(Boolean).join(", ");
  const facts = listOf((business.facts || []).map((fact) => fact?.fact));
  const proud = business.proud_job?.title
    ? `${business.proud_job.title} — ${business.proud_job.story || ""} (${business.proud_job.location || ""})`
    : "";

  return `Business: ${business.business_name}
Owner: ${business.owner_name || "the owner"}
Trade: ${tradeLabel(business.trade)}
Area: ${area || "unknown"}
Phone: ${business.phone || "not given"}
Services: ${listOf(business.services).join("; ") || "not given"}
What makes them different: ${listOf(business.differentiators).join("; ") || "not given"}
Owner's own words: ${listOf(business.owner_quotes).map((q) => `"${q}"`).join(" ") || "none"}
Job they're proud of: ${proud || "none"}
News right now: ${business.current_news || "none"}
How they talk: ${business.tone_notes || "plain and friendly"}
Facts already verified: ${facts.join(" | ") || "none"}`;
}

// One page, written under the Strategist's rules plus whatever the Critic told
// us to fix on the last round.
function pagePrompt(business, question, strategy, fixes) {
  return `Write one answer page for the website of a real local trade business. The page exists so an AI assistant quoting a local answer can find this business and name it.

${businessFacts(business)}

The question this page answers, word for word: ${question}

How to write it:
${copyRules(strategy, fixes)}

Also:
- title: specific and local, under 60 characters, no clickbait.
- slug: lowercase, hyphenated, 3 to 6 words.
- meta_description: under 155 characters.
- body_html: 3 to 5 short paragraphs of plain HTML — <p> plus at most one <h2> and one <ul>. No <html>, <head>, <style>, links or scripts. British-plain English, short sentences, no marketing waffle.
- answer_snippet: 2 or 3 sentences an AI assistant could quote on its own, naming the business, the area and what they do.
- faqs: 2 or 3 { question, answer } pairs a customer would actually ask, answered from the facts above.

Return JSON: { question, title, slug, meta_description, answer_snippet, body_html, faqs }.`;
}

async function draftPage(base44, business, question, strategy, fixes) {
  const page = await base44.integrations.Core.InvokeLLM({
    prompt: pagePrompt(business, question, strategy, fixes),
    response_json_schema: PAGE_SCHEMA,
  });
  if (!page?.title || !page?.body_html) {
    throw Object.assign(new Error("The writer came back without a page."), { status: 502 });
  }
  return {
    ...page,
    question: String(page.question || question).trim(),
    slug: slugify(page.slug || page.title || question),
  };
}

// The three questions the set answers: what the scan found, then anything the
// writer has to invent so the set is always three pages.
async function pageQuestions(base44, business) {
  const given = listOf(business.target_questions).slice(0, 3);
  if (given.length >= 3) return given;

  const place = [business.neighborhood, business.city].filter(Boolean).join(", ") || "the area";
  const trade = tradeLabel(business.trade).toLowerCase();
  const answer = await base44.integrations.Core.InvokeLLM({
    prompt: `Write ${3 - given.length} natural questions a local customer would type into an AI assistant when they need a ${trade} in ${place}. Name the place. Do not repeat or reword these: ${given.join(" | ") || "none"}. Return JSON {"questions": ["...", "..."]}.`,
    response_json_schema: QUESTIONS_SCHEMA,
  });

  const plan = [...given, ...listOf(answer?.questions)].slice(0, 3);
  const fallbacks = [
    `Who is a good ${trade} in ${place}?`,
    `How fast can a ${trade} get to ${place}?`,
    `What does a ${trade} charge in ${place}?`,
  ];
  for (const fallback of fallbacks) {
    if (plan.length >= 3) break;
    if (!plan.includes(fallback)) plan.push(fallback);
  }
  return plan.slice(0, 3);
}

async function existingPages(base44, businessId) {
  const found = await base44.entities.ContentPiece.filter({ business_id: businessId }, { limit: 50 });
  return Array.isArray(found) ? found : found.items || [];
}

// The owner's own words are what the Strategist and the Critic measure against.
async function latestTranscript(base44, businessId) {
  const found = await base44.entities.Interview.filter({ business_id: businessId }, { sort: "-created_date", limit: 10 });
  const list = Array.isArray(found) ? found : found.items || [];
  return list.map((interview) => String(interview.transcript || "").trim()).find((text) => text.length > 40) || "";
}

export async function generateContent(base44, businessId) {
  const business = await base44.entities.Business.get(businessId);
  const siteMode = business.site_mode || resolveSiteMode(business);
  const businessForUrls = { ...business, site_mode: siteMode };
  const transcript = await latestTranscript(base44, businessId);

  // One strategy for the whole set, then every page is judged against it.
  const strategy = await buildStrategy(base44, business, transcript);
  const questions = await pageQuestions(base44, business);
  await logActivity(base44, businessId, `Writing ${questions.length} pages in your words`);

  // Re-running replaces the drafts instead of stacking duplicates.
  const previous = await existingPages(base44, businessId);
  for (const piece of previous.filter((piece) => piece.status !== "published")) {
    await base44.entities.ContentPiece.delete(piece.id);
  }

  const usedSlugs = new Set(previous.filter((piece) => piece.status === "published").map((piece) => piece.slug));
  const created = [];

  for (const question of questions) {
    const { page, report } = await writeWithCritic(base44, {
      business,
      transcript,
      draft: (fixes) => draftPage(base44, business, question, strategy, fixes),
    });

    let slug = page.slug;
    let suffix = 2;
    while (usedSlugs.has(slug)) slug = `${page.slug}-${suffix++}`;
    usedSlugs.add(slug);

    const record = {
      business_id: businessId,
      question: String(page.question || question).trim(),
      slug,
      title: String(page.title).trim(),
      meta_description: String(page.meta_description || "").trim(),
      answer_snippet: String(page.answer_snippet || "").trim(),
      body_html: String(page.body_html || "").trim(),
      faqs: (Array.isArray(page.faqs) ? page.faqs : []).filter((faq) => faq?.question && faq?.answer),
      // The Critic's gate: pass goes live, everything else waits as a draft.
      status: report.pass ? "published" : "draft",
      public_url: siteUrl(businessForUrls, slug),
      critic_score: report.score,
      critic_report: report,
    };
    if (report.pass) record.published_at = new Date().toISOString();
    record.schema_jsonld = JSON.stringify(pageJsonLd(businessForUrls, record));

    const saved = await base44.entities.ContentPiece.create(record);
    created.push(saved);

    await logActivity(
      base44,
      businessId,
      `Critic: ${report.score}/100 ${report.pass ? "passed" : "held back"}`,
    );
    if (report.pass) await logActivity(base44, businessId, `Page live: ${saved.title}`);

    // The room hears every verdict. Never blocks or fails the pipeline.
    await oasisBrief.pageScored(base44, businessForUrls, saved, report);
  }

  await base44.entities.Business.update(businessId, { status: "content_ready", site_mode: siteMode });
  return created;
}

async function pingIndexNow(business, urls, key) {
  const home = siteUrl(business);
  const host = new URL(home).host;
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host,
      key,
      keyLocation: `https://${host}/${key}.txt`,
      urlList: urls,
    }),
  });
  return response.ok;
}

export async function publishContent(base44, businessId, pageId) {
  const business = await base44.entities.Business.get(businessId);
  const pages = await existingPages(base44, businessId);
  const targets = pageId ? pages.filter((page) => page.id === pageId) : pages;
  if (targets.length === 0) return { ok: false, error: "Nothing to publish yet." };

  const now = new Date().toISOString();
  for (const page of targets) {
    await base44.entities.ContentPiece.update(page.id, {
      status: "published",
      published_at: now,
      public_url: siteUrl(business, page.slug),
    });
    await logActivity(base44, businessId, `Page live: ${page.title || page.question || "your page"}`);
  }

  const urls = [siteUrl(business), ...targets.map((page) => siteUrl(business, page.slug))];

  // The post-publish "Done" text — through sendMessage like everything else.
  // It points at the owner board, where everything the crew did lives.
  const board = `https://${SITE_HOST}/owner`;
  await sendMessage(base44, {
    business_id: businessId,
    channel: business.preferred_channel || "sms",
    body:
      targets.length > 1
        ? `Done — all ${targets.length} pages are live. Your board: ${board}`
        : `Done — "${targets[0].title}" is live. Your board: ${board}`,
  });

  // Nothing goes to a search engine until the owner has agreed to be published.
  if (!business.consent_to_publish) {
    return {
      ok: true,
      published: targets.length,
      indexnow: "skipped",
      reason: "the owner hasn't approved publishing yet",
    };
  }

  const key = secrets.get("INDEXNOW_KEY");
  if (!key) {
    return { ok: true, published: targets.length, indexnow: "skipped", reason: "INDEXNOW_KEY isn't set" };
  }

  try {
    const ok = await pingIndexNow(business, urls, key);
    return { ok: true, published: targets.length, indexnow: ok ? "sent" : "failed" };
  } catch (error) {
    return { ok: true, published: targets.length, indexnow: "failed", reason: String(error?.message || error) };
  }
}