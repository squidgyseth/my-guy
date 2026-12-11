import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { guyBrain } from "@/lib/brain.server";

// The in-app agent's ONLY tool. The platform calls it as the signed-in app user,
// so requireUserRoute keeps it shut to everyone else. It runs service-role so a
// signed-in owner can reach their own business past the admin-only record rules.
export const Route = createFileRoute("/api/guy-brain")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ request, context }) => {
        const body = await request.json().catch(() => ({}));
        const message = String(body?.message || "").slice(0, 1000);
        if (!message) return Response.json({ error: "message is required" }, { status: 400 });

        const result = await guyBrain(context.getBase44().asServiceRole, {
          phone: String(body?.phone || "").slice(0, 32),
          businessId: String(body?.business_id || "").slice(0, 64),
          channel: "whatsapp",
          message,
          via: "agent",
        });

        return Response.json(result);
      },
    },
  },
});