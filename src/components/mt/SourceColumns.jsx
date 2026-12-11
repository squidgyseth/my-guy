import { ArrowUpRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { IMG } from "@/lib/chapters";
import { MT } from "@/lib/mt";

const PULLOUTS = [
  {
    text: "All of our Plumbers are Certified and Trained in More Than Just the Basics.",
    source: MT.sources.about,
    context: "About",
  },
  {
    text: "We provide service 24 hours a day, 7 days a week, and are always available to our clients.",
    source: MT.sources.services,
    context: "Services, emergency maintenance",
  },
  {
    text: "Our Team of Estimators, Dispatchers, Field Superintendents, and Purchasing Agents Coordinate the Activities to Maximize the Efficiency of those out in the Field.",
    source: MT.sources.about,
    context: "About",
  },
];

export default function SourceColumns() {
  return (
    <section className="mx-auto max-w-[1680px] px-4 py-20 sm:px-6 sm:py-24 lg:px-10 lg:py-32">
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <h2 className="text-balance font-display text-[clamp(2.4rem,4.8vw,4.8rem)] leading-[0.98] tracking-[-0.02em]">
            A licensed plumbing company on 13th Street since 1946.
          </h2>

          <div className="mt-8 max-w-2xl space-y-5 text-[17px] leading-[1.7] text-ink/80">
            <p>
              For over eighty years, M&amp;T has served clients throughout the New York
              Metropolitan area, including Westchester County and New Jersey. The company
              works from million-square-foot commercial buildings to single-family apartments
              and homes.
            </p>
            <p>
              Mark D. Teich, the owner, has upheld the commitment to honesty and integrity that
              his father established before him. David Teich, the company&apos;s vice president,
              continues the family legacy. Behind the field crew sits a team of estimators,
              dispatchers, field superintendents and purchasing agents.
            </p>
          </div>

          <figure className="mt-12 max-w-2xl border-t border-ink/15 pt-8">
            <blockquote className="font-display text-[clamp(1.55rem,2.6vw,2.15rem)] leading-[1.24] text-ink/90">
              &ldquo;We service everything from million square foot commercial buildings to
              single family apartments and homes.&rdquo;
            </blockquote>
            <figcaption className="mt-4">
              <a
                href={MT.sources.home.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[13px] text-ink/60 underline decoration-ink/25 underline-offset-4 transition-colors hover:text-ink"
              >
                mtplumbing.com, Servicing the NYC Tri-State Area
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </figcaption>
          </figure>
        </div>

        <div className="lg:col-span-4 lg:col-start-9">
          <div className="aspect-[3/4] w-full overflow-hidden bg-ink/5">
            <Image
              src={IMG.detail}
              alt="Aged copper supply pipes and brass fittings against a rough stone wall"
              fittingType="fill"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="mt-10 space-y-9">
            {PULLOUTS.map((item) => (
              <figure key={item.text} className="border-l border-acid pl-5">
                <blockquote className="font-display text-[19px] leading-[1.35] text-ink/85">
                  &ldquo;{item.text}&rdquo;
                </blockquote>
                <figcaption className="mt-3 text-[12px] leading-relaxed text-ink/55">
                  {item.context} ·{" "}
                  <a
                    href={item.source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-ink/25 underline-offset-4 transition-colors hover:text-ink"
                  >
                    {item.source.label}
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
