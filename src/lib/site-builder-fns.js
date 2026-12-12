import { createServerFn } from "@tanstack/react-start";
import { buildSiteFromOasis } from "@/lib/site-builder.server";

// Asks Base44 to build the client's site from the Site Builder's latest room brief.
export const buildSite = createServerFn({ method: "POST" }).handler(({ context }) =>
  buildSiteFromOasis(context.getBase44().asServiceRole),
);