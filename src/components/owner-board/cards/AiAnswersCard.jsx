import CardShell from "@/components/owner-board/CardShell";
import { cn } from "@/lib/utils";

export default function AiAnswersCard({ answers }) {
  return (
    <CardShell tone="white" mascot="copywriter" plushSize="lg">
      <div className="flex items-center gap-2">
        <span className="eyebrow text-sidewalk">AI answer pages</span>
        <span className="eyebrow-sm inline-flex items-center gap-1.5 rounded-full border border-line px-2 py-1 text-sidewalk">
          <span className={cn("h-1.5 w-1.5 rounded-full", answers.length ? "bg-mint" : "bg-sun")} />{" "}
          {answers.length ? "live" : "working"}
        </span>
      </div>

      <div className="mt-2.5 max-w-[74%] space-y-1.5">
        {answers.length === 0 && (
          <p className="text-[11.5px] font-medium leading-snug text-sidewalk">
            Your guy is on it. The answers land with the first check.
          </p>
        )}
        {answers.map((answer) => (
          <div key={answer.question} className="rounded-[14px] border border-line px-2.5 py-1.5">
            <div className="flex items-center gap-1.5">
              <span className={cn("h-1.5 w-1.5 rounded-full", answer.named ? "bg-mint" : "bg-line")} />
              <span className="eyebrow-sm text-[9.5px] text-sidewalk">{answer.engine}</span>
            </div>
            <p className="mt-0.5 truncate text-[11.5px] font-semibold text-ink">“{answer.question}”</p>
          </div>
        ))}
      </div>
    </CardShell>
  );
}