import { Link } from "@tanstack/react-router";

export default function PublicAnswersPreview({ answers }) {
  return (
    <div className="lg:sticky lg:top-24">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-2xl">Public preview</h2>
        <span className="text-[11px] text-ink/45">M&amp;T · From the office</span>
      </div>

      <div className="mt-4 border border-ink/15 bg-paper p-5">
        <p className="font-display text-[26px] leading-none">From the office.</p>
        <p className="mt-2 text-[11px] leading-relaxed text-ink/50">
          Prototype preview. Published answers appear here and on the M&amp;T page.
        </p>
        <ul className="mt-4 border-b border-ink/10">
          {answers.map((item) => (
            <li key={item.id} className="border-t border-ink/10 py-3">
              <p className="font-display text-[17px] leading-snug">{item.question}</p>
              <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-ink/55">{item.answer}</p>
              <p className="mt-1 text-[10px] text-ink/40">{item.source_label}</p>
            </li>
          ))}
          {answers.length === 0 && (
            <li className="border-t border-ink/10 py-4 text-[12px] text-ink/50">
              No published answers yet.
            </li>
          )}
        </ul>
      </div>

      <Link
        to="/mt"
        className="mt-3 inline-block text-xs text-ink/60 underline decoration-ink/25 underline-offset-4 transition-colors hover:text-ink"
      >
        Open the public page
      </Link>
    </div>
  );
}
