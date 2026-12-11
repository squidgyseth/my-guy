import { createServerFn } from "@tanstack/react-start";
import { requireUser } from "@/lib/auth-middleware";
import { resetDemoBusiness } from "@/lib/demo.server";

// Signed-in admins only: this wipes the demo business's records.
export const resetDemo = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(({ context }) => {
    if (context.user?.role !== "admin") {
      throw Object.assign(new Error("Forbidden"), { status: 403 });
    }
    return resetDemoBusiness(context.getBase44().asServiceRole);
  });