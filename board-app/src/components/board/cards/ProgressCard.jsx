import CardShell from "@/components/board/CardShell";
import { cn } from "@/lib/utils";

const DOT = {
  live: "bg-ink",
  working: "bg-brand",
  pending: "bg-ink/20",
};

export default function ProgressCard({ modules }) {
  const live = modules.filter((module) => module.status === "live").length;

  return (
    <CardShell
      tone="strategist"
      mascot="strategist"
      plushSize="sm"
      className="sm:p-5"
      eyebrow="Package progress"
      title={`${live} of ${modules.length} modules live`}
      action={
        <span className="eyebrow-sm rounded-full bg-ink px-2.5 py-1 text-white">live</span>
      }
    >
      <div className="mt-auto grid grid-cols-2 gap-x-5 gap-y-1.5 pt-2 sm:grid-cols-3 lg:grid-cols-6">
        {modules.map((module) => (
          <div key={module.name} className="flex min-w-0 items-start gap-2">
            <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", DOT[module.status] || DOT.pending)} />
            <div className="min-w-0">
              <p className="truncate text-[11.5px] font-semibold leading-tight text-ink">
                {module.name}
              </p>
              <p className="mt-0.5 truncate text-[10px] font-medium leading-tight text-ink/45">
                {module.detail}
              </p>
            </div>
          </div>
        ))}
      </div>
    </CardShell>
  );
}