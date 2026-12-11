import { Check } from "lucide-react";
import CardShell from "@/components/board/CardShell";

export default function WebsiteCard({ domain, checks }) {
  return (
    <CardShell
      tone="copywriter"
      mascot="copywriter"
      plushSize="lg"
      eyebrow="Website + technical SEO"
      title="All checks pass"
      note={`${checks.length} checks · last crawl 2h ago`}
    >
      <span className="eyebrow-sm w-fit max-w-full truncate rounded-full bg-card/70 px-2.5 py-1.5 text-ink/60">
        {domain}
      </span>

      <ul className="mt-auto grid grid-cols-1 gap-x-3 gap-y-2 pt-4 sm:grid-cols-2">
        {checks.map((check) => (
          <li key={check.label} className="flex min-w-0 items-center gap-2">
            <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-ink">
              <Check className="h-2.5 w-2.5 text-white" strokeWidth={4} />
            </span>
            <span className="truncate text-[11.5px] font-semibold text-ink">{check.label}</span>
          </li>
        ))}
      </ul>
    </CardShell>
  );
}