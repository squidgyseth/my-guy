// The ONE place a business's public web address is built.
//
// Today every business lives on the public page function's URL, keyed by slug:
//   https://<our host>/site/<slug>              (home / blog index / guides)
//   https://<our host>/site/<slug>/<page>       (one answer page)
//   https://<our host>/site/<slug>/sitemap.xml
//   https://<our host>/site/<slug>/llms.txt
// When we move to <slug>.<our domain>, or a customer's own domain pointed at us
// with a CNAME, only this file changes — everything else asks siteUrl().

export const SITE_HOST = "hidden-my-guy-pro.base44.app";
export const SITE_PATH = "/site";

// No website of their own: we build them a full site. They already have one:
// we add the blog (answer pages) beside it and link back to theirs.
export function resolveSiteMode(business) {
  return business?.website ? "blog" : "full_site";
}

export function siteUrl(business, path = "") {
  if (!business?.slug) return "";

  const clean = String(path).replace(/^\/+/, "");

  // A live custom domain wins over our own address.
  if (business.domain_status === "live" && business.custom_domain) {
    return `https://${business.custom_domain}${clean ? `/${clean}` : ""}`;
  }

  const base = `https://${SITE_HOST}${SITE_PATH}/${encodeURIComponent(business.slug)}`;
  return clean ? `${base}/${clean}` : base;
}