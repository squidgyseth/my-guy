import { createFileRoute } from "@tanstack/react-router";
import { MY_GUY } from "@/lib/mt";

export const Route = createFileRoute("/workspace/visibility")({
  head: () => ({ meta: [{ title: "Visibility — demo owner workspace" }] }),
  component: VisibilityPage,
});

const CHECKS = [
  { label: "Local search", status: "no search console attached" },
  { label: "Business profile views", status: "not connected" },
  { label: "AI answers quoting the page", status: "no samples collected" },
  { label: "Microsite", status: "hosted separately, DNS unchanged" },
];

const WOULD_MEASURE = [
  "The searches that found the page, and the neighbourhoods they came from",
  "Whether an assistant quoted a sourced answer, and which one",
  "Calls and texts traced back to the page",
  "The questions asked in the Ask panel that had no sourced answer",
];

function VisibilityPage() {
  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <h2 className="text-balance font-display text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[0.96] tracking-[-0.02em]">
          Not indexed yet.
        </h2>
        <p className="mt-5 max-w-xl text-[15px] leading-[1.75] text-ink/70">
          Nothing is measured here. No search console, business profile or analytics connection is
          attached, so there are no numbers to show. A chart at this stage would be decoration.
        </p>

        <div className="mt-10 border-b border-ink/15">
          {CHECKS.map((check) => (
            <div
              key={check.label}
              className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/15 py-4"
            >
              <span className="text-[15px] text-ink/80">{check.label}</span>
              <span className="font-mono text-[11px] text-ink/40">{check.status}</span>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-ink/15 pt-6">
          <p className="font-display text-[clamp(1.6rem,2.6vw,2.1rem)] leading-[1.2]">
            The microsite is a separate host.
          </p>
          <p className="mt-3 max-w-xl text-[15px] leading-[1.75] text-ink/70">
            {MY_GUY.microsite} would be served on its own, apart from mtplumbing.com. Nothing on the
            existing site changes, no DNS records move, and the decision to point a domain at it
            stays with the owner.
          </p>
        </div>
      </div>

      <aside className="lg:col-span-4 lg:col-start-9">
        <div className="border-t border-ink/15 pt-5">
          <p className="font-display text-2xl">What would be measured</p>
          <ul className="mt-4 space-y-3 text-[14px] leading-relaxed text-ink/70">
            {WOULD_MEASURE.map((line) => (
              <li key={line} className="flex items-baseline gap-3">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-ink/35" aria-hidden="true" />
                {line}
              </li>
            ))}
          </ul>
          <p className="mt-6 border-t border-ink/10 pt-4 text-xs leading-relaxed text-ink/50">
            Only after the site is live and a source is connected. Until then this page stays
            empty on purpose.
          </p>
        </div>
      </aside>
    </div>
  );
}
