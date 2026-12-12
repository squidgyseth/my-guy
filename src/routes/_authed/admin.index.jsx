import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { BusinessCard } from "@/components/admin/BusinessCard";

export const Route = createFileRoute("/_authed/admin/")({
  head: () => ({ meta: [{ title: "Businesses — My Guy Team" }] }),
  component: BusinessesPage,
});

async function loadBusinesses() {
  const page = await base44.entities.Business.list({ sort: "-created_date", limit: 200 });
  return Array.isArray(page) ? page : page.items || [];
}

function BusinessesPage() {
  const { data: businesses = [], isLoading } = useQuery({
    queryKey: ["businesses"],
    queryFn: loadBusinesses,
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Pipeline</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">
            Businesses<span className="dot">.</span>
          </h1>
          <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-muted-foreground">
            Every tradesperson who's been scanned, called and put live.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/admin/crew" className="guy-btn border border-border bg-card px-4 py-2 text-xs text-foreground">
            The crew
          </Link>
          <Link to="/room" className="guy-btn bg-primary px-4 py-2 text-xs text-primary-foreground">
            Agent room ↗
          </Link>
          <div className="rounded-[24px] bg-muted px-6 py-4">
            <p className="font-heading text-3xl font-extrabold tracking-[-0.045em] text-foreground">
              {isLoading ? "—" : businesses.length}
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Total</p>
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-[24px] border border-border bg-card/60" />
          ))}
        </div>
      )}

      {!isLoading && businesses.length === 0 && (
        <div className="rounded-[24px] border border-dashed border-border bg-card/60 px-6 py-16 text-center">
          <p className="font-heading text-lg font-bold text-foreground">No businesses yet</p>
          <p className="mt-1 text-sm text-muted-foreground">They'll land here as soon as someone signs up.</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {businesses.map((business) => (
          <BusinessCard key={business.id} business={business} />
        ))}
      </div>
    </div>
  );
}