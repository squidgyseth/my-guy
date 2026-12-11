import { ArrowUpRight } from "lucide-react";
import { MT } from "@/lib/mt";

const ROWS = [
  {
    num: "01",
    title: "Commercial",
    body: "Commercial plumbing solutions for business, with tailored solutions for commercial establishments, violation removal and remediation, and fire suppression systems.",
    source: MT.sources.services,
  },
  {
    num: "02",
    title: "Residential",
    body: "Re-pipe complete buildings, install heating systems, and install or renovate residential kitchens and bathrooms. Renovations listed include hospitals, houses of worship, retail stores, schools and hotels.",
    source: MT.sources.services,
  },
  {
    num: "03",
    title: "Emergency maintenance",
    body: "Support staff and resources ready to respond to service requests and emergency calls, 24 hours a day, 7 days a week, with an emergency response team and preventive maintenance programs.",
    source: MT.sources.services,
  },
];

export default function ServiceLedger() {
  return (
    <section className="border-t border-ink/15 bg-paper/70">
      <div className="mx-auto max-w-[1680px] px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <h2 className="font-display text-[clamp(2.6rem,5.4vw,5.4rem)] leading-[0.94] tracking-[-0.02em] lg:col-span-7">
            The work.
          </h2>
          <p className="max-w-md text-[15px] leading-relaxed text-ink/70 lg:col-span-4 lg:col-start-9">
            Three ways the office describes what it does. Every line below is drawn from
            M&amp;T&apos;s own services page, linked at the end of each row.
          </p>
        </div>

        <div className="mt-12 border-b border-ink/15">
          {ROWS.map((row) => (
            <div
              key={row.title}
              className="grid gap-4 border-t border-ink/15 py-8 lg:grid-cols-12 lg:gap-8 lg:py-10"
            >
              <div className="flex items-baseline gap-4 lg:col-span-4">
                <span className="font-mono text-[11px] tracking-[0.18em] text-ink/40">{row.num}</span>
                <h3 className="font-display text-[30px] leading-none sm:text-[34px]">{row.title}</h3>
              </div>
              <p className="text-[16px] leading-[1.65] text-ink/75 lg:col-span-5">{row.body}</p>
              <a
                href={row.source.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-start gap-1.5 text-[13px] text-ink/55 underline decoration-ink/25 underline-offset-4 transition-colors hover:text-ink lg:col-span-3 lg:justify-end"
              >
                {row.source.label}
                <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
