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
      <p className="eyebrow">AI marketing for local trades</p>
      <h1 className="display mt-4 text-[2.35rem] sm:text-[3.6rem]">
        Every tradesperson's got a guy<span className="dot">.</span> Now you've got one for getting found on
        ChatGPT<span className="dot">.</span>
      </h1>
      <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-muted-foreground sm:text-lg">
        No apps. No logins. Your guy calls you, learns your business in 5 minutes, and gets you recommended.
      </p>

      <div className="mt-9">
        <SignupForm />
      </div>

      <p className="mt-7 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        <Link to="/privacy" className="font-medium text-foreground/70 hover:text-foreground">
          Privacy policy
        </Link>
        <span className="mx-2" aria-hidden="true">
          ·
        </span>
        <Link to="/terms" className="font-medium text-foreground/70 hover:text-foreground">
          Terms
        </Link>
      </p>
    </PublicShell>
  );
}