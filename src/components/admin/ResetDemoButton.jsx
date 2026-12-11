import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { resetDemo } from "@/lib/demo-fns";

// Admin-only, with the confirm step in the page itself: no browser alert, and no
// way to wipe the demo by one stray click.
export default function ResetDemoButton() {
  const [asking, setAsking] = useState(false);
  const [done, setDone] = useState(false);
  const queryClient = useQueryClient();
  const reset = useServerFn(resetDemo);

  const { mutate, isPending, error } = useMutation({
    mutationFn: () => reset(),
    onSuccess: () => {
      setAsking(false);
      setDone(true);
      queryClient.invalidateQueries();
    },
  });

  if (done) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-xs font-semibold text-foreground">
        <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
        Reset — M&amp;T is back to just signed up
      </span>
    );
  }

  if (asking) {
    return (
      <div className="rounded-[20px] border border-border bg-card p-4 text-left">
        <p className="text-sm font-semibold text-foreground">Reset M&amp;T to a blank, just-signed-up state?</p>
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
          Its pages, AI answers, calls and texts are deleted. Name, trade, address, phone and slug stay.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => mutate()}
            disabled={isPending}
            className="rounded-full bg-destructive px-4 py-2 text-xs font-bold text-destructive-foreground disabled:opacity-60"
          >
            {isPending ? "Resetting…" : "Yes, reset"}
          </button>
          <button
            type="button"
            onClick={() => setAsking(false)}
            disabled={isPending}
            className="rounded-full border border-border px-4 py-2 text-xs font-semibold text-foreground"
          >
            Cancel
          </button>
        </div>
        {error && <p className="mt-2 text-xs text-destructive">Couldn't reset — try again.</p>}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setAsking(true)}
      className="rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
    >
      Reset demo
    </button>
  );
}