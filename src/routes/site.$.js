import { createFileRoute } from "@tanstack/react-router";
import { renderSiteResponse } from "@/lib/site.server";

// PUBLIC: every business's site, blog, answer pages, sitemap and llms.txt.
// Server-rendered HTML only — a crawler gets the finished page, never the React
// app. No login: this is the whole point of the address.
export const Route = createFileRoute("/site/$")({
  server: {
    handlers: {
      GET: async ({ params, context }) => {
        const splat = params?._splat || "";
        return renderSiteResponse(context.getBase44().asServiceRole, splat);
      },
    },
  },
});