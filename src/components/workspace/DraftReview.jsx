import { ArrowUpRight, Check } from "lucide-react";

export default function DraftReview({ draft, busy, onPublish }) {
  if (!draft) {
    return (
      <section className="mt-10 border-t border-ink/15 pt-6" aria-labelledby="draft-heading">
        <h2 id="draft-heading" className="font-display text-2xl">
          In review
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-ink/60">
          No draft is waiting. Every answer on the list is published, and the public page is
          up to date.
        </p>
      </section>
    );
  }

  return (
    <section className="mt-10 border-t border-ink/15 pt-6" aria-labelledby="draft-heading">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="draft-heading" className="font-display text-2xl">
          In review
        </h2>
        <span className="rounded-full bg-acid px-2.5 py-1 text-[11px] font-medium text-ink">Draft</span>
      </div>

      <p className="mt-5 text-[13px] text-ink/50">Question from the intake</p>
      <p className="mt-1.5 text-balance font-display text-[clamp(1.6rem,2.6vw,2.2rem)] leading-[1.1]">
        {draft.question}
      </p>
      <p className="mt-4 max-w-2xl text-[15px] leading-[1.75] text-ink/80">{draft.answer}</p>

      {draft.source_url && (
        <a
          href={draft.source_url}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 text-[13px] text-ink/55 underline decoration-ink/25 underline-offset-4 transition-colors hover:text-ink"
        >
          Source: {draft.source_label}
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      )}

      <div className="mt-7 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={onPublish}
          disabled={busy}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-acid px-5 text-sm font-medium text-ink transition-transform duration-300 hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-60"
        >
          {busy ? "Approving…" : "Approve to public site"}
          <Check className="h-4 w-4" aria-hidden="true" />
        </button>
        <p className="max-w-[16rem] text-xs leading-relaxed text-ink/50">
          Writes to the prototype&apos;s answers list only. Nothing is sent, published or indexed
          anywhere else.
        </p>
      </div>
    </section>
  );
}
