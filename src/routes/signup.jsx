import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicShell } from "@/components/public/PublicShell";
import { SignupForm } from "@/components/signup/SignupForm";

export const Route = createFileRoute("/signup")({
  // The form is fully interactive; render it client-side like the rest of the app.
  ssr: false,
  head: () => ({
    meta: [
      { title: "My Guy — get found on ChatGPT" },
      {
        name: "description",
        content:
          "Your guy calls you, learns your business in 5 minutes, and gets you recommended when locals ask AI who to call.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <PublicShell>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">No apps. No logins.</p>
      <h1 className="mt-3 font-heading text-[2rem] font-extrabold leading-[1.1] text-foreground sm:text-[2.75rem]">
        Every tradesperson's got a guy. Now you've got one for getting found on ChatGPT.
      </h1>
      <p className="mt-4 text-base leading-relaxed text-muted-foreground">
        No apps. No logins. Your guy calls you, learns your business in 5 minutes, and gets you recommended.
      </p>

      <div className="mt-8">
        <SignupForm />
      </div>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        <Link to="/privacy" className="font-semibold text-foreground/70 hover:text-foreground">
          Privacy Policy
        </Link>
        <span className="mx-2" aria-hidden="true">
          ·
        </span>
        <Link to="/terms" className="font-semibold text-foreground/70 hover:text-foreground">
          Terms
        </Link>
      </p>
    </PublicShell>
  );
}
