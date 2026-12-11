import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";

function tradeLabel(trade) {
  if (!trade) return "Trade";
  return trade.charAt(0).toUpperCase() + trade.slice(1);
}

export function BusinessCard({ business }) {
  const place = [business.neighborhood, business.city].filter(Boolean).join(" · ");

  return (
    <Link
      to="/admin/$businessId"
      params={{ businessId: business.id }}
      className="group block rounded-[1.25rem] border border-border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-[0_12px_32px_-18px_rgba(13,27,42,0.35)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-heading text-lg font-bold leading-tight text-foreground">
            {business.business_name || "Untitled business"}
          </h3>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">
            {business.owner_name ? `Owner: ${business.owner_name}` : "No owner name yet"}
          </p>
        </div>
        <StatusBadge status={business.status} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-foreground">
          {tradeLabel(business.trade)}
        </span>
        {place && (
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{place}</span>
          </span>
        )}
        {business.phone ? (
          <span className="inline-flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {business.phone}
          </span>
        ) : (
          <span className="text-xs font-medium text-primary">No phone yet</span>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
        <span className="text-xs text-muted-foreground">
          {(business.target_questions || []).length} questions tracked
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-foreground opacity-60 transition-opacity group-hover:opacity-100">
          Open
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}