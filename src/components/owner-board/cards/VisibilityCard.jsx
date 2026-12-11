import { RefreshCw } from "lucide-react";
import CardShell from "@/components/owner-board/CardShell";
import DotOrb from "@/components/owner-board/DotOrb";
import { cn } from "@/lib/utils";

function Bar({ label, value, total, strong }) {
  return (
    <div className="flex items-center gap-2">
      <span className="eyebrow-sm w-12 shrink-0 text-white/50">{label}</span>
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
        <span
          className={cn(
            "block h-full rounded-full transition-[width] duration-700 ease-out",
            strong ? "bg-white" : "bg-white/45",
          )}
          style={{ width: `${Math.round((value / total) * 100)}%` }}
        />
      </span>
      <span className="eyebrow-sm w-6 shrink-0 text-right text-white/70">{value}</span>
    </div>
  );
}

export default function VisibilityCard({ score, engines, onRecheck, rechecking }) {
  const empty = !score.total;

  return (
    <CardShell tone="blue" mascot="auditor" plushSize="xl">
      <DotOrb className="-left-20 -top-20 h-[340px] w-[340px]" />

      <div className="relative flex flex-col gap-5 sm:flex-row sm:gap-6">
        <div className="min-w-0 sm:flex-1">
          <span className="eyebrow text-white/65">Your AI score</span>
          <div className="mt-1 flex items-baseline gap-1.5">
            {empty ? (
              <span className="headline text-[32px] leading-tight text-white sm:text-[38px]">
                Checking…
              </span>
            ) : (
              <>
                <span className="numeral text-[76px] text-white sm:text-[92px]">{score.now}</span>
                <span className="numeral text-[30px] text-white/45">/{score.total}</span>
              </>
            )}
          </div>
          <span className="mt-2 inline-flex rounded-[10px] bg-white/15 px-2.5 py-1 text-[12.5px] font-semibold leading-snug text-white">
            {empty ? "No baseline yet" : "Named in AI answers"}
          </span>
        </div>

        <div className="sm:w-[44%] sm:max-w-[300px] sm:pb-6">
          {empty ? (
            <p className="max-w-[250px] text-[12.5px] font-medium leading-snug text-white/70">
              Your guy is on it. He asks the engines your customers use, then shows you
              what came back.
            </p>
          ) : (
            <div className="space-y-2">
              <Bar label="Now" value={score.now} total={score.total} strong />
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-1.5">
            {engines.map((engine) => (
              <span
                key={engine.name}
                className={cn(
                  "eyebrow-sm inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5",
                  engine.named ? "border-white/25 bg-white/10 text-white" : "border-white/15 text-white/45",
                )}
              >
                <span
                  className={cn("h-1.5 w-1.5 rounded-full", engine.named ? "bg-mint" : "bg-white/30")}
                />
                {engine.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="relative mt-auto pt-4">
        <button
          type="button"
          onClick={onRecheck}
          disabled={rechecking}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white px-4 text-[12px] font-semibold text-ink transition duration-200 hover:-translate-y-0.5 disabled:opacity-50"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", rechecking && "animate-spin")} strokeWidth={2.4} />
          {rechecking ? "Asking the engines…" : "Re-check now"}
        </button>
      </div>
    </CardShell>
  );
}