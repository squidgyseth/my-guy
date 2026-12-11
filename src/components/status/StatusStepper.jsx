import { Check } from "lucide-react";
import { PIPELINE_STEPS, stepStates } from "@/lib/pipeline";

const DOT = {
  done: "bg-primary text-primary-foreground",
  active: "bg-foreground text-background",
  todo: "bg-muted text-muted-foreground",
};

export function StatusStepper({ status }) {
  const states = stepStates(status);

  return (
    <ol className="space-y-2.5">
      {PIPELINE_STEPS.map((step, index) => {
        const state = states[index];
        return (
          <li
            key={step.key}
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${
              state === "todo" ? "border-border/60 bg-card/50" : "border-border bg-card"
            }`}
          >
            <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${DOT[state]}`}>
              {state === "done" ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : state === "active" ? (
                <span className="h-2 w-2 animate-pulse rounded-full bg-current" aria-hidden="true" />
              ) : (
                index + 1
              )}
            </span>
            <span
              className={`text-sm font-semibold ${state === "todo" ? "text-muted-foreground" : "text-foreground"}`}
            >
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}