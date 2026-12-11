import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Panel } from "@/components/admin/Panel";
import { VisibilityScore } from "@/components/admin/VisibilityScore";
import { VisibilityTable } from "@/components/admin/VisibilityTable";
import { runAfterCheck, runBaseline } from "@/lib/pipeline-fns";

const AFTER_SOON = "The after-check runs once your pages are live.";

export function VisibilityTab({ business, checks, pages = [] }) {
  const queryClient = useQueryClient();
  const baseline = useServerFn(runBaseline);
  const after = useServerFn(runAfterCheck);
  const [state, setState] = useState({ running: "", error: "" });

  const questions = business.target_questions || [];
  const baselineChecks = checks.filter((c) => c.phase === "baseline");
  const afterChecks = checks.filter((c) => c.phase === "after");
  const total = questions.length || 5;
  const anyLive = pages.some((page) => page.status === "published");

  const rows = questions.map((question) => ({
    question,
    baseline: baselineChecks.find((c) => c.prompt === question),
    after: afterChecks.find((c) => c.prompt === question),
  }));

  const baselineNamed = rows.filter((r) => r.baseline?.mentioned).length;
  const afterNamed = rows.filter((r) => r.after?.mentioned).length;

  const run = async (phase) => {
    setState({ running: phase, error: "" });
    try {
      if (phase === "after") await after({ data: { id: business.id } });
      else await baseline({ data: { id: business.id } });
      await queryClient.invalidateQueries({ queryKey: ["business", business.id] });
      setState({ running: "", error: "" });
    } catch (error) {
      setState({
        running: "",
        error:
          phase === "after"
            ? "Couldn't run the after-check — the scan needs to have set the questions first."
            : "Couldn't run the baseline — run the scan first if you haven't.",
      });
    }
  };

  const running = state.running;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <VisibilityScore label="Baseline" named={baselineNamed} total={total} run={baselineChecks[0]} />
        <VisibilityScore label="After" named={afterNamed} total={total} run={afterChecks[0]} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => run("baseline")}
          disabled={Boolean(running)}
          className="guy-btn bg-foreground px-5 py-2.5 text-sm text-background disabled:opacity-60"
        >
          {running === "baseline" ? "Asking AI…" : "Run baseline"}
        </button>
        <button
          type="button"
          onClick={() => run("after")}
          disabled={Boolean(running) || !anyLive}
          title={anyLive ? "" : AFTER_SOON}
          className="guy-btn bg-primary px-5 py-2.5 text-sm text-primary-foreground disabled:opacity-50"
        >
          {running === "after" ? "Asking AI…" : "Run after-check"}
        </button>
        <span className="text-xs text-muted-foreground">
          {state.error ||
            (running
              ? "Asking all 5 questions — about 20 seconds."
              : anyLive
                ? "The after-check asks the same questions again now the pages are live."
                : AFTER_SOON)}
        </span>
      </div>

      <Panel title="Question by question" subtitle="Are they named when locals ask AI?">
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No target questions yet — the scan sets these.</p>
        ) : (
          <VisibilityTable rows={rows} />
        )}
      </Panel>
    </div>
  );
}