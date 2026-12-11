import { Check } from "lucide-react";
import CardShell from "@/components/owner-board/CardShell";
import { cn } from "@/lib/utils";

export default function WebsiteCard({ domain, checks }) {
  const live = checks.filter((check) => check.ok).length;

  return (
    <CardShell tone="white" mascot="copywriter" plushSize="lg">
      <div className="flex items-center gap-2">
        <span className="eyebrow text-sidewalk">Website + technical SEO</span>
        <span className="eyebrow-sm truncate rounded-full border border-line px-2 py-1 text-sidewalk">
          {domain || "no site yet"}
        </span>
      </div>

      <div className="mt-5">
        <p className="headline text-[30px] text-ink">
          {checks.length === 0 ? "Nothing live yet" : live === checks.length ? "All live" : `${live} of ${checks.length} live`}
        </p>
        <p className="mt-1 text-[11.5px] font-medium text-sidewalk">
          {checks.length === 0
            ? "Your guy builds it from your words on the call"
            : `${live} page${live === 1 ? "" : "s"} live · updated live`}
        </p>
      </div>

      <ul className="mt-auto grid max-w-[70%] grid-cols-2 gap-x-3 gap-y-2 pt-6">
        {checks.slice(0, 6).map((check) => (
          <li key={check.label} className="flex min-w-0 items-center gap-2 rounded-[12px] bg-mist/40 px-2.5 py-2">
            <span
              className={cn(
                "grid h-4 w-4 shrink-0 place-items-center rounded-full",
                check.ok ? "bg-moss" : "bg-ink/15",
              )}
            >
              {check.ok && <Check className="h-2.5 w-2.5 text-white" strokeWidth={4} />}
            </span>
            <span className="truncate text-[11.5px] font-semibold text-ink">{check.label}</span>
          </li>
        ))}
      </ul>
    </CardShell>
  );
}