export function Panel({ title, subtitle, children, action, className = "" }) {
  return (
    <section className={`rounded-[1.25rem] border border-border bg-card p-5 sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-heading text-base font-bold text-foreground">{title}</h2>}
            {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({ label, children }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
      <div className="mt-1 text-sm font-medium text-foreground">{children || <span className="text-muted-foreground">—</span>}</div>
    </div>
  );
}

export function ChipList({ items, empty }) {
  if (!items || items.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <span key={`${item}-${i}`} className="rounded-full bg-muted px-3 py-1.5 text-sm font-medium text-foreground">
          {item}
        </span>
      ))}
    </div>
  );
}

export function Pre({ value }) {
  const text = typeof value === "string" ? value : JSON.stringify(value ?? {}, null, 2);
  return (
    <pre className="max-h-80 overflow-auto rounded-xl bg-foreground/[0.04] p-4 text-xs leading-relaxed text-foreground">
      {text || "—"}
    </pre>
  );
}