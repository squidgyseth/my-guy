import { ExternalLink } from "lucide-react";
import { Panel } from "@/components/admin/Panel";

const COMING_SOON = "Publishing switches on once pages are written.";

export function PagesTab({ pages }) {
  if (!pages?.length) {
    return (
      <Panel title="Pages">
        <p className="text-sm text-muted-foreground">
          No pages yet. They're written after the call, one per question we want them named in.
        </p>
      </Panel>
    );
  }

  return (
    <div className="space-y-4">
      {pages.map((page) => (
        <Panel key={page.id}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {page.status === "published" ? "Live" : "Draft"}
              </p>
              <h2 className="mt-1 font-heading text-base font-bold text-foreground">{page.title || page.question}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{page.question}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {page.public_url && (
                <a
                  href={page.public_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
                >
                  View
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
              <button
                type="button"
                disabled
                title={COMING_SOON}
                className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground opacity-50"
              >
                Publish
              </button>
            </div>
          </div>

          {page.answer_snippet && (
            <p className="mt-4 rounded-xl bg-muted/60 p-4 text-sm leading-relaxed text-foreground">
              {page.answer_snippet}
            </p>
          )}

          {page.public_url && (
            <iframe
              title={page.title || page.question}
              src={page.public_url}
              className="mt-4 h-72 w-full rounded-xl border border-border bg-white"
            />
          )}
        </Panel>
      ))}
      <p className="text-xs text-muted-foreground">{COMING_SOON}</p>
    </div>
  );
}