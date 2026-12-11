import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { waitUntil } from "base44:runtime";
import { requireUser } from "@/lib/auth-middleware";
import { generateContent, publishContent } from "@/lib/content.server";

function serviceRole(context) {
  if (context.user?.role !== "admin") {
    throw Object.assign(new Error("Forbidden"), { status: 403 });
  }
  return context.getBase44().asServiceRole;
}

export const publishPages = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64), page_id: z.string().max(64).optional() }))
  .handler(({ data, context }) => publishContent(serviceRole(context), data.id, data.page_id));

// Three pages through the Strategist and the Critic takes minutes, so it runs
// after the response; the Pages tab polls until the new drafts land.
export const regeneratePages = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(({ data, context }) => {
    waitUntil(generateContent(serviceRole(context), data.id).catch(() => {}));
    return { ok: true };
  });