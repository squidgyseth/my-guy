import CardShell from "@/components/board/CardShell";
import { cn } from "@/lib/utils";

export default function CompetitorCard({ competitors }) {
  const max = Math.max(...competitors.map((competitor) => competitor.mentions), 1);

  return (
    <CardShell
      tone="auditor"
      mascot="auditor"
      plushSize="md"
      eyebrow="Last 30 days"
      title="Who AI names instead"
    >
      <div className="space-y-2.5">
        {competitors.map((competitor) => (
          <div key={competitor.name}>
            <div className="mb-1 flex items-baseline justify-between gap-2">
              <span
                className={cn(
                  "truncate text-[11.5px] font-semibold",
                  competitor.you ? "text-brand" : "text-ink",
                )}
              >
                {competitor.you ? `${competitor.name} (you)` : competitor.name}
              </span>
              <span className="eyebrow-sm shrink-0 text-ink/40">{competitor.mentions}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-ink/10">
              <div
                className={cn(
                  "h-full rounded-full transition-[width] duration-700 ease-out",
                  competitor.you ? "bg-brand" : "bg-ink/35",
                )}
                style={{ width: `${Math.round((competitor.mentions / max) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </CardShell>
  );
}