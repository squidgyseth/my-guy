import CardShell from "@/components/owner-board/CardShell";
import { cn } from "@/lib/utils";

const BAR = ["bg-cobalt", "bg-mint", "bg-candy", "bg-cobalt/70"];

export default function CompetitorCard({ competitors }) {
  const max = Math.max(...competitors.map((competitor) => competitor.mentions), 1);

  return (
    <CardShell tone="mist" mascot="auditor" plushSize="md">
      <div className="flex items-baseline justify-between gap-2">
        <span className="eyebrow text-sidewalk">Who AI names instead</span>
        <span className="eyebrow-sm hidden text-sidewalk sm:block">30 days</span>
      </div>

      <div className="mt-3 max-w-[78%] space-y-2">
        {competitors.length === 0 && (
          <p className="text-[11.5px] font-medium leading-snug text-sidewalk">
            Your guy is on it. Who AI names instead lands with the first check.
          </p>
        )}
        {competitors.map((competitor, index) => (
          <div key={competitor.name}>
            <div className="mb-1 flex items-baseline justify-between gap-2">
              <span
                className={cn(
                  "truncate text-[11px] font-semibold",
                  competitor.you ? "text-brand" : "text-sidewalk",
                )}
              >
                {competitor.you ? `${competitor.name} (you)` : competitor.name}
              </span>
              <span className="eyebrow-sm shrink-0 text-sidewalk">{competitor.mentions}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-line/70">
              <div
                className={cn(
                  "h-full rounded-full transition-[width] duration-700 ease-out",
                  competitor.you ? "bg-brand" : BAR[index % BAR.length],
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