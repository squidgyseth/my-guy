import { secrets } from "base44:runtime";
import { siteUrl, SITE_HOST } from "@/lib/site-url";

// The owner board: one bundle per business, built here with the service role
// and filtered to that business, so the board page never reads entities itself.

const asList = (page) => (Array.isArray(page) ? page : page?.items || []);

const byNewest = (a, b) => String(b.created_date || "").localeCompare(String(a.created_date || ""));

// The newest check per question for one phase (a phase can be re-run).
function latestRun(checks, phase) {
  const seen = new Set();
  const rows = [];
  for (const check of checks.filter((c) => c.phase === phase).sort(byNewest)) {
    const key = String(check.prompt || "").trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push(check);
  }
  return rows;
}

function domainOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function formatNumber(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  const local = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
  if (local.length !== 10) return raw || "";
  return `(${local.slice(0, 3)}) ${local.slice(3, 6)}-${local.slice(6)}`;
}

function scoreOf(rows) {
  if (!rows.length) return null;
  return {
    named: rows.filter((r) => r.mentioned).length,
    cited: rows.filter((r) => r.our_page_cited).length,
    total: rows.length,
    at: rows[0]?.created_date || null,
  };
}

// Who the AI answers lean on instead: the most-cited domains across the
// latest run, counted once per answer.
function shareOfVoice(rows, business) {
  const own = new Set([SITE_HOST, business.custom_domain, domainOf(business.website)].filter(Boolean));
  const counts = new Map();
  for (const row of rows) {
    const domains = new Set((row.citations || []).map(domainOf).filter((d) => d && !own.has(d)));
    for (const d of domains) counts.set(d, (counts.get(d) || 0) + 1);
  }
  const top = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([domain, count]) => ({ domain, count }));
  return { total: rows.length, you: rows.filter((r) => r.mentioned).length, top };
}

const LISTING_SITES = [
  { key: "google", label: "Google Business Profile", match: /google\.|g\.page|maps\.app/ },
  { key: "yelp", label: "Yelp", match: /yelp\./ },
  { key: "angi", label: "Angi", match: /angi\.|angieslist\./ },
  { key: "homeadvisor", label: "HomeAdvisor", match: /homeadvisor\./ },
  { key: "thumbtack", label: "Thumbtack", match: /thumbtack\./ },
];

function listingsOf(business) {
  const listings = asList(business.presence?.listings);
  return LISTING_SITES.map((site) => {
    const hit = listings.find((l) => site.match.test(`${l?.site || ""} ${l?.url || ""}`.toLowerCase()));
    return { key: site.key, label: site.label, url: hit?.url || "", live: Boolean(hit) };
  });
}

function seoChecklist(business, published) {
  const any = published.length > 0;
  return [
    { key: "pages", label: "Pages live and indexable", done: any, detail: `${published.length} live` },
    {
      key: "schema",
      label: "Structured data (LocalBusiness, FAQ, Article)",
      done: any && published.every((p) => p.schema_jsonld),
      detail: `${published.filter((p) => p.schema_jsonld).length} of ${published.length}`,
    },
    {
      key: "meta",
      label: "Meta titles and descriptions",
      done: any && published.every((p) => p.title && p.meta_description),
    },
    { key: "ssr", label: "Server-rendered for AI crawlers", done: any },
    { key: "sitemap", label: "sitemap.xml live", done: any, url: any ? siteUrl(business, "sitemap.xml") : "" },
    { key: "llms", label: "llms.txt live", done: any, url: any ? siteUrl(business, "llms.txt") : "" },
    { key: "indexnow", label: "Submitted to Bing and AI search", done: any && business.consent_to_publish === true },
    {
      key: "domain",
      label: business.custom_domain ? `Your domain: ${business.custom_domain}` : "Your own domain",
      done: business.domain_status === "live",
      detail: business.domain_status === "pending_dns" ? "waiting on DNS" : "",
    },
  ];
}

// The package the owner bought: seven modules plus two add-ons.
function packageOf({ business, published, baseline, reviewCount, listings }) {
  const fromText = Boolean(business.current_news) && published.length > 3;
  const listed = listings.filter((l) => l.live).length;
  const modules = [
    { key: "geo", label: "AI visibility (GEO)", status: baseline ? "live" : "working", line: baseline ? `${baseline.total} questions tracked` : "Asking ChatGPT about you" },
    { key: "content", label: "AI answer content", status: published.length ? "live" : business.status === "interviewed" ? "working" : "next_up", line: `${published.length} answer pages live` },
    { key: "seo", label: "Website & technical SEO", status: published.length ? "live" : "next_up", line: published.length ? "Site, schema, sitemap, llms.txt" : "Goes live with your first page" },
    { key: "local", label: "Local SEO", status: listed >= 3 ? "live" : "next_up", line: `Listed on ${listed} of ${listings.length}` },
    { key: "reviews", label: "Reviews & reputation", status: reviewCount > 0 ? "live" : "next_up", line: reviewCount > 0 ? `${reviewCount} reviews found` : "No reviews found online" },
    { key: "fresh", label: "Fresh content", status: fromText ? "live" : "next_up", line: "A page from every job you text in" },
    { key: "reporting", label: "Reporting", status: "live", line: "Before/after score, this board" },
    { key: "video", label: "Video", status: "coming_soon", line: "A 30-second video from your call" },
    { key: "press", label: "Local press", status: "coming_soon", line: "Real local news, add-on" },
  ];
  const core = modules.filter((m) => m.status !== "coming_soon");
  return { modules, live: core.filter((m) => m.status === "live").length, total: core.length };
}

export async function buildOwnerBoard(base44, business) {
  const [pieces, checks, messages, interviews] = await Promise.all([
    base44.entities.ContentPiece.filter({ business_id: business.id }, { limit: 50 }),
    base44.entities.VisibilityCheck.filter({ business_id: business.id }, { limit: 100 }),
    base44.entities.Message.filter({ business_id: business.id }, { sort: "-created_date", limit: 20 }),
    base44.entities.Interview.filter({ business_id: business.id }, { sort: "-created_date", limit: 1 }),
  ]);

  const allChecks = asList(checks);
  const baselineRows = latestRun(allChecks, "baseline");
  const afterRows = latestRun(allChecks, "after");
  const baseline = scoreOf(baselineRows);
  const after = scoreOf(afterRows);
  const latestRows = afterRows.length ? afterRows : baselineRows;

  const pages = asList(pieces)
    .sort(byNewest)
    .map((p) => {
      const q = String(p.question || "").trim().toLowerCase();
      const check = afterRows.find((r) => String(r.prompt || "").trim().toLowerCase() === q);
      return {
        id: p.id,
        question: p.question || p.title || "",
        title: p.title || p.question || "",
        answer_snippet: p.answer_snippet || p.meta_description || "",
        status: p.status || "draft",
        public_url: p.public_url || "",
        published_at: p.published_at || "",
        has_schema: Boolean(p.schema_jsonld),
        critic_score: typeof p.critic_score === "number" ? p.critic_score : null,
        cited: Boolean(check?.our_page_cited),
      };
    });
  const published = pages.filter((p) => p.status === "published" && p.public_url);
  const publishedRaw = asList(pieces).filter((p) => p.status === "published" && p.public_url);

  const presence = business.presence || {};
  const reviewCount = Number(presence.review_count) || 0;
  const listings = listingsOf(business);

  const questions = asList(business.target_questions).map((question) => {
    const q = String(question).trim().toLowerCase();
    const row = latestRows.find((r) => String(r.prompt || "").trim().toLowerCase() === q);
    const page = published.find((p) => String(p.question).trim().toLowerCase() === q);
    return {
      question,
      page_url: page?.public_url || "",
      named: Boolean(row?.mentioned),
      cited: Boolean(row?.our_page_cited),
      excerpt: row?.answer_excerpt || "",
    };
  });

  const interview = asList(interviews)[0];

  return {
    business: {
      id: business.id,
      business_name: business.business_name,
      owner_name: business.owner_name,
      trade: business.trade,
      neighborhood: business.neighborhood,
      city: business.city,
      status: business.status,
      preferred_channel: business.preferred_channel || "sms",
      site_mode: business.site_mode || (business.website ? "blog" : "full_site"),
      custom_domain: business.custom_domain || "",
      domain_status: business.domain_status || "none",
      gaps: asList(business.gaps),
      facts: asList(business.facts),
      owner_quotes: asList(business.owner_quotes),
      proud_job: business.proud_job || null,
      current_news: business.current_news || "",
      tone_notes: business.tone_notes || "",
      consent_to_publish: business.consent_to_publish === true,
      sms_consent: business.sms_consent === true,
    },
    guy_number: formatNumber(secrets.get("TWILIO_FROM_NUMBER")),
    guy_number_raw: String(secrets.get("TWILIO_FROM_NUMBER") || ""),
    site_url: siteUrl(business),
    pages,
    score: {
      baseline,
      after,
      rows: (baselineRows.length ? baselineRows : afterRows).map((b) => {
        const a = afterRows.find((r) => r.prompt === b.prompt);
        return {
          prompt: b.prompt,
          before: Boolean(b.mentioned),
          after: a ? Boolean(a.mentioned) : null,
          cited: Boolean(a?.our_page_cited),
          excerpt: (a || b).answer_excerpt || "",
        };
      }),
    },
    share_of_voice: shareOfVoice(latestRows, business),
    questions,
    listings,
    reviews: { count: reviewCount, rating: Number(presence.google_rating) || null },
    seo: seoChecklist(business, publishedRaw),
    package: packageOf({ business, published, baseline, reviewCount, listings }),
    messages: asList(messages)
      .sort((a, b) => -byNewest(a, b))
      .map((m) => ({
        id: m.id,
        direction: m.direction,
        channel: m.channel,
        body: m.body,
        status: m.status,
        status_reason: m.status_reason,
        created_date: m.created_date,
      })),
    interview: interview
      ? {
          status: interview.status,
          summary: interview.summary || "",
          transcript: interview.transcript || "",
          recording_url: interview.recording_url || "",
          created_date: interview.created_date,
        }
      : null,
  };
}
