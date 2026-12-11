import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { Panel } from "@/components/admin/Panel";
import { publishPages, regeneratePages } from "@/lib/content-fns";

export function PagesTab({ pages, businessId }) {
  const queryClient = useQueryClient();
  const publish = useServerFn(publishPages);
  const rewrite = useServerFn(regeneratePages);
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const [rewriting, setRewriting] = useState(false);

  // The rewrite runs after the response, so poll the business until the new
  // drafts (and their Critic scores) land.
  useEffect(() => {
    if (!rewriting || !businessId) return undefined;
    const poll = setInterval(() => queryClient.invalidateQueries({ queryKey: ["business", businessId] }), 5000);
    const stop = setTimeout(() => setRewriting(false), 300000);
    return () => {
      clearInterval(poll);
      clearTimeout(stop);
    };
  }, [rewriting, businessId, queryClient]);

  async function onRewrite() {
    if (!businessId) return;
    setNote("");
    try {
      await rewrite({ data: { id: businessId } });
      setRewriting(true);
      setNote("Rewriting all three pages through the Critic. This takes a few minutes.");
    } catch (error) {
      setNote(error?.message || "Could not start the rewrite.");
    }
  }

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

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">
        Every page is written by the Copywriter and scored by the Critic. Under 70, it stays a draft.
      </p>
      <button
        type="button"
        onClick={onRewrite}
        disabled={rewriting}
        className="rounded-full border border-border px-4 py-1.5 text-xs font-semibold text-foreground disabled:opacity-50"
      >
        {rewriting ? "Rewriting…" : "Rewrite pages"}
      </button>
    </div>
  );

  if (!pages?.length) {
    return (
      <Panel title="Pages">
        {header}
        <p className="mt-3 text-sm text-muted-foreground">
          No pages yet. They're written as soon as the interview is finished, one per question we want them named in.
        </p>
        {note && <p className="mt-3 text-sm font-medium text-muted-foreground">{note}</p>}
      </Panel>
    );
  }

  return (
    <div className="space-y-4">
      {header}
      {note && <p className="text-sm font-medium text-muted-foreground">{note}</p>}
      {pages.map((page) => {
        const report = page.critic_report || null;
        const passed = report?.pass === true;
        return (
          <Panel key={page.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {page.status === "published" ? "Live" : "Draft"}
                </p>
                <h2 className="mt-1 font-heading text-base font-bold text-foreground">{page.title || page.question}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{page.question}</p>
              </div>
              <div className="flex shrink-0 items-start gap-2">
                {typeof page.critic_score === "number" && (
                  <div className="text-right">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Critic</p>
                    <p
                      className={`mt-1 rounded-full px-3 py-1 text-xs font-bold text-white ${
                        passed ? "bg-emerald-600" : "bg-destructive"
                      }`}
                    >
                      {passed ? `${page.critic_score}/100, passed` : `rejected, ${page.critic_score}`}
                    </p>
                  </div>
                )}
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

            {report && !passed && (
              <div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-destructive">
                  The Critic rejected this — it stays a draft
                </p>
                {report.summary && <p className="mt-2 text-sm text-foreground">{report.summary}</p>}
                {report.fixes?.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-foreground">
                    {report.fixes.slice(0, 3).map((fix, i) => (
                      <li key={`${fix}-${i}`}>{fix}</li>
                    ))}
                  </ul>
                )}
                {report.history?.length > 1 && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Rounds: {report.history.map((round) => round.score).join(" → ")}
                  </p>
                )}
              </div>
            )}

            {page.public_url && (
              <iframe
                title={page.title || page.question}
                src={page.public_url}
                className="mt-4 h-72 w-full rounded-xl border border-border bg-white"
              />
            )}
          </Panel>
        );
      })}
      <p className="text-xs text-muted-foreground">
        Pages stay out of search engines and carry a demo banner until the owner approves publishing.
      </p>
    </div>
  );
}