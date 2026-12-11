import CardShell from "@/components/owner-board/CardShell";
import { cn } from "@/lib/utils";

export default function QuestionsCard({ questions }) {
  return (
    <CardShell tone="white" mascot="strategist" plushSize="sm">
      <div className="flex items-baseline justify-between gap-2">
        <span className="eyebrow text-sidewalk">Tracked questions</span>
        <span className="eyebrow-sm text-sidewalk">{questions.length} watched</span>
      </div>

      <div className="mt-3 max-w-[72%] space-y-1.5">
        {questions.length === 0 && (
          <p className="text-[11.5px] font-medium leading-snug text-sidewalk">
            Your guy is on it. The scan sets the questions your customers ask.
          </p>
        )}
        {questions.map((question) => (
          <div key={question.q} className="flex min-w-0 items-center gap-2">
            <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", question.named ? "bg-mint" : "bg-line")} />
            <span className="truncate text-[11px] font-medium text-ink">{question.q}</span>
            <span
              className={cn(
                "eyebrow-sm ml-auto shrink-0 rounded-full px-2 py-0.5 text-[9px]",
                question.named ? "bg-mint/30 text-ink" : "bg-ink/[0.05] text-sidewalk",
              )}
            >
              {question.named ? question.pos || "named" : "missing"}
            </span>
          </div>
        ))}
      </div>
    </CardShell>
  );
}