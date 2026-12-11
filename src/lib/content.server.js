import { secrets } from "base44:runtime";
import { slugify, tradeLabel } from "@/lib/signup";
import { resolveSiteMode, siteUrl } from "@/lib/site-url";
import { pageJsonLd } from "@/lib/site.server";
import { sendMessage } from "@/lib/message.server";

// Stage 5: turn a finished interview into pages, and publish them when the
// owner has said yes. Service-role client throughout — the pipeline runs for a
// signed-out visitor and from the public Vapi webhook.

const PAGES_SCHEMA = {
  type: "object",
  properties: {
    pages: {
      type: "array",
      items: {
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
      },
    },
  },
  required: ["pages"],
};

function listOf(values) {
  return (Array.isArray(values) ? values : []).map((value) => String(value).trim()).filter(Boolean);
}

function pagesPrompt(business) {
  const area = [business.neighborhood, business.city].filter(Boolean).join(", ");
  const questions = listOf(business.target_questions).slice(0, 3);
  const facts = listOf((business.facts || []).map((fact) => fact?.fact));
  const services = listOf(business.services);
  const differentiators = listOf(business.differentiators);
  const quotes = listOf(business.owner_quotes);
  const proud = business.proud_job?.title
    ? `${business.proud_job.title} — ${business.proud_job.story || ""} (${business.proud_job.location || ""})`
    : "";

  return `Write 3 answer pages for the website of a real local trade business. These pages exist so an AI assistant quoting a local answer can find this business and name it.

Business: ${business.business_name}
Owner: ${business.owner_name || "the owner"}
Trade: ${tradeLabel(business.trade)}
Area: ${area || "unknown"}
Phone: ${business.phone || "not given"}
Services: ${services.join("; ") || "not given"}
What makes them different: ${differentiators.join("; ") || "not given"}
Owner's own words: ${quotes.map((q) => `"${q}"`).join(" ") || "none"}
Job they're proud of: ${proud || "none"}
News right now: ${business.current_news || "none"}
How they talk: ${business.tone_notes || "plain and friendly"}
Questions local customers already ask: ${questions.length ? questions.join(" | ") : "none given — invent three"}

Rules:
- Exactly 3 pages. If questions were given above, use each one word for word as that page's question. If fewer than 3 were given, invent the rest: natural questions a local customer would type, naming the neighbourhood and a specific job or problem.
- Every page must be honest. Use only the facts above. Never invent a licence, a guarantee, a price, an award, a year, or a review.
- First sentence of body_html must answer the question directly and name the business and the area.
- body_html: 3 to 5 short paragraphs of plain HTML — <p> plus at most one <h2> and one <ul>. No <html>, <head>, <style>, links or scripts. British-plain English, short sentences, no marketing waffle.
- answer_snippet: 2 or 3 sentences that an AI assistant could quote on its own, naming the business, the area and what they do.
- title: specific and local, under 60 characters, no clickbait.
- slug: lowercase, hyphenated, 3 to 6 words, unique per page.
- meta_description: under 155 characters.
- faqs: 2 or 3 { question, answer } pairs a customer would actually ask, answered from the facts above.`;
}

async function existingPages(base44, businessId) {
  const found = await base44.entities.ContentPiece.filter({ business_id: businessId }, { limit: 50 });
  return Array.isArray(found) ? found : found.items || [];
}

export async function generateContent(base44, businessId) {
  const business = await base44.entities.Business.get(businessId);
  const siteMode = business.site_mode || resolveSiteMode(business);
  const businessForUrls = { ...business, site_mode: siteMode };

  const result = await base44.integrations.Core.InvokeLLM({
    prompt: pagesPrompt(business),
    response_json_schema: PAGES_SCHEMA,
  });

  const drafted = (Array.isArray(result?.pages) ? result.pages : [])
    .filter((page) => page?.title && page?.body_html)
    .slice(0, 3);
  if (drafted.length === 0) {
    throw Object.assign(new Error("No pages came back from the writer."), { status: 502 });
  }

  // Re-running replaces the drafts instead of stacking duplicates.
  const previous = await existingPages(base44, businessId);
  for (const piece of previous.filter((piece) => piece.status !== "published")) {
    await base44.entities.ContentPiece.delete(piece.id);
  }

  const usedSlugs = new Set(previous.filter((piece) => piece.status === "published").map((piece) => piece.slug));
  const created = [];

  for (const page of drafted) {
    let slug = slugify(page.slug || page.title);
    let suffix = 2;
    while (usedSlugs.has(slug)) slug = `${slugify(page.slug || page.title)}-${suffix++}`;
    usedSlugs.add(slug);

    const record = {
      business_id: businessId,
      question: String(page.question || "").trim(),
      slug,
      title: String(page.title).trim(),
      meta_description: String(page.meta_description || "").trim(),
      answer_snippet: String(page.answer_snippet || "").trim(),
      body_html: String(page.body_html || "").trim(),
      faqs: (Array.isArray(page.faqs) ? page.faqs : []).filter((faq) => faq?.question && faq?.answer),
      status: "draft",
      public_url: siteUrl(businessForUrls, slug),
    };
    record.schema_jsonld = JSON.stringify(pageJsonLd(businessForUrls, record));

    created.push(await base44.entities.ContentPiece.create(record));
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
  }

  const urls = [siteUrl(business), ...targets.map((page) => siteUrl(business, page.slug))];

  // The post-publish "Done" text — through sendMessage like everything else.
  const home = siteUrl(business);
  await sendMessage(base44, {
    business_id: businessId,
    channel: business.preferred_channel || "sms",
    body:
      targets.length > 1
        ? `Done — all ${targets.length} pages are live: ${home}`
        : `Done — "${targets[0].title}" is live: ${targets[0].public_url}`,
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