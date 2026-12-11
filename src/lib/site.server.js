import { tradeLabel } from "@/lib/signup";
import { siteUrl } from "@/lib/site-url";

// Everything a crawler sees. This module returns finished HTML strings — no
// React, no client bundle — so the public page is readable by an AI crawler
// that never runs JavaScript.

const CSS = `
:root{--bg:#F9F8F6;--alt:#F2F0EB;--ink:#0B0B0B;--muted:#3D3D3A;--line:#E6E3DC;--brand:#EE5A2C;--card:#fff}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.65 Inter,system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}
h1,h2,h3{font-family:"Bricolage Grotesque",Inter,sans-serif;font-weight:800;letter-spacing:-.045em;line-height:.98;margin:0}
a{color:var(--brand)}
.dot{color:var(--brand)}
.wrap{width:100%;max-width:780px;margin:0 auto;padding:0 20px}
.demo{background:var(--ink);color:#fff;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:10.5px;font-weight:500;letter-spacing:.14em;text-transform:uppercase;padding:10px 20px;text-align:center;line-height:1.5}
.demo strong{color:#fff}
nav.top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 0}
.brand{font-family:"Bricolage Grotesque",Inter,sans-serif;font-weight:800;font-size:18px;letter-spacing:-.04em;color:var(--ink);text-decoration:none}
.btn{display:inline-flex;align-items:center;gap:8px;background:var(--brand);color:var(--ink);font-weight:700;text-decoration:none;padding:14px 22px;border-radius:999px;font-size:16px}
.btn.small{padding:10px 16px;font-size:14px}
.btn.ghost{background:var(--ink);color:#fff;border:0}
.hero{padding:30px 0 22px}
.eyebrow{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:11px;font-weight:500;text-transform:uppercase;letter-spacing:.18em;color:var(--muted);margin:0 0 12px}
.hero h1{font-size:38px;line-height:.95}
.lede{color:var(--muted);font-size:18px;margin:16px 0 22px}
.actions{display:flex;flex-wrap:wrap;gap:10px}
section{padding:34px 0;border-top:1px solid var(--line)}
section:nth-of-type(even){background:var(--alt);box-shadow:0 0 0 100vmax var(--alt);clip-path:inset(0 -100vmax)}
section h2{font-size:22px;margin-bottom:14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:24px;padding:20px}
.chip{display:inline-block;background:#fff;border:1px solid var(--line);border-radius:999px;padding:8px 14px;font-size:14px;font-weight:600;margin:0 8px 8px 0}
blockquote{margin:0 0 6px;font-family:"Bricolage Grotesque",Inter,sans-serif;font-size:20px;font-weight:700;letter-spacing:-.03em;line-height:1.3}
.attrib{color:var(--muted);font-size:14px;margin:0}
ul.plain{padding-left:18px;margin:0}
ul.plain li{margin:6px 0}
.facts{list-style:none;padding:0;margin:0}
.facts li{color:var(--muted);font-size:15px;margin:0 0 10px}
.facts a{font-size:12px;margin-left:6px;white-space:nowrap}
details{border-bottom:1px solid var(--line);padding:14px 0}
details:last-of-type{border-bottom:0}
details summary{font-weight:700;cursor:pointer}
details p{color:var(--muted);margin:10px 0 0}
.guides a{display:block;text-decoration:none;color:var(--ink);padding:14px 0;border-bottom:1px solid var(--line);font-weight:700}
.guides a:last-child{border-bottom:0}
.guides small{display:block;color:var(--muted);font-weight:400;margin-top:4px}
.visit{display:inline-flex;align-items:center;gap:6px;font-weight:700;font-size:14px;text-decoration:none;border:1px solid var(--line);border-radius:999px;padding:10px 16px;color:var(--ink);background:#fff}
.body p{margin:0 0 16px}
.body h2{font-size:20px;margin:26px 0 10px}
.body ul{padding-left:18px;margin:0 0 16px}
.muted{color:var(--muted)}
footer{padding:30px 0 48px;margin-top:24px;border-top:1px solid var(--line);color:var(--muted);font-size:13px}
footer p{margin:4px 0}
@media(min-width:640px){.hero h1{font-size:54px}}
`;

export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

// Model-written HTML: drop scripts and inline handlers before it goes out.
function safeHtml(value) {
  return String(value || "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son[a-z]+="[^"]*"/gi, "")
    .replace(/\son[a-z]+='[^']*'/gi, "");
}

function jsonLd(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function place(business) {
  return [business.neighborhood, business.city].filter(Boolean).join(", ");
}

function telHref(phone) {
  return `tel:${String(phone).replace(/[^\d+]/g, "")}`;
}

function demoBanner(business) {
  if (business.consent_to_publish) return "";
  return `<div class="demo"><strong>DEMO, not published.</strong> This page was built by My Guy as a preview. It is not indexed and the owner has not approved it yet.</div>`;
}

function documentShell(business, { title, description, canonical, body, jsonld }) {
  const noindex = !business.consent_to_publish;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex, nofollow">' : ""}
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:type" content="website">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
${jsonld ? `<script type="application/ld+json">${jsonLd(jsonld)}</script>` : ""}
<style>${CSS}</style>
</head>
<body>
${demoBanner(business)}
<div class="wrap">
${body}
<footer>
<p>${esc(business.business_name)}${place(business) ? ` · ${esc(place(business))}` : ""}</p>
<p>Page built and looked after by My Guy — the marketing guy for local trades.</p>
</footer>
</div>
</body>
</html>`;
}

function callButton(business, extra = "") {
  if (business.phone) {
    return `<a class="btn${extra}" href="${esc(telHref(business.phone))}">Call ${esc(business.phone)}</a>`;
  }
  return `<a class="btn${extra}" href="#contact">Get in touch</a>`;
}

function navTop(business, { homeLabel, homeHref, extraLink = "" }) {
  return `<nav class="top">
<a class="brand" href="${esc(homeHref)}">${esc(homeLabel)}</a>
${extraLink}
</nav>`;
}

function websiteLink(business) {
  if (!business.website) return "";
  return `<a class="visit" href="${esc(business.website)}" rel="nofollow noopener" target="_blank">Visit ${esc(business.business_name)} website →</a>`;
}

function guidesSection(business, pages, heading = "Guides") {
  if (!pages.length) return "";
  return `<section class="guides">
<h2>${esc(heading)}</h2>
${pages
  .map(
    (page) => `<a href="${esc(page.public_url || siteUrl(business, page.slug))}">${esc(page.title || page.question)}${
      page.answer_snippet ? `<small>${esc(page.answer_snippet)}</small>` : ""
    }</a>`,
  )
  .join("")}
</section>`;
}

function contactSection(business) {
  const rows = [];
  if (business.address) rows.push(`<p class="muted">${esc(business.address)}</p>`);
  if (business.phone) rows.push(`<p><a href="${esc(telHref(business.phone))}">${esc(business.phone)}</a></p>`);
  if (business.service_area?.length) rows.push(`<p class="muted">Covering ${esc(business.service_area.join(", "))}.</p>`);
  if (business.website) rows.push(`<p>${websiteLink(business)}</p>`);
  return `<section id="contact">
<h2>Contact</h2>
<div class="card">
${rows.join("") || '<p class="muted">Phone and address to follow.</p>'}
<div class="actions" style="margin-top:14px">${callButton(business, " small")}</div>
</div>
</section>`;
}

export function localBusinessJsonLd(business) {
  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: business.business_name,
    url: siteUrl(business),
    description: business.scan_summary || `${tradeLabel(business.trade)} serving ${place(business) || "the local area"}.`,
  };
  if (business.phone) data.telephone = business.phone;
  if (business.address) {
    data.address = {
      "@type": "PostalAddress",
      streetAddress: business.address,
      addressLocality: business.city || "",
    };
  }
  if (business.service_area?.length) data.areaServed = business.service_area;
  if (business.website) data.sameAs = [business.website];
  return data;
}

export function pageJsonLd(business, page) {
  const url = page.public_url || siteUrl(business, page.slug);
  const graph = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: page.title || page.question,
      description: page.meta_description || page.answer_snippet || "",
      url,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      author: { "@type": "Organization", name: business.business_name, url: siteUrl(business) },
      publisher: { "@type": "Organization", name: business.business_name },
      isPartOf: {
        "@type": "WebSite",
        name: business.website ? `${business.business_name} Blog` : business.business_name,
        url: siteUrl(business),
      },
    },
  ];
  if (business.website) graph[0].sameAs = [business.website];
  if (Array.isArray(page.faqs) && page.faqs.length) {
    graph.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    });
  }
  return graph;
}

// ---------------------------------------------------------------- full site

function fullSiteBody(business, pages) {
  const home = siteUrl(business);
  const area = place(business);
  const services = (business.services || []).filter(Boolean);
  const differentiators = (business.differentiators || []).filter(Boolean);
  const facts = (business.facts || []).filter((fact) => fact?.fact);
  const quote = (business.owner_quotes || [])[0] || "";
  const proud = business.proud_job && business.proud_job.title ? business.proud_job : null;
  const lede = [
    `${tradeLabel(business.trade)}${area ? ` in ${area}` : ""}`,
    services.length ? services.slice(0, 3).join(", ").toLowerCase() : "",
  ]
    .filter(Boolean)
    .join(" — ");

  const faqs = pages
    .filter((page) => page.question && page.answer_snippet)
    .slice(0, 4)
    .map(
      (page) => `<details><summary>${esc(page.question)}</summary><p>${esc(page.answer_snippet)}</p>
<p><a href="${esc(page.public_url || siteUrl(business, page.slug))}">Read the full answer</a></p></details>`,
    )
    .join("");

  return `${navTop(business, { homeLabel: business.business_name, homeHref: home, extraLink: callButton(business, " small") })}

<header class="hero">
${area ? `<p class="eyebrow">${esc(tradeLabel(business.trade))} · ${esc(area)}</p>` : ""}
<h1>${esc(business.business_name)}<span class="dot">.</span></h1>
<p class="lede">${esc(lede || "Local, reliable, and easy to reach.")}</p>
<div class="actions">${callButton(business)}<a class="btn ghost" href="#contact">Get a quote</a></div>
</header>

${
  services.length
    ? `<section><h2>What we do</h2><div>${services
        .map((service) => `<span class="chip">${esc(service)}</span>`)
        .join("")}</div></section>`
    : ""
}

${
  quote || proud || differentiators.length
    ? `<section><h2>About ${esc(business.owner_name || business.business_name)}</h2>
${quote ? `<div class="card"><blockquote>“${esc(quote)}”</blockquote><p class="attrib">— ${esc(business.owner_name || business.business_name)}</p></div>` : ""}
${proud ? `<div class="card" style="margin-top:12px"><h3 style="font-size:17px">${esc(proud.title)}</h3><p class="muted" style="margin:8px 0 0">${esc(proud.story || "")}${proud.location ? ` (${esc(proud.location)})` : ""}</p></div>` : ""}
${
  differentiators.length
    ? `<div style="margin-top:14px">${differentiators.map((item) => `<span class="chip">${esc(item)}</span>`).join("")}</div>`
    : ""
}
</section>`
    : ""
}

${
  facts.length
    ? `<section><h2>Where this comes from</h2><ul class="facts">${facts
        .slice(0, 8)
        .map(
          (fact) =>
            `<li>${esc(fact.fact)}${fact.source_url ? `<a href="${esc(fact.source_url)}" rel="nofollow noopener" target="_blank">source</a>` : ""}</li>`,
        )
        .join("")}</ul></section>`
    : ""
}

${faqs ? `<section><h2>Questions we get asked</h2>${faqs}</section>` : ""}

${contactSection(business)}

${guidesSection(business, pages, "Guides")}`;
}

// --------------------------------------------------------------- blog index

function indexBody(business, pages, mode) {
  const home = siteUrl(business);
  const heading = mode === "pages_only" ? `${business.business_name} — Advice` : `${business.business_name} Blog`;
  const intro = business.website
    ? `Answers to the questions local customers actually ask, written by ${business.business_name}${place(business) ? ` in ${place(business)}` : ""}.`
    : `Answers to the questions local customers actually ask${place(business) ? ` around ${place(business)}` : ""}.`;

  return `${navTop(business, {
    homeLabel: heading,
    homeHref: home,
    extraLink: business.website ? websiteLink(business) : callButton(business, " small"),
  })}

<header class="hero">
<p class="eyebrow">${esc(tradeLabel(business.trade))}${place(business) ? ` · ${esc(place(business))}` : ""}</p>
<h1>${esc(heading)}<span class="dot">.</span></h1>
<p class="lede">${esc(intro)}</p>
</header>

${
  pages.length
    ? `<section class="guides">${pages
        .map(
          (page) =>
            `<a href="${esc(page.public_url || siteUrl(business, page.slug))}">${esc(page.title || page.question)}${
              page.answer_snippet ? `<small>${esc(page.answer_snippet)}</small>` : ""
            }</a>`,
        )
        .join("")}</section>`
    : `<section><div class="card"><p class="muted">Guides are being written. Check back shortly.</p></div></section>`
}

${business.website ? `<section><div class="card">${websiteLink(business)}</div></section>` : ""}

${contactSection(business)}`;
}

// -------------------------------------------------------------- answer page

function pageBody(business, page, siblings) {
  const home = siteUrl(business);
  const faqs = Array.isArray(page.faqs) ? page.faqs.filter((faq) => faq?.question && faq?.answer) : [];
  const others = siblings.filter((other) => other.id !== page.id);

  return `${navTop(business, {
    homeLabel: business.website ? `${business.business_name} Blog` : business.business_name,
    homeHref: home,
    extraLink: business.website ? websiteLink(business) : callButton(business, " small"),
  })}

<header class="hero">
<p class="eyebrow"><a href="${esc(home)}" style="text-decoration:none">Guides</a></p>
<h1>${esc(page.title || page.question)}<span class="dot">.</span></h1>
${page.answer_snippet ? `<p class="lede">${esc(page.answer_snippet)}</p>` : ""}
<div class="actions">${callButton(business)}</div>
</header>

<section class="body">
${safeHtml(page.body_html)}
</section>

${faqs.length ? `<section><h2>Questions we get asked</h2>${faqs.map((faq) => `<details><summary>${esc(faq.question)}</summary><p>${esc(faq.answer)}</p></details>`).join("")}</section>` : ""}

${business.website ? `<section><div class="card">${websiteLink(business)}</div></section>` : ""}

${contactSection(business)}

${guidesSection(business, others, "More guides")}`;
}

// ------------------------------------------------------------------ exports

export function renderHome(business, pages) {
  const mode = business.site_mode || "full_site";
  const title = mode === "full_site" ? business.business_name : `${business.business_name} Blog`;
  const description =
    business.scan_summary ||
    `${tradeLabel(business.trade)}${place(business) ? ` in ${place(business)}` : ""}. ${business.business_name}.`;

  return documentShell(business, {
    title: mode === "full_site" ? `${business.business_name} · ${tradeLabel(business.trade)}` : title,
    description,
    canonical: siteUrl(business),
    body: mode === "full_site" ? fullSiteBody(business, pages) : indexBody(business, pages, mode),
    jsonld: localBusinessJsonLd(business),
  });
}

export function renderAnswerPage(business, page, siblings) {
  return documentShell(business, {
    title: page.title || page.question,
    description: page.meta_description || page.answer_snippet || "",
    canonical: page.public_url || siteUrl(business, page.slug),
    body: pageBody(business, page, siblings),
    jsonld: pageJsonLd(business, page),
  });
}

export function renderSitemap(business, pages) {
  const urls = [siteUrl(business), ...pages.map((page) => page.public_url || siteUrl(business, page.slug))];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${esc(url)}</loc></url>`).join("\n")}
</urlset>`;
}

export function renderLlms(business, pages) {
  const lines = [
    `# ${business.business_name}`,
    "",
    `> ${business.scan_summary || `${tradeLabel(business.trade)}${place(business) ? ` serving ${place(business)}` : ""}.`}`,
    "",
  ];
  if (business.phone) lines.push(`Phone: ${business.phone}`);
  if (business.address) lines.push(`Address: ${business.address}`);
  if (business.service_area?.length) lines.push(`Service area: ${business.service_area.join(", ")}`);
  if (business.website) lines.push(`Their own website: ${business.website}`);
  if (business.services?.length) lines.push(`Services: ${business.services.join(", ")}`);
  lines.push("");
  if (pages.length) {
    lines.push("## Guides", "");
    for (const page of pages) {
      lines.push(`- [${page.title || page.question}](${page.public_url || siteUrl(business, page.slug)}): ${page.answer_snippet || ""}`);
    }
    lines.push("");
  }
  lines.push(`Home: ${siteUrl(business)}`, "");
  return lines.join("\n");
}

export function renderNotFound(message) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Not found</title><meta name="robots" content="noindex"><style>${CSS}</style></head><body><div class="wrap" style="padding:48px 20px"><h1>Not found</h1><p class="muted">${esc(message)}</p></div></body></html>`;
}

// The public entry point: one URL shape for home, answer pages, sitemap, llms.
export async function renderSiteResponse(base44, splat) {
  const parts = String(splat || "")
    .split("/")
    .filter(Boolean)
    .map((part) => decodeURIComponent(part));

  const slug = parts[0] || "";
  const rest = parts.slice(1).join("/");

  const htmlResponse = (body, status = 200) =>
    new Response(body, {
      status,
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=60" },
    });

  if (!slug) return htmlResponse(renderNotFound("No business in this address."), 404);

  const found = await base44.entities.Business.filter({ slug }, { limit: 1 });
  const business = (Array.isArray(found) ? found : found.items || [])[0];
  if (!business) return htmlResponse(renderNotFound("That address doesn't belong to anyone yet."), 404);

  const pieces = await base44.entities.ContentPiece.filter(
    { business_id: business.id },
    { sort: "-created_date", limit: 50 },
  );
  // Only published pages are public: a draft is a 404, and never listed.
  const pages = (Array.isArray(pieces) ? pieces : pieces.items || []).filter(
    (piece) => piece.slug && (piece.title || piece.question) && piece.status === "published",
  );

  if (rest === "sitemap.xml") {
    return new Response(renderSitemap(business, pages), {
      headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=60" },
    });
  }
  if (rest === "llms.txt") {
    return new Response(renderLlms(business, pages), {
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=60" },
    });
  }
  if (!rest) return htmlResponse(renderHome(business, pages));

  const page = pages.find((piece) => piece.slug === rest);
  if (!page) return htmlResponse(renderNotFound("That page isn't here."), 404);
  return htmlResponse(renderAnswerPage(business, page, pages));
}