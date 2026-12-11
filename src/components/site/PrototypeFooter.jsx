import { Link } from "@tanstack/react-router";
import { MY_GUY } from "@/lib/mt";

export default function PrototypeFooter() {
  return (
    <footer className="border-t border-ink/15 bg-bone">
      <div className="mx-auto flex max-w-[1680px] flex-col gap-4 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
        <p className="max-w-2xl text-xs leading-relaxed text-ink/55">
          Prototype for {MY_GUY.name} ({MY_GUY.domain}) and its M&amp;T microsite concept,{" "}
          {MY_GUY.microsite}. Business details come from mtplumbing.com. No DNS changes, no live
          contact submissions.
        </p>
        <nav aria-label="Prototype sections" className="flex shrink-0 gap-5 text-xs text-ink/70">
          <Link to="/mt" className="underline decoration-ink/25 underline-offset-4 hover:text-ink">
            M&amp;T page
          </Link>
          <Link to="/" className="underline decoration-ink/25 underline-offset-4 hover:text-ink">
            My Guy
          </Link>
          <Link to="/workspace" className="underline decoration-ink/25 underline-offset-4 hover:text-ink">
            Demo workspace
          </Link>
        </nav>
      </div>
    </footer>
  );
}
