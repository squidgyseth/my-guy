import { useEffect, useState } from "react";

// The score counts up whenever a new run lands, so the after-check reads as a
// change rather than a number that was always there.
function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!Number.isFinite(target) || target <= 0) {
      setValue(0);
      return undefined;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

export function VisibilityScore({ label, named, total, run }) {
  const shown = useCountUp(run ? named : 0);

  return (
    <div className="rounded-[1.25rem] border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
        {run && (
          <span className="text-[11px] font-medium text-muted-foreground">
            {new Date(run.created_date).toLocaleDateString("en-GB", {
              month: "short",
              day: "numeric",
              timeZone: "Europe/London",
            })}
          </span>
        )}
      </div>
      {run ? (
        <p className="mt-3 font-heading text-xl font-extrabold leading-snug text-foreground sm:text-2xl">
          Named in <span className="tabular-nums text-primary">{shown}</span> of {total} AI answers
        </p>
      ) : (
        <p className="mt-3 font-heading text-xl font-extrabold leading-snug text-muted-foreground sm:text-2xl">
          Not run yet
        </p>
      )}
      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all duration-1000 ease-out"
          style={{ width: `${total ? (shown / total) * 100 : 0}%` }}
        />
      </div>
    </div>
  );
}