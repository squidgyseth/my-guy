import { Phone } from "lucide-react";
import { Panel, Pre } from "@/components/admin/Panel";

const COMING_SOON = "The phone call switches on in the next build stage.";

export function CallTab({ interviews }) {
  const latest = interviews?.[0];

  return (
    <div className="space-y-5">
      <Panel
        title="Call them now"
        subtitle="Our guy rings the owner and learns the business in five minutes."
        action={
          <button
            type="button"
            disabled
            title={COMING_SOON}
            className="guy-btn bg-primary px-5 py-2.5 text-sm text-primary-foreground opacity-50"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call them now
          </button>
        }
      >
        <p className="text-sm text-muted-foreground">{COMING_SOON}</p>
      </Panel>

      {latest ? (
        <div className="space-y-5">
          <Panel title="Call summary">
            <p className="text-sm leading-relaxed text-foreground">{latest.summary || "No summary yet."}</p>
          </Panel>
          <Panel title="Transcript">
            <div className="max-h-80 overflow-auto whitespace-pre-wrap rounded-xl bg-foreground/[0.04] p-4 text-xs leading-relaxed text-foreground">
              {latest.transcript || "No transcript saved."}
            </div>
          </Panel>
          <Panel title="Extracted JSON">
            <Pre value={latest.extracted} />
          </Panel>
        </div>
      ) : (
        <Panel title="No call yet">
          <p className="text-sm text-muted-foreground">
            Once the call finishes, the transcript, summary and extracted details land here.
          </p>
        </Panel>
      )}

      <Panel title="Paste transcript manually" subtitle="Fallback if the call recording or webhook fails.">
        <textarea
          rows={6}
          placeholder="Paste the call transcript here…"
          className="w-full rounded-xl border border-input bg-background p-4 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" disabled title={COMING_SOON} className="guy-btn bg-foreground px-5 py-2.5 text-sm text-background opacity-50">
            Extract &amp; write pages
          </button>
          <span className="text-xs text-muted-foreground">{COMING_SOON}</span>
        </div>
      </Panel>
    </div>
  );
}