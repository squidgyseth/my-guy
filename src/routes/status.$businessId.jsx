import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight } from "lucide-react";
import { getPublicStatus } from "@/lib/server-fns";
import { PublicShell } from "@/components/public/PublicShell";
import { StatusStepper } from "@/components/status/StatusStepper";

export const Route = createFileRoute("/status/$businessId")({
  ssr: false,
  validateSearch: (search) => ({ k: typeof search.k === "string" ? search.k : undefined }),
  head: () => ({
    meta: [
      { title: "Your status — My Guy" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StatusPage,
});

const CHANNEL_LINE = {
  sms: "Your guy will text you on that mobile.",
  voice: "Your guy will ring you on that mobile.",
  whatsapp: "Your guy will message you on WhatsApp.",
};

function copy(status) {
  if (status === "live") return ["You're live ✅", "Your pages are up — here's where to find them."];
  if (status === "content_ready") return ["Your pages are written.", "They go live the moment your guy publishes them."];
  if (status === "interviewed") return ["Great chat.", "Your guy is writing your pages now."];
  if (status === "calling") return ["Your guy is calling you now 📞", "Pick up — it takes about five minutes."];
  if (status === "scanned") return ["Found you.", "Now checking what ChatGPT says about you."];
  return ["You're in.", "Your details are with your guy. Nothing else to do."];
}

function StatusPage() {
  const { businessId } = Route.useParams();
  const { k } = Route.useSearch();
  const fetchStatus = useServerFn(getPublicStatus);

  const { data, isLoading } = useQuery({
    queryKey: ["public-status", businessId, k],
    queryFn: () => fetchStatus({ data: { id: businessId, key: k } }),
    enabled: Boolean(k),
    refetchInterval: (query) => (query.state.data?.status === "live" ? false : 3000),
  });

  if (!k) {
    return (
      <PublicShell>
        <p className="eyebrow">Your status</p>
        <h1 className="display mt-3 text-4xl">This link is missing its key<span className="dot">.</span></h1>
        <p className="mt-4 text-muted-foreground">
          Open the status link your guy sent you — it has everything needed to show your page.
        </p>
        <Link to="/signup" className="pill mt-7">
          Sign up a business ↗
        </Link>
      </PublicShell>
    );
  }

  if (isLoading) {
    return (
      <PublicShell>
        <div className="h-40 animate-pulse rounded-[24px] border border-border bg-card/60" />
      </PublicShell>
    );
  }

  if (!data) {
    return (
      <PublicShell>
        <p className="eyebrow">Your status</p>
        <h1 className="display mt-3 text-4xl">We can't find that status page<span className="dot">.</span></h1>
        <p className="mt-4 text-muted-foreground">The link may have been mistyped or replaced by a newer one.</p>
        <Link to="/signup" className="pill mt-7">
          Sign up a business ↗
        </Link>
      </PublicShell>
    );
  }

  const [headline, subline] = copy(data.status);

  return (
    <PublicShell>
      <p className="eyebrow">Your guy</p>
      <h1 className="display mt-3 text-[2.2rem] sm:text-5xl">
        {data.business_name}
        <span className="dot">.</span>
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {[data.neighborhood, data.city].filter(Boolean).join(" · ")}
      </p>

      <div className="mt-6 rounded-[24px] bg-muted p-5">
        <p className="font-heading text-lg font-bold text-foreground">{headline}</p>
        <p className="mt-1 text-sm text-muted-foreground">{subline}</p>
      </div>

      <div className="mt-4">
        <StatusStepper status={data.status} />
      </div>

      {data.status === "live" && (
        <Link to="/board" className="pill mt-5 w-full py-4 text-base">
          Open your owner board ↗
        </Link>
      )}

      {data.status === "live" && data.pages?.length > 0 && (
        <div className="mt-5 rounded-[24px] border border-border bg-card p-5">
          <p className="eyebrow">Your pages</p>
          <ul className="mt-3 space-y-2">
            {data.pages.map((page) => (
              <li key={page.public_url}>
                <a
                  href={page.public_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  {page.title || "Your page"}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-6 text-sm text-muted-foreground">
        {CHANNEL_LINE[data.preferred_channel] || CHANNEL_LINE.sms}
      </p>
      <p className="mt-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
        This page updates by itself. Keep the link — it's yours.
      </p>

      <Link to="/signup" className="mt-7 inline-flex items-center gap-1 text-sm font-bold text-foreground hover:underline">
        Sign up another business ↗
      </Link>
    </PublicShell>
  );
}