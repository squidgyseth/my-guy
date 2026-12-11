import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { Panel } from "@/components/admin/Panel";
import { publishPages } from "@/lib/content-fns";

export function PagesTab({ pages }) {
  const queryClient = useQueryClient();
  const publish = useServerFn(publishPages);
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const businessId = pages?.[0]?.business_id;

  async function onPublish(page) {
    if (!businessId) return;
    setBusy(page.id);
    setNote("");
    try {
      const result = await publish({ data: { id: businessId, page_id: page.id } });
      if (result.indexnow === "skipped") setNote(`Live. Not sent to search engines — ${result.reason}.`);
      else if (result.indexnow === "sent") setNote("Live and sent to search engines.");
      else setNote("Live, but the search engine ping failed.");
      // Publishing also writes the "Done" text, so the whole business refreshes.
      await queryClient.invalidateQueries({ queryKey: ["business", businessId] });
    } catch (error) {
      setNote(error?.message || "Could not publish that page.");
    } finally {
      setBusy("");
    }
  }

  if (!pages?.length) {
    return (
      <Panel title="Pages">
        <p className="text-sm text-muted-foreground">
          No pages yet. They're written as soon as the interview is finished, one per question we want them named in.
        </p>
      </Panel>
    );
  }

  return (
    <div className="space-y-4">
      {note && <p className="text-sm font-medium text-muted-foreground">{note}</p>}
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
                disabled={page.status === "published" || busy === page.id}
                onClick={() => onPublish(page)}
                className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50"
              >
                {page.status === "published" ? "Live" : busy === page.id ? "Publishing…" : "Publish"}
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
      <p className="text-xs text-muted-foreground">
        Pages stay out of search engines and carry a demo banner until the owner approves publishing.
      </p>
    </div>
  );
}