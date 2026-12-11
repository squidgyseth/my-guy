export function VisibilityScore({ label, named, total, run }) {
  return (
    <div className="rounded-[1.25rem] border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
        {run && (
          <span className="text-[11px] font-medium text-muted-foreground">
            {new Date(run.created_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </span>
        )}
      </div>
      {run ? (
        <p className="mt-3 font-heading text-xl font-extrabold leading-snug text-foreground sm:text-2xl">
          Named in <span className="text-primary">{named}</span> of {total} AI answers
        </p>
      ) : (
        <p className="mt-3 font-heading text-xl font-extrabold leading-snug text-muted-foreground sm:text-2xl">
          Not run yet
        </p>
      )}
      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all duration-700"
          style={{ width: `${total ? (named / total) * 100 : 0}%` }}
        />
      </div>
    </div>
  );
}