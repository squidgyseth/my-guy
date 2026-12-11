import CardShell from "@/components/board/CardShell";
import Pill from "@/components/board/Pill";
import { cn } from "@/lib/utils";

function Bar({ label, value, total, strong }) {
  return (
    <div className="flex items-center gap-2">
      <span className="eyebrow-sm w-12 shrink-0 text-ink/40">{label}</span>
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/12">
        <span
          className={cn(
            "block h-full rounded-full transition-[width] duration-700 ease-out",
            strong ? "bg-ink" : "bg-ink/35",
          )}
          style={{ width: `${Math.round((value / total) * 100)}%` }}
        />
      </span>
      <span className="eyebrow-sm w-5 shrink-0 text-right text-ink/55">{value}</span>
    </div>
  );
}

export default function VisibilityCard({ score, engines, onRecheck, rechecking }) {
  return (
    <CardShell
      tone="auditor"
      mascot="auditor"
      plushSize="lg"
      eyebrow="AI score"
      title="Named in AI answers"
      note="What AI says when a neighbor asks who to call."
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-6">
        <div className="flex items-baseline">
          <span className="numeral text-[64px] leading-none text-ink sm:text-[84px]">
            {score.now}
          </span>
          <span className="numeral ml-1 text-[26px] text-ink/35">/{score.total}</span>
        </div>

        <div className="w-full space-y-2 sm:max-w-[260px]">
          <Bar label="Before" value={score.before} total={score.total} />
          <Bar label="Now" value={score.now} total={score.total} strong />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {engines.map((engine) => (
          <span
            key={engine.name}
            className={cn(
              "eyebrow-sm inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5",
              engine.named ? "bg-ink text-white" : "bg-card/60 text-ink/50",
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", engine.named ? "bg-brand" : "bg-ink/25")} />
            {engine.name}
          </span>
        ))}
      </div>

      <div className="mt-auto pt-4">
        <Pill onClick={onRecheck} disabled={rechecking} variant="black">
          {rechecking ? "Asking the engines" : "Re-check now"}
        </Pill>
      </div>
    </CardShell>
  );
}