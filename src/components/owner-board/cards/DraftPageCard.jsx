// One draft page: its Critic score, "Publish it" (the same publish path the
// admin Pages tab uses, allowed by the business's status token) and a text to
// the guy to change it.
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import CardShell from "@/components/owner-board/CardShell";
import { publishBoardPage } from "@/lib/board-fns";

const FLAG_UNDER = 70;

export default function DraftPageCard({ page, businessId, statusToken, guyPhone }) {
  const [ask, setAsk] = useState(false);
  const queryClient = useQueryClient();
  const publish = useServerFn(publishBoardPage);

  const mutation = useMutation({
    mutationFn: () => publish({ data: { id: businessId, key: statusToken, page_id: page.id } }),
    onSuccess: (result) => {
      if (result?.ok === false) {
        toast.error(result.error || "Couldn't publish that page.");
        return;
      }
      toast.success("Live. Your guy put it out.");
      queryClient.invalidateQueries({ queryKey: ["board"] });
    },
    onError: () => toast.error("Couldn't publish that page."),
  });

  const score = typeof page.critic_score === "number" ? page.critic_score : null;
  const flagged = score !== null && score < FLAG_UNDER;
  const textToGuy = `sms:${guyPhone}?body=${encodeURIComponent(`Change the page '${page.title}': `)}`;

  const startPublish = () => {
    if (flagged) {
      setAsk(true);
      return;
    }
    mutation.mutate();
  };

  return (
    <CardShell tone="white">
      <p className="eyebrow text-ink/55">Draft page · Copywriter + Critic</p>
      <p className="headline mt-1 text-[22px] leading-tight text-ink">{page.title}</p>
      <p className="mt-1 text-[12px] text-ink/60">
        {score !== null ? `Critic ${score}/100` : "Not scored yet"} · waits for your OK
      </p>

      {flagged && (
        <p className="mt-2 text-[11.5px] text-ink/70">
          Your guy's Critic flagged this one ({score}/100).
        </p>
      )}

      {ask ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setAsk(false);
              mutation.mutate();
            }}
            disabled={mutation.isPending}
            className="inline-flex min-h-[40px] items-center rounded-full bg-brand px-4 text-[13px] font-semibold text-white disabled:opacity-60"
          >
            Publish anyway
          </button>
          <button
            type="button"
            onClick={() => setAsk(false)}
            className="inline-flex min-h-[40px] items-center rounded-full border border-line bg-card px-4 text-[13px] font-semibold text-ink"
          >
            Cancel
          </button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={startPublish}
            disabled={mutation.isPending}
            className="inline-flex min-h-[40px] items-center rounded-full bg-brand px-4 text-[13px] font-semibold text-white transition hover:bg-[#F03F13] disabled:opacity-60"
          >
            {mutation.isPending ? "Publishing…" : "Publish it"}
          </button>
          {guyPhone && (
            <a
              href={textToGuy}
              className="inline-flex min-h-[40px] items-center rounded-full border border-line bg-card px-4 text-[13px] font-semibold text-ink transition hover:border-ink/25"
            >
              Text my guy a change
            </a>
          )}
        </div>
      )}
    </CardShell>
  );
}