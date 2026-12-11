import { cn } from "@/lib/utils";

export const FILTERS = [
  { key: "all", label: "All" },
  { key: "ai", label: "AI visibility" },
  { key: "seo", label: "SEO" },
  { key: "content", label: "Content & ads" },
  { key: "press", label: "Press" },
  { key: "calls", label: "Calls & texts" },
];

export default function FilterChips({ value, onChange, counts = {} }) {
  return (
    <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
      {FILTERS.map((filter) => {
        const active = value === filter.key;
        return (
          <button
            key={filter.key}
            type="button"
            onClick={() => onChange(filter.key)}
            aria-pressed={active}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-[13px] font-semibold tracking-[-0.01em] transition duration-200",
              active
                ? "bg-ink text-white"
                : "border border-line bg-card text-sidewalk hover:border-ink/25 hover:text-ink",
            )}
          >
            {filter.label}
            {counts[filter.key] ? (
              <span className={cn("ml-1.5 text-[11px]", active ? "text-white/45" : "text-sidewalk/70")}>
                {counts[filter.key]}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}