import { Link } from "@tanstack/react-router";
import { PublicShell } from "@/components/public/PublicShell";

export function LegalShell({ title, updated, children }) {
  return (
    <PublicShell>
      <Link to="/" className="text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground">
        ← Back to My Guy
      </Link>
      <h1 className="mt-4 font-heading text-[2rem] font-extrabold leading-tight text-foreground">{title}</h1>
      <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        Last updated {updated}
      </p>
      <div className="mt-6 space-y-6 text-sm leading-relaxed">{children}</div>
    </PublicShell>
  );
}

export function LegalSection({ title, children }) {
  return (
    <section>
      <h2 className="font-heading text-base font-bold text-foreground">{title}</h2>
      <div className="mt-1.5 space-y-2 text-muted-foreground">{children}</div>
    </section>
  );
}