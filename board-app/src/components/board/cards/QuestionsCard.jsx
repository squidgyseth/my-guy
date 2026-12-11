import CardShell from "@/components/board/CardShell";
import { cn } from "@/lib/utils";

export default function QuestionsCard({ questions }) {
  return (
    <CardShell
      tone="strategist"
      mascot="strategist"
      plushSize="md"
      eyebrow={`${questions.length} watched`}
      title="Tracked questions"
    >
      <div className="space-y-2">
        {questions.map((question) => (
          <div key={question.q} className="flex min-w-0 items-center gap-2">
            <span
              className={cn("h-1.5 w-1.5 shrink-0 rounded-full", question.named ? "bg-ink" : "bg-ink/25")}
            />
            <span className="truncate text-[11.5px] font-semibold text-ink">{question.q}</span>
            <span
              className={cn(
                "eyebrow-sm ml-auto shrink-0 rounded-full px-2 py-0.5",
                question.named ? "bg-ink text-white" : "bg-card/60 text-ink/50",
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