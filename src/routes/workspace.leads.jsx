import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/workspace/leads")({
  head: () => ({ meta: [{ title: "Leads — demo owner workspace" }] }),
  component: LeadsPage,
});

const NOT_CONNECTED = ["Calls to 212-673-6700", "Texts to the office line", "Questions asked on the page"];

const LEAD_FIELDS = [
  "Name and a number to call back",
  "What is wrong, in the customer's words",
  "The page they were reading, and the answer they read",
  "The time, so after-hours calls stand apart from office hours",
];

function LeadsPage() {
  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <h2 className="text-balance font-display text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[0.96] tracking-[-0.02em]">
          No leads yet.
        </h2>
        <p className="mt-5 max-w-xl text-[15px] leading-[1.75] text-ink/70">
          This prototype has no form, no call tracking and no text line attached, so there is
          nothing here to count. That is an honest empty state, not a zero that means something.
        </p>
        <p className="mt-4 max-w-xl text-[15px] leading-[1.75] text-ink/70">
          When the microsite is live, a call, a text or a question asked on the page would arrive
          here with the page it came from and the time it landed.
        </p>

        <div className="mt-10 border-b border-ink/15">
          {NOT_CONNECTED.map((label) => (
            <div
              key={label}
              className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/15 py-4"
            >
              <span className="text-[15px] text-ink/80">{label}</span>
              <span className="font-mono text-[11px] text-ink/40">not connected</span>
            </div>
          ))}
        </div>

        <p className="mt-6 max-w-xl text-xs leading-relaxed text-ink/50">
          No contact details are collected or stored anywhere in this prototype.
        </p>
      </div>

      <aside className="lg:col-span-4 lg:col-start-9">
        <div className="border-t border-ink/15 pt-5">
          <p className="font-display text-2xl">What a lead would carry</p>
          <ul className="mt-4 space-y-3 text-[14px] leading-relaxed text-ink/70">
            {LEAD_FIELDS.map((field) => (
              <li key={field} className="flex items-baseline gap-3">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-ink/35" aria-hidden="true" />
                {field}
              </li>
            ))}
          </ul>
          <p className="mt-6 border-t border-ink/10 pt-4 text-xs leading-relaxed text-ink/50">
            Nothing is built to capture this yet. The fields describe the shape, not a live inbox.
          </p>
        </div>
      </aside>
    </div>
  );
}
