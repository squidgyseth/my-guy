import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { CHAPTERS } from "@/lib/chapters";
import { MT } from "@/lib/mt";
import { cn } from "@/lib/utils";

export default function ChapterStage() {
  const [index, setIndex] = useState(0);
  const tabRefs = useRef([]);
  const chapter = CHAPTERS[index];

  const onKeyDown = (event) => {
    const last = CHAPTERS.length - 1;
    let next = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    if (next === null) return;
    event.preventDefault();
    setIndex(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section
      className="on-photo relative isolate min-h-[100svh] w-full overflow-hidden bg-ink"
      aria-label="M&T Plumbing & Heating, in three chapters"
    >
      {CHAPTERS.map((item, i) => (
        <div
          key={item.id}
          className={cn(
            "absolute inset-0 transition-opacity duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
            i === index ? "opacity-100" : "opacity-0"
          )}
          aria-hidden={i !== index}
        >
          <Image
            src={item.image}
            alt={item.alt}
            fittingType="fill"
            className={cn(
              "h-full w-full object-cover transition-transform duration-[1400ms] ease-out",
              i === index ? "scale-100" : "scale-[1.04]"
            )}
          />
        </div>
      ))}

      <div
        className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-ink/10"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/70 to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1680px] flex-col justify-between gap-12 px-4 pb-32 pt-24 sm:px-6 lg:px-10 lg:pb-28">
        <div className="flex items-start justify-between gap-6 text-xs text-paper/65">
          <p>Manhattan · Westchester · New Jersey</p>
          <p className="hidden sm:block">{MT.address}</p>
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <div
              key={chapter.id}
              id="chapter-panel"
              role="tabpanel"
              aria-labelledby={`chapter-tab-${chapter.id}`}
              className="animate-in fade-in slide-in-from-bottom-2 duration-700"
            >
              <h1 className="text-balance font-display text-[clamp(2.9rem,7.6vw,8rem)] leading-[0.92] tracking-[-0.03em] text-paper">
                {chapter.headline}
              </h1>
              <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-paper/80 sm:text-base">
                {chapter.caption}
              </p>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-paper/70">
                {chapter.details.map((detail) => (
                  <li key={detail} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-acid" aria-hidden="true" />
                    {detail}
                  </li>
                ))}
              </ul>
              <a
                href={chapter.source.url}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 text-[13px] text-paper/60 underline decoration-paper/30 underline-offset-4 transition-colors hover:text-acid"
              >
                Source: {chapter.source.label}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <div
              role="tablist"
              aria-orientation="vertical"
              aria-label="Chapters"
              onKeyDown={onKeyDown}
              className="border-t border-paper/20"
            >
              {CHAPTERS.map((item, i) => {
                const active = i === index;
                return (
                  <button
                    key={item.id}
                    ref={(node) => {
                      tabRefs.current[i] = node;
                    }}
                    id={`chapter-tab-${item.id}`}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    aria-controls="chapter-panel"
                    tabIndex={active ? 0 : -1}
                    onClick={() => setIndex(i)}
                    className="group flex min-h-[56px] w-full items-center gap-4 border-b border-paper/20 py-4 text-left"
                  >
                    <span
                      className={cn(
                        "font-mono text-[11px] tracking-[0.18em]",
                        active ? "text-acid" : "text-paper/45"
                      )}
                    >
                      {item.num}
                    </span>
                    <span
                      className={cn(
                        "font-display text-[26px] leading-none transition-colors sm:text-[30px]",
                        active ? "text-acid" : "text-paper/80 group-hover:text-paper"
                      )}
                    >
                      {item.name}
                    </span>
                    <span
                      className={cn(
                        "ml-auto h-px transition-all duration-500",
                        active ? "w-10 bg-acid" : "w-5 bg-paper/25 group-hover:bg-paper/50"
                      )}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
            <p aria-live="polite" className="sr-only">
              {chapter.name}: {chapter.headline}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
