import { Link } from "@tanstack/react-router";
import { PublicShell } from "@/components/public/PublicShell";

export function LegalShell({ title, updated, children }) {
  return (
    <PublicShell>
      <Link to="/" className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground">
        ← Back to My Guy
      </Link>
      <h1 className="display mt-4 text-[2.1rem] sm:text-5xl">
        {title}
        <span className="dot">.</span>
      </h1>
      <p className="eyebrow mt-2">Last updated {updated}</p>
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