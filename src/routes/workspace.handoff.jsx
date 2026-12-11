import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { MY_GUY } from "@/lib/mt";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/workspace/handoff")({
  head: () => ({ meta: [{ title: "Handoff — demo owner workspace" }] }),
  component: HandoffPage,
});

const ITEMS = [
  {
    id: "account",
    title: "Base44 account",
    body: "The workspace and the answers list move to an account in the owner's name. Demo records would be cleared before anything moves.",
  },
  {
    id: "design",
    title: "Design rules",
    body: "Type, colour and photography direction hand over as a short set of rules, so the page can be extended without My Guy.",
  },
  {
    id: "domain",
    title: "Domain",
    body: `${MY_GUY.microsite} could later point at a domain the owner controls. That step is deliberate, and nothing is moved in this prototype.`,
  },
];

function HandoffPage() {
  const [selected, setSelected] = useState(["account"]);

  const toggle = (id) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const chosen = ITEMS.filter((item) => selected.includes(item.id));

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <h2 className="text-balance font-display text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[0.96] tracking-[-0.02em]">
          Everything can be handed over.
        </h2>
        <p className="mt-5 max-w-xl text-[15px] leading-[1.75] text-ink/70">
          My Guy is a means to a page, not a landlord of it. Choose what the owner would want to
          hold directly. Nothing here is transferred, and nothing leaves this browser.
        </p>

        <ul className="mt-10 border-b border-ink/15">
          {ITEMS.map((item) => {
            const on = selected.includes(item.id);
            return (
              <li key={item.id} className="border-t border-ink/15 py-5">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(item.id)}
                  className="flex w-full items-start gap-4 text-left"
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border transition-colors",
                      on ? "border-ink bg-acid text-ink" : "border-ink/30 bg-transparent text-transparent"
                    )}
                    aria-hidden="true"
                  >
                    <Check className="h-4 w-4" strokeWidth={2.5} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-[24px] leading-tight">{item.title}</span>
                    <span className="mt-1.5 block max-w-xl text-[14px] leading-relaxed text-ink/70">
                      {item.body}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <p className="mt-6 text-xs leading-relaxed text-ink/50">
          Selection is a prototype control. No request is created and no one is notified.
        </p>
      </div>

      <aside className="lg:col-span-4 lg:col-start-9">
        <div className="border border-ink/15 bg-paper p-5">
          <p className="font-display text-2xl">Handoff summary</p>
          <p className="mt-2 text-[11px] leading-relaxed text-ink/50">
            Prototype only. Nothing is transferred.
          </p>
          <ul className="mt-4 space-y-2 border-t border-ink/10 pt-4 text-[14px] text-ink/80">
            {chosen.map((item) => (
              <li key={item.id} className="flex items-baseline gap-2">
                <span className="h-1 w-1 rounded-full bg-acid" aria-hidden="true" />
                {item.title}
              </li>
            ))}
            {chosen.length === 0 && (
              <li className="text-[13px] text-ink/50">Nothing selected yet.</li>
            )}
          </ul>
          <p className="mt-5 border-t border-ink/10 pt-4 text-xs leading-relaxed text-ink/55">
            {chosen.length} of {ITEMS.length} selected. The owner can take one piece, or all three.
          </p>
        </div>
      </aside>
    </div>
  );
}
