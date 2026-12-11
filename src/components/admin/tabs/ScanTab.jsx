import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { Panel, Pre } from "@/components/admin/Panel";
import { runScan } from "@/lib/pipeline-fns";

export function ScanTab({ business }) {
  const queryClient = useQueryClient();
  const scan = useServerFn(runScan);
  const [state, setState] = useState({ running: false, error: "" });

  const gaps = business.gaps || [];
  const facts = business.facts || [];
  const questions = business.target_questions || [];

  const run = async () => {
    setState({ running: true, error: "" });
    try {
      await scan({ data: { id: business.id } });
      await queryClient.invalidateQueries({ queryKey: ["business", business.id] });
      setState({ running: false, error: "" });
    } catch (error) {
      setState({ running: false, error: "The scan didn't finish. Give it another go in a moment." });
    }
  };

  return (
    <div className="space-y-5">
      <Panel
        title="Online presence scan"
        subtitle="Searches the web for this business and writes the 5 questions to win."
        action={
          <button
            type="button"
            onClick={run}
            disabled={state.running}
            className="guy-btn shrink-0 bg-foreground px-5 py-2.5 text-sm text-background disabled:opacity-60"
          >
            {state.running ? "Scanning…" : "Run scan"}
          </button>
        }
      >
        <p className="text-sm text-muted-foreground">
          {state.error || "Takes about 30 seconds. Running it again replaces the scan results."}
        </p>
      </Panel>

      <Panel title="What the phone agent reads out">
        <p className="text-sm leading-relaxed text-foreground">
          {business.scan_summary || <span className="text-muted-foreground">Not scanned yet.</span>}
        </p>
      </Panel>

      <div className="grid gap-5 sm:grid-cols-2">
        <Panel title="Gaps" subtitle="What's missing online.">
          {gaps.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing logged.</p>
          ) : (
            <ul className="space-y-2">
              {gaps.map((gap, i) => (
                <li key={i} className="flex gap-2 text-sm text-foreground">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                  {gap}
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Questions to win" subtitle="What locals ask AI.">
          {questions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No questions yet.</p>
          ) : (
            <ol className="space-y-2">
              {questions.map((q, i) => (
                <li key={i} className="flex gap-2 text-sm text-foreground">
                  <span className="font-mono text-xs text-muted-foreground">{i + 1}.</span>
                  {q}
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </div>

      <Panel title="Facts with sources" subtitle="Every fact on their pages needs one of these.">
        {facts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No sourced facts yet.</p>
        ) : (
          <ul className="divide-y divide-border/70">
            {facts.map((f, i) => (
              <li key={i} className="flex flex-wrap items-start justify-between gap-2 py-2.5 text-sm">
                <span className="text-foreground">{f.fact}</span>
                {f.source_url && (
                  <a
                    href={f.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    Source
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Presence" subtitle="What the scan found online.">
        <Pre value={business.presence} />
      </Panel>
    </div>
  );
}