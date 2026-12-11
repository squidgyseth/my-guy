import CardShell from "@/components/owner-board/CardShell";
import { cn } from "@/lib/utils";

const DOT = {
  live: "bg-mint",
  working: "bg-sun",
  pending: "bg-ink/15",
};

export default function ProgressCard({ modules }) {
  const live = modules.filter((module) => module.status === "live").length;

  return (
    <CardShell tone="white" className="p-5 sm:p-6">
      <div className="flex h-full flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
        <div className="shrink-0">
          <span className="eyebrow text-sidewalk">Package progress</span>
          <div className="mt-1.5 flex items-baseline gap-1">
            <span className="numeral text-[42px] text-ink">{live}</span>
            <span className="numeral text-[20px] text-ink/35">/{modules.length}</span>
          </div>
          <p className="mt-1 text-[11.5px] font-medium text-sidewalk">modules live</p>
        </div>

        <div className="grid min-w-0 flex-1 grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">
          {modules.map((module) => (
            <div key={module.name} className="flex min-w-0 items-start gap-2">
              <span
                className={cn(
                  "mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full",
                  DOT[module.status] || DOT.pending,
                )}
              />
              <div className="min-w-0">
                <p className="truncate text-[12px] font-semibold leading-tight text-ink">
                  {module.name}
                </p>
                <p className="mt-0.5 truncate text-[10px] font-medium leading-tight text-sidewalk">
                  {module.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </CardShell>
  );
}