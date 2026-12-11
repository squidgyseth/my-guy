import { ArrowUpRight } from "lucide-react";
import { useAsk } from "@/components/mt/AskProvider";
import { usePublishedAnswers } from "@/hooks/usePublishedAnswers";
import { MT } from "@/lib/mt";

export default function AnswersLedger() {
  const { answers, loading } = usePublishedAnswers();
  const { openAsk } = useAsk();

  return (
    <section className="border-t border-ink/15 bg-bone" aria-labelledby="answers-heading">
      <div className="mx-auto max-w-[1680px] px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2
              id="answers-heading"
              className="font-display text-[clamp(2.4rem,4.4vw,4.4rem)] leading-[0.96] tracking-[-0.02em]"
            >
              From the office.
            </h2>
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink/70">
              Questions answered once, then kept here. Each one carries the page it came from,
              so a customer can read the source rather than take our word for it.
            </p>
            <button
              type="button"
              onClick={openAsk}
              className="mt-7 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-acid transition-transform duration-300 hover:-translate-y-0.5"
            >
              Ask a question
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <p className="mt-3 text-xs text-ink/50">
              Answers added from the owner workspace appear in this list.
            </p>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            {loading ? (
              <div className="border-t border-ink/15 py-8 text-sm text-ink/50">Loading answers…</div>
            ) : answers.length === 0 ? (
              <div className="border-t border-ink/15 py-8 text-sm text-ink/60">
                No answers have been published yet. The demo workspace holds the first draft.
              </div>
            ) : (
              <ol className="border-b border-ink/15">
                {answers.map((item) => (
                  <li key={item.id} className="border-t border-ink/15 py-7">
                    <h3 className="text-balance font-display text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.15]">
                      {item.question}
                    </h3>
                    <p className="mt-3 max-w-2xl text-[15px] leading-[1.7] text-ink/75">
                      {item.answer}
                    </p>
                    {item.source_url && (
                      <a
                        href={item.source_url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-ink/55 underline decoration-ink/25 underline-offset-4 transition-colors hover:text-ink"
                      >
                        {item.source_label || MT.sources.home.label}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
