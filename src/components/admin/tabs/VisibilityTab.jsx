import { Panel } from "@/components/admin/Panel";
import { VisibilityScore } from "@/components/admin/VisibilityScore";
import { VisibilityTable } from "@/components/admin/VisibilityTable";

const COMING_SOON = "AI checks run once the scan stage is wired up.";

export function VisibilityTab({ business, checks }) {
  const questions = business.target_questions || [];
  const baselineChecks = checks.filter((c) => c.phase === "baseline");
  const afterChecks = checks.filter((c) => c.phase === "after");
  const total = questions.length || 5;

  const rows = questions.map((question) => ({
    question,
    baseline: baselineChecks.find((c) => c.prompt === question),
    after: afterChecks.find((c) => c.prompt === question),
  }));

  const baselineNamed = rows.filter((r) => r.baseline?.mentioned).length;
  const afterNamed = rows.filter((r) => r.after?.mentioned).length;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <VisibilityScore label="Baseline" named={baselineNamed} total={total} run={baselineChecks[0]} />
        <VisibilityScore label="After" named={afterNamed} total={total} run={afterChecks[0]} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled
          title={COMING_SOON}
          className="guy-btn bg-foreground px-5 py-2.5 text-sm text-background opacity-50"
        >
          Run baseline
        </button>
        <button
          type="button"
          disabled
          title={COMING_SOON}
          className="guy-btn bg-primary px-5 py-2.5 text-sm text-primary-foreground opacity-50"
        >
          Run after-check
        </button>
        <span className="text-xs text-muted-foreground">{COMING_SOON}</span>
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