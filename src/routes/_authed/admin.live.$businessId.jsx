import { useEffect, useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { ChatBubble } from "@/components/live/ChatBubble";

// Admin only, for the big screen: the owner's thread as a phone chat, refreshed
// every two seconds while the demo runs.
export const Route = createFileRoute("/_authed/admin/live/$businessId")({
  ssr: false,
  head: () => ({ meta: [{ title: "Live — My Guy Team" }] }),
  component: LivePage,
});

function LivePage() {
  const { businessId } = Route.useParams();

  const { data } = useQuery({
    queryKey: ["live", businessId],
    queryFn: async () => {
      const [business, page] = await Promise.all([
        base44.entities.Business.get(businessId),
        base44.entities.Message.filter({ business_id: businessId }, { sort: "created_date", limit: 100 }),
      ]);
      return { business, messages: Array.isArray(page) ? page : page.items || [] };
    },
    refetchInterval: 2000,
  });

  const messages = data?.messages || [];
  const business = data?.business;
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <header className="flex items-center justify-between gap-4 border-b border-border bg-background px-5 py-4">
        <Link
          to="/admin/$businessId"
          params={{ businessId }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </Link>
        <div className="text-right">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary">Live · big screen</p>
          <p className="display mt-1 text-xl sm:text-2xl">
            {business?.business_name || "Loading…"}
            <span className="dot">.</span>
          </p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            {[business?.phone, business?.neighborhood].filter(Boolean).join(" · ") || "—"}
          </p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-6">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
          {messages.length === 0 ? (
            <p className="mt-16 text-center text-sm text-muted-foreground">No messages yet.</p>
          ) : (
            messages.map((message) => <ChatBubble key={message.id} message={message} />)
          )}
          <div ref={endRef} />
        </div>
      </div>
    </div>
  );
}