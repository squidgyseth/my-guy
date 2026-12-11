import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { checkVisibility, scanPresence } from "@/lib/scan.server";

const IdInput = z.object({ id: z.string().min(1).max(64) });

// Signed-in callers only, and only an admin may spend the app's credits.
function serviceRole(context) {
  if (context.user?.role !== "admin") {
    throw Object.assign(new Error("Forbidden"), { status: 403 });
  }
  return context.getBase44().asServiceRole;
}

export const runScan = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(IdInput)
  .handler(({ data, context }) => scanPresence(serviceRole(context), data.id));

export const runBaseline = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(IdInput)
  .handler(({ data, context }) => checkVisibility(serviceRole(context), data.id, "baseline"));

// The same questions again, once the pages are live — this is the number the
// owner actually cares about.
export const runAfterCheck = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(IdInput)
  .handler(({ data, context }) => checkVisibility(serviceRole(context), data.id, "after"));