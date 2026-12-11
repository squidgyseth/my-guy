import CardShell from "@/components/board/CardShell";
import { cn } from "@/lib/utils";

export default function AiAnswersCard({ answers }) {
  return (
    <CardShell
      tone="copywriter"
      mascot="copywriter"
      plushSize="lg"
      eyebrow="Answer pages"
      title="Pages that answer real questions"
      action={
        <span className="eyebrow-sm rounded-full bg-ink px-2.5 py-1 text-white">live</span>
      }
    >
      <div className="divide-y divide-ink/10">
        {answers.map((answer) => (
          <div key={answer.question} className="flex min-w-0 items-center gap-2.5 py-2">
            <span
              className={cn("h-1.5 w-1.5 shrink-0 rounded-full", answer.named ? "bg-ink" : "bg-ink/25")}
            />
            <span className="eyebrow-sm w-16 shrink-0 text-ink/40">{answer.engine}</span>
            <span className="truncate text-[12px] font-semibold text-ink">“{answer.question}”</span>
          </div>
        ))}
      </div>
    </CardShell>
  );
}