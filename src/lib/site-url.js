// The ONE place a business's public web address is built.
//
// Today every business lives on the page function's URL, keyed by slug:
//   https://<our host>/site?b=<slug>              (home / blog index / pages index)
//   https://<our host>/site?b=<slug>&p=<path>     (one answer page)
// When we move to <slug>.<our domain>, or a customer's own subdomain
// (blog.theirsite.com) pointed at us with a CNAME, only this file changes —
// everything else asks siteUrl().

export const SITE_HOST = "hidden-my-guy-pro.base44.app";
export const SITE_PATH = "/site";

export function siteUrl(business, path = "") {
  if (!business?.slug) return "";

  const clean = String(path).replace(/^\/+/, "");

  // A live custom domain wins over our own address.
  if (business.domain_status === "live" && business.custom_domain) {
    return `https://${business.custom_domain}${clean ? `/${clean}` : ""}`;
  }

  const query = `?b=${encodeURIComponent(business.slug)}${clean ? `&p=${encodeURIComponent(clean)}` : ""}`;
  return `https://${SITE_HOST}${SITE_PATH}${query}`;
}