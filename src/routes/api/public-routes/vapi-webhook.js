import { createFileRoute } from "@tanstack/react-router";
import { handleVapiMessage } from "@/lib/call.server";

// PUBLIC: Vapi posts here with no Base44 login. Lives under the public-routes
// prefix so it stays reachable on a Private app. Every reply is 200 {} unless
// the payload is a tool-calls request, which gets the tool results back.
export const Route = createFileRoute("/api/public-routes/vapi-webhook")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        let payload;
        try {
          payload = await request.json();
        } catch {
          return Response.json({});
        }

        const message = payload?.message || payload || {};
        const result = await handleVapiMessage(context.getBase44().asServiceRole, message);
        return Response.json(result || {});
      },
    },
  },
});