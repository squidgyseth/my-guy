import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Check, Send } from "lucide-react";
import { OWNER_CONFIRMS, PITCHES, PRESS_REVIEW, wordCount } from "@/lib/press";
import { sendPressPitch } from "@/lib/press-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/workspace/press")({
  head: () => ({ meta: [{ title: "Press — demo owner workspace" }] }),
  component: PressPage,
});

// The owner's approvals stay in this browser, like the rest of the demo workspace.
const KEY = "my-guy.mt-example.press-approvals";

function emptyApproval() {
  return { confirms: {}, final_copy: false, recipient: false, sender_name: "", reply_to: "" };
}

function useApprovals() {
  const [approvals, setApprovals] = useState({});
  useEffect(() => {
    try {
      setApprovals(JSON.parse(localStorage.getItem(KEY) || "{}"));
    } catch {
      // Storage disabled: approvals last for this visit only.
    }
  }, []);
  const update = (id, patch) => {
    setApprovals((current) => {
      const next = { ...current, [id]: { ...emptyApproval(), ...current[id], ...patch } };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // Storage disabled.
      }
      return next;
    });
  };
  return [approvals, update];
}

function missingFor(pitch, approval) {
  const items = [...OWNER_CONFIRMS, ...(pitch.owner_confirms_extra || [])];
  const open = items.filter((item) => !approval.confirms?.[item.id]).length;
  return (
    open +
    (approval.final_copy ? 0 : 1) +
    (approval.recipient ? 0 : 1) +
    (approval.sender_name.trim() ? 0 : 1) +
    (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(approval.reply_to) ? 0 : 1)
  );
}

function PressPage() {
  const [approvals, update] = useApprovals();
  const [openId, setOpenId] = useState(PITCHES[0]?.id);
  const [results, setResults] = useState({});
  const [busy, setBusy] = useState("");

  const approvedCount = PITCHES.filter(
    (pitch) => missingFor(pitch, { ...emptyApproval(), ...approvals[pitch.id] }) === 0
  ).length;

  async function send(pitch) {
    setBusy(pitch.id);
    try {
      const result = await sendPressPitch({
        data: { pitchId: pitch.id, approval: { ...emptyApproval(), ...approvals[pitch.id] } },
      });
      setResults((current) => ({ ...current, [pitch.id]: result }));
    } catch (error) {
      setResults((current) => ({
        ...current,
        [pitch.id]: { ok: false, sent: false, reason: String(error?.message || error) },
      }));
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-8">
        <p className="max-w-xl text-[15px] leading-[1.7] text-ink/70">
          The Press Agent found five local outlets that already cover neighborhood trades and
          wrote one pitch for each. The Critic passed them. Nothing goes to a journalist until
          the owner ticks what only he can confirm and approves the copy and the outlet.
        </p>

        <ol className="mt-10 border-b border-ink/15">
          {PITCHES.map((pitch, index) => {
            const approval = { ...emptyApproval(), ...approvals[pitch.id] };
            const missing = missingFor(pitch, approval);
            const open = openId === pitch.id;
            const result = results[pitch.id];
            const words = wordCount(pitch.body);
            const items = [...OWNER_CONFIRMS, ...(pitch.owner_confirms_extra || [])];

            return (
              <li key={pitch.id} className="border-t border-ink/15">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenId(open ? "" : pitch.id)}
                  className="flex w-full items-start gap-4 py-5 text-left"
                >
                  <span className="mt-1 w-6 shrink-0 text-xs tabular-nums text-ink/45">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[24px] leading-tight">{pitch.outlet}</span>
                    <span className="mt-1 block text-[14px] leading-relaxed text-ink/65">{pitch.subject}</span>
                  </span>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium",
                      result?.sent
                        ? "bg-ink text-bone"
                        : missing === 0
                          ? "bg-acid text-ink"
                          : "border border-ink/20 text-ink/60"
                    )}
                  >
                    {result?.sent ? "Sent" : missing === 0 ? "Owner approved" : "Waiting on owner"}
                  </span>
                </button>

                {open && (
                  <div className="grid gap-8 pb-8 pl-10 md:grid-cols-2">
                    <div>
                      <p className="text-[13px] text-ink/50">Angle</p>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-ink/80">{pitch.angle}</p>
                      <a
                        href={pitch.coverage}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-1.5 text-[13px] text-ink/55 underline decoration-ink/25 underline-offset-4 hover:text-ink"
                      >
                        The piece the pitch refers to
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>

                      <p className="mt-5 text-[13px] text-ink/50">Contact route</p>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-ink/80">
                        {pitch.contact.email || "Web form"}
                        {pitch.contact.note ? ` · ${pitch.contact.note}` : ""}
                      </p>
                      <a
                        href={pitch.contact.checked_on}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-1.5 text-[13px] text-ink/55 underline decoration-ink/25 underline-offset-4 hover:text-ink"
                      >
                        Checked on the outlet&apos;s site
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>

                      <p className="mt-5 text-[13px] text-ink/50">Pitch · {words} words</p>
                      <div className="mt-1.5 border border-ink/15 bg-paper p-4">
                        <p className="text-[13px] font-medium text-ink">Subject: {pitch.subject}</p>
                        <p className="mt-3 whitespace-pre-line text-[14px] leading-[1.7] text-ink/80">
                          {pitch.body}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="font-display text-2xl">Owner approves</p>
                      <ul className="mt-3 space-y-3">
                        {items.map((item) => (
                          <Tick
                            key={item.id}
                            on={!!approval.confirms[item.id]}
                            label={item.label}
                            onToggle={() =>
                              update(pitch.id, {
                                confirms: { ...approval.confirms, [item.id]: !approval.confirms[item.id] },
                              })
                            }
                          />
                        ))}
                        <Tick
                          on={approval.final_copy}
                          label="I approve this final copy"
                          onToggle={() => update(pitch.id, { final_copy: !approval.final_copy })}
                        />
                        <Tick
                          on={approval.recipient}
                          label={`I approve sending it to ${pitch.outlet}`}
                          onToggle={() => update(pitch.id, { recipient: !approval.recipient })}
                        />
                      </ul>

                      <label className="mt-5 block text-[13px] text-ink/55">
                        Sent by
                        <input
                          value={approval.sender_name}
                          onChange={(event) => update(pitch.id, { sender_name: event.target.value })}
                          placeholder="Owner's name and title"
                          className="mt-1 block min-h-[44px] w-full rounded-sm border border-ink/20 bg-bone px-3 text-[14px] text-ink"
                        />
                      </label>
                      <label className="mt-3 block text-[13px] text-ink/55">
                        Replies go to
                        <input
                          type="email"
                          value={approval.reply_to}
                          onChange={(event) => update(pitch.id, { reply_to: event.target.value })}
                          placeholder="name@company.com"
                          className="mt-1 block min-h-[44px] w-full rounded-sm border border-ink/20 bg-bone px-3 text-[14px] text-ink"
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => send(pitch)}
                        disabled={missing > 0 || busy === pitch.id}
                        className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-acid px-5 text-sm font-medium text-ink transition-transform duration-300 hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-50"
                      >
                        {busy === pitch.id
                          ? "Checking…"
                          : pitch.contact.email
                            ? `Send to ${pitch.outlet}`
                            : "Prepare the form text"}
                        <Send className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <p className="mt-2 text-xs leading-relaxed text-ink/50">
                        {missing > 0
                          ? `${missing} ${missing === 1 ? "item" : "items"} left before this can go.`
                          : "Sending is switched off in this demo: the server returns the exact email and holds it."}
                      </p>

                      {result && (
                        <div
                          role="status"
                          className="mt-4 border-l-2 border-acid pl-3 text-sm leading-relaxed text-ink/75"
                        >
                          <p>{result.sent ? `Sent to ${pitch.outlet}.` : result.reason}</p>
                          {result.missing?.length > 0 && (
                            <ul className="mt-1 list-disc pl-4 text-xs">
                              {result.missing.map((item) => (
                                <li key={item}>{item}</li>
                              ))}
                            </ul>
                          )}
                          {result.email && !result.sent && (
                            <p className="mt-1 text-xs text-ink/55">
                              {result.email.to ? `To: ${result.email.to}` : `Form: ${result.email.form}`} ·
                              Reply-to: {result.email.reply_to}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <aside className="lg:col-span-4">
        <div className="border border-ink/15 bg-paper p-5">
          <p className="font-display text-2xl">Critic</p>
          <p className="mt-2 font-display text-[clamp(2.4rem,4vw,3.2rem)] leading-none">
            {Math.round(PRESS_REVIEW.critic.percent)}
            <span className="text-lg text-ink/45">/100</span>
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-ink/65">
            {PRESS_REVIEW.critic.points} of {PRESS_REVIEW.critic.max} points, pass mark{" "}
            {PRESS_REVIEW.critic.pass_mark}. No invented facts, no hard fails.
          </p>
          <p className="mt-4 border-t border-ink/10 pt-4 text-xs leading-relaxed text-ink/55">
            {PRESS_REVIEW.scope}
          </p>
          <p className="mt-4 border-t border-ink/10 pt-4 text-[14px] text-ink/80">
            <Check className="mr-1.5 inline h-4 w-4" aria-hidden="true" />
            {approvedCount} of {PITCHES.length} approved by the owner
          </p>
          <p className="mt-2 text-xs leading-relaxed text-ink/50">
            Story angle: {PRESS_REVIEW.story_angle}
          </p>
        </div>
      </aside>
    </div>
  );
}

function Tick({ on, label, onToggle }) {
  return (
    <li>
      <button type="button" aria-pressed={on} onClick={onToggle} className="flex w-full items-start gap-3 text-left">
        <span
          className={cn(
            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border transition-colors",
            on ? "border-ink bg-acid text-ink" : "border-ink/30 text-transparent"
          )}
          aria-hidden="true"
        >
          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
        </span>
        <span className="text-[14px] leading-relaxed text-ink/80">{label}</span>
      </button>
    </li>
  );
}
