import { Check } from "lucide-react";
import CardShell from "@/components/owner-board/CardShell";

export default function WebsiteCard({ domain, checks }) {
  return (
    <CardShell tone="white" mascot="copywriter" plushSize="lg">
      <div className="flex items-center gap-2">
        <span className="eyebrow text-sidewalk">Website + technical SEO</span>
        <span className="eyebrow-sm truncate rounded-full border border-line px-2 py-1 text-sidewalk">
          {domain}
        </span>
      </div>

      <div className="mt-5">
        <p className="headline text-[30px] text-ink">All live</p>
        <p className="mt-1 text-[11.5px] font-medium text-sidewalk">
          {checks.length} checks passed · last crawl 2h ago
        </p>
      </div>

      <ul className="mt-auto grid max-w-[70%] grid-cols-2 gap-x-3 gap-y-2 pt-6">
        {checks.map((check) => (
          <li key={check.label} className="flex min-w-0 items-center gap-2 rounded-[12px] bg-mist/40 px-2.5 py-2">
            <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-moss">
              <Check className="h-2.5 w-2.5 text-white" strokeWidth={4} />
            </span>
            <span className="truncate text-[11.5px] font-semibold text-ink">{check.label}</span>
          </li>
        ))}
      </ul>
    </CardShell>
  );
}