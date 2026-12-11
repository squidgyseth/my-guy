import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Check,
  CircleDot,
  FileText,
  GitPullRequest,
  Globe,
  Mail,
  Send,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { OWNER_CONFIRMS, PITCHES, PRESS_REVIEW, wordCount } from "@/lib/press";
import { sendPressPitch } from "@/lib/press-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/workspace/press")({
  head: () => ({ meta: [{ title: "Press — demo owner workspace" }] }),
  component: PressPage,
});

// Each pitch reads like a pull request: the Press Agent opens it, the Critic and the
// route check run as checks, the owner is the required reviewer, and "merge" is "send".
// The owner's approvals stay in this browser, like the rest of the demo workspace.
const KEY = "my-guy.mt-example.press-approvals";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

function reviewItems(pitch) {
  return [...OWNER_CONFIRMS, ...(pitch.owner_confirms_extra || [])];
}

function missingFor(pitch, approval) {
  const open = reviewItems(pitch).filter((item) => !approval.confirms?.[item.id]).length;
  return (
    open +
    (approval.final_copy ? 0 : 1) +
    (approval.recipient ? 0 : 1) +
    (approval.sender_name.trim() ? 0 : 1) +
    (EMAIL_RE.test(approval.reply_to) ? 0 : 1)
  );
}

function host(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function shortOutlet(outlet) {
  return outlet.split(" | ")[0];
}

const SCORE = Math.round(PRESS_REVIEW.critic.percent);

function PressPage() {
  const [approvals, update] = useApprovals();
  const [openId, setOpenId] = useState(PITCHES[0]?.id);
  const [results, setResults] = useState({});
  const [busy, setBusy] = useState("");
  const [filter, setFilter] = useState("all");

  const rows = PITCHES.map((pitch, index) => {
    const approval = { ...emptyApproval(), ...approvals[pitch.id] };
    const missing = missingFor(pitch, approval);
    const result = results[pitch.id];
    const state = result?.sent ? "sent" : missing === 0 ? "approved" : "open";
    return { pitch, index, approval, missing, result, state };
  });
  const counts = {
    all: rows.length,
    open: rows.filter((row) => row.state === "open").length,
    approved: rows.filter((row) => row.state === "approved").length,
    sent: rows.filter((row) => row.state === "sent").length,
  };
  const shown = rows.filter((row) => filter === "all" || row.state === filter);

  async function send(pitch, approval) {
    setBusy(pitch.id);
    try {
      const result = await sendPressPitch({ data: { pitchId: pitch.id, approval } });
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
    <div>
      <Hero counts={counts} />

      <div className="mt-10 overflow-hidden rounded-md border border-ink/15 bg-paper">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/15 bg-bone/70 px-4 py-3">
          <div className="flex flex-wrap items-center gap-1 text-[13px]">
            {[
              ["all", "All"],
              ["open", "Waiting on owner"],
              ["approved", "Approved"],
              ["sent", "Sent"],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={filter === id}
                onClick={() => setFilter(id)}
                className={cn(
                  "inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 transition-colors",
                  filter === id ? "bg-ink text-bone" : "text-ink/60 hover:bg-ink/5 hover:text-ink"
                )}
              >
                {label}
                <span
                  className={cn(
                    "rounded-full px-1.5 font-mono text-[11px]",
                    filter === id ? "bg-bone/20" : "bg-ink/10 text-ink/55"
                  )}
                >
                  {counts[id]}
                </span>
              </button>
            ))}
          </div>
          <p className="font-mono text-[11px] text-ink/45">room mt-plumbing · thread b1440334</p>
        </div>

        <ul>
          {shown.map((row) => (
            <PitchRow
              key={row.pitch.id}
              row={row}
              open={openId === row.pitch.id}
              onToggle={() => setOpenId(openId === row.pitch.id ? "" : row.pitch.id)}
              update={update}
              busy={busy === row.pitch.id}
              onSend={() => send(row.pitch, row.approval)}
            />
          ))}
          {shown.length === 0 && (
            <li className="px-5 py-12 text-center text-sm text-ink/50">Nothing here yet.</li>
          )}
        </ul>
      </div>

      <p className="mt-5 max-w-2xl text-xs leading-relaxed text-ink/50">
        Sending is switched off in this demo. A pitch only goes out after the owner has ticked
        every item and approved the copy and the outlet, and the server holds it unless sending
        is switched on for the owner&apos;s own account.
      </p>
    </div>
  );
}

function Hero({ counts }) {
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
      <div className="lg:col-span-7">
        <p className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-paper px-3 py-1 font-mono text-[11px] text-ink/60">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-acid opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-acid" />
          </span>
          Press Agent · 5 pitches open for review
        </p>
        <h2 className="mt-5 text-balance font-display text-[clamp(2.4rem,5vw,4.2rem)] leading-[0.95] tracking-[-0.02em]">
          Five local outlets.
          <br />
          <span className="text-ink/45">One family story.</span>
        </h2>
        <p className="mt-5 max-w-xl text-[15px] leading-[1.7] text-ink/70">
          The Press Agent found outlets that already cover neighborhood trades and opened one
          pitch for each. The Critic and the contact check have run. The last check is the
          owner: nothing reaches a journalist until he approves it.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-px overflow-hidden rounded-md border border-ink/15 bg-ink/15 lg:col-span-5">
        <Stat label="Critic" value={SCORE} unit="/100" note={`pass ≥ ${PRESS_REVIEW.critic.pass_mark}`} />
        <Stat label="Routes checked" value={PITCHES.length} unit={`/${PITCHES.length}`} note="on each outlet's site" />
        <Stat label="Sent" value={counts.sent} unit={`/${PITCHES.length}`} note={`${counts.approved} approved`} />
      </div>
    </div>
  );
}

function Stat({ label, value, unit, note }) {
  return (
    <div className="bg-paper p-4">
      <p className="text-[11px] uppercase tracking-[0.08em] text-ink/50">{label}</p>
      <p className="mt-2 font-display text-[2.6rem] leading-none">
        {value}
        <span className="text-base text-ink/40">{unit}</span>
      </p>
      <p className="mt-1.5 font-mono text-[11px] text-ink/45">{note}</p>
    </div>
  );
}

function StateIcon({ state }) {
  if (state === "sent") return <Send className="h-4 w-4 text-ink" aria-hidden="true" />;
  if (state === "approved") return <Check className="h-4 w-4 text-ink" strokeWidth={3} aria-hidden="true" />;
  return <GitPullRequest className="h-4 w-4 text-ink/70" aria-hidden="true" />;
}

function PitchRow({ row, open, onToggle, update, busy, onSend }) {
  const { pitch, index, approval, missing, result, state } = row;
  const isEmail = !!pitch.contact.email;

  return (
    <li className="border-b border-ink/10 last:border-b-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className={cn(
          "flex w-full items-start gap-3 px-4 py-4 text-left transition-colors hover:bg-bone/60",
          open && "bg-bone/60"
        )}
      >
        <span
          className={cn(
            "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
            state === "open" ? "border border-ink/20" : "bg-acid"
          )}
        >
          <StateIcon state={state} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-[15px] font-medium text-ink">{pitch.subject}</span>
            <span className="text-[13px] text-ink/50">→ {shortOutlet(pitch.outlet)}</span>
          </span>
          <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-ink/50">
            <span>#{index + 1}</span>
            <span>opened by Press Agent</span>
            <span className="inline-flex items-center gap-1">
              <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" /> Critic {SCORE}
            </span>
            <span className="inline-flex items-center gap-1">
              {isEmail ? <Mail className="h-3 w-3" aria-hidden="true" /> : <Globe className="h-3 w-3" aria-hidden="true" />}
              {isEmail ? "email" : "web form"}
            </span>
          </span>
        </span>
        <span
          className={cn(
            "hidden shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium sm:inline-flex",
            state === "sent"
              ? "bg-ink text-bone"
              : state === "approved"
                ? "bg-acid text-ink"
                : "border border-ink/20 text-ink/60"
          )}
        >
          {state === "sent" ? "Sent" : state === "approved" ? "Approved" : `Review · ${missing} left`}
        </span>
      </button>

      {open && (
        <div className="grid gap-8 border-t border-ink/10 bg-bone/40 px-4 py-6 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Timeline pitch={pitch} index={index} />
            <FileView pitch={pitch} />
            <Checks pitch={pitch} missing={missing} />
            <OwnerReview pitch={pitch} approval={approval} update={update} />
            <MergeBox
              pitch={pitch}
              missing={missing}
              busy={busy}
              result={result}
              onSend={onSend}
            />
          </div>
          <Sidebar pitch={pitch} state={state} missing={missing} />
        </div>
      )}
    </li>
  );
}

function Avatar({ src, alt }) {
  return (
    <img
      src={src}
      alt={alt}
      className="h-9 w-9 shrink-0 rounded-full border border-ink/15 bg-paper object-cover"
      loading="lazy"
    />
  );
}

function Timeline({ pitch }) {
  return (
    <div className="flex gap-3">
      <Avatar src="/crew/press.jpg" alt="Press Agent" />
      <div className="min-w-0 flex-1 overflow-hidden rounded-md border border-ink/15 bg-paper">
        <p className="border-b border-ink/10 bg-bone/60 px-4 py-2 text-[13px] text-ink/60">
          <span className="font-medium text-ink">Press Agent</span> opened this pitch for{" "}
          <span className="font-medium text-ink">{pitch.outlet}</span>
        </p>
        <div className="px-4 py-3">
          <p className="text-[14px] leading-relaxed text-ink/80">{pitch.angle}</p>
          <a
            href={pitch.coverage}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 font-mono text-[12px] text-ink/55 underline decoration-ink/25 underline-offset-4 hover:text-ink"
          >
            {host(pitch.coverage)} · the piece it refers to
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}

function FileView({ pitch }) {
  const lines = [`Subject: ${pitch.subject}`, "", ...pitch.body.split("\n")];
  return (
    <div className="ml-12 mt-4 overflow-hidden rounded-md border border-ink/15 bg-paper">
      <div className="flex items-center justify-between gap-3 border-b border-ink/10 bg-bone/60 px-4 py-2">
        <span className="inline-flex items-center gap-2 font-mono text-[12px] text-ink/70">
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          pitch/{pitch.id}.txt
        </span>
        <span className="font-mono text-[11px] text-ink/45">
          {wordCount(pitch.body)} words · limit 120
        </span>
      </div>
      <div className="overflow-x-auto py-2 font-mono text-[12.5px] leading-[1.75]">
        {lines.map((line, i) => {
          const slot = /\[OWNER TO CONFIRM[^\]]*\]/.test(line);
          return (
            <div key={i} className={cn("flex", i < 1 && "font-medium text-ink")}>
              <span className="w-10 shrink-0 select-none pr-3 text-right text-ink/30">{i + 1}</span>
              <span
                className={cn(
                  "min-w-0 whitespace-pre-wrap pr-4",
                  slot ? "bg-acid/40 text-ink" : "text-ink/80"
                )}
              >
                {line || " "}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Checks({ pitch, missing }) {
  const items = [
    {
      ok: true,
      icon: <img src="/crew/critic.jpg" alt="" className="h-5 w-5 rounded-full object-cover" />,
      title: "Critic",
      detail: `${PRESS_REVIEW.critic.points}/${PRESS_REVIEW.critic.max} points · ${SCORE}/100 · no invented facts`,
    },
    {
      ok: true,
      icon: <ShieldCheck className="h-4 w-4 text-ink/70" aria-hidden="true" />,
      title: "Contact route",
      detail: `checked on ${host(pitch.contact.checked_on)}`,
      href: pitch.contact.checked_on,
    },
    {
      ok: missing === 0,
      icon: <UserRound className="h-4 w-4 text-ink/70" aria-hidden="true" />,
      title: "Owner review",
      detail: missing === 0 ? "approved" : `required · ${missing} left`,
    },
  ];
  return (
    <div className="ml-12 mt-4 overflow-hidden rounded-md border border-ink/15 bg-paper">
      <p className="border-b border-ink/10 bg-bone/60 px-4 py-2 text-[13px] font-medium text-ink">
        {missing === 0 ? "All checks have passed" : "Some checks haven't passed yet"}
        <span className="ml-2 font-normal text-ink/50">
          {items.filter((item) => item.ok).length} of {items.length}
        </span>
      </p>
      <ul>
        {items.map((item) => (
          <li key={item.title} className="flex items-center gap-3 border-b border-ink/10 px-4 py-2.5 last:border-b-0">
            {item.ok ? (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-acid">
                <Check className="h-3 w-3 text-ink" strokeWidth={3} aria-hidden="true" />
              </span>
            ) : (
              <CircleDot className="h-5 w-5 animate-pulse text-ink/50" aria-hidden="true" />
            )}
            {item.icon}
            <span className="text-[13px] font-medium text-ink">{item.title}</span>
            <span className="min-w-0 truncate font-mono text-[11px] text-ink/50">{item.detail}</span>
            {item.href && (
              <a
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="ml-auto inline-flex items-center gap-1 text-[12px] text-ink/55 hover:text-ink"
              >
                Details
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function OwnerReview({ pitch, approval, update }) {
  const items = reviewItems(pitch);
  const done =
    items.filter((item) => approval.confirms[item.id]).length +
    (approval.final_copy ? 1 : 0) +
    (approval.recipient ? 1 : 0);
  const total = items.length + 2;

  return (
    <div className="mt-6 flex gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/15 bg-paper">
        <UserRound className="h-4 w-4 text-ink/60" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 overflow-hidden rounded-md border border-ink/15 bg-paper">
        <div className="flex items-center justify-between gap-3 border-b border-ink/10 bg-bone/60 px-4 py-2">
          <p className="text-[13px] text-ink/60">
            <span className="font-medium text-ink">Owner</span> · review requested
          </p>
          <span className="flex items-center gap-2 font-mono text-[11px] text-ink/50">
            <span className="h-1.5 w-20 overflow-hidden rounded-full bg-ink/10">
              <span
                className="block h-full rounded-full bg-acid transition-all duration-500"
                style={{ width: `${(done / total) * 100}%` }}
              />
            </span>
            {done}/{total}
          </span>
        </div>
        <ul className="space-y-2.5 px-4 py-3">
          {items.map((item) => (
            <Tick
              key={item.id}
              on={!!approval.confirms[item.id]}
              label={item.label}
              onToggle={() =>
                update(pitch.id, { confirms: { ...approval.confirms, [item.id]: !approval.confirms[item.id] } })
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
            label={`I approve sending it to ${shortOutlet(pitch.outlet)}`}
            onToggle={() => update(pitch.id, { recipient: !approval.recipient })}
          />
        </ul>
        <div className="grid gap-3 border-t border-ink/10 px-4 py-3 sm:grid-cols-2">
          <Field
            label="Sent by"
            value={approval.sender_name}
            placeholder="Owner's name and title"
            onChange={(value) => update(pitch.id, { sender_name: value })}
          />
          <Field
            label="Replies go to"
            type="email"
            value={approval.reply_to}
            placeholder="name@company.com"
            onChange={(value) => update(pitch.id, { reply_to: value })}
          />
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <label className="block text-[12px] text-ink/55">
      {label}
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-1 block min-h-[40px] w-full rounded-md border border-ink/20 bg-bone px-3 font-mono text-[13px] text-ink outline-none transition-shadow focus:shadow-[0_0_0_3px_rgba(26,26,27,0.12)]"
      />
    </label>
  );
}

function MergeBox({ pitch, missing, busy, result, onSend }) {
  const ready = missing === 0;
  const isEmail = !!pitch.contact.email;
  return (
    <div className="ml-12 mt-6">
      <div
        className={cn(
          "overflow-hidden rounded-md border-2 bg-paper transition-colors",
          result?.sent ? "border-ink" : ready ? "border-acid" : "border-ink/15"
        )}
      >
        <div className="flex items-start gap-3 px-4 py-4">
          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
              ready ? "bg-acid" : "bg-ink/10"
            )}
          >
            {ready ? (
              <Check className="h-4 w-4 text-ink" strokeWidth={3} aria-hidden="true" />
            ) : (
              <UserRound className="h-4 w-4 text-ink/60" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <p className="text-[14px] font-medium text-ink">
              {ready ? "Approved by the owner" : "Owner review required"}
            </p>
            <p className="mt-0.5 text-[13px] leading-relaxed text-ink/60">
              {ready
                ? isEmail
                  ? `Ready to send to ${pitch.contact.email}.`
                  : "This outlet takes a web form: the owner pastes the approved text himself."
                : `${missing} ${missing === 1 ? "item" : "items"} left before this pitch can go.`}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-ink/10 bg-bone/60 px-4 py-3">
          <button
            type="button"
            onClick={onSend}
            disabled={!ready || busy}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-bone transition-transform duration-300 hover:-translate-y-0.5 disabled:translate-y-0 disabled:bg-ink/25"
          >
            {busy ? "Checking…" : isEmail ? "Send pitch" : "Prepare form text"}
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="font-mono text-[11px] text-ink/45">
            {isEmail ? `to ${pitch.contact.email}` : `via ${host(pitch.contact.form)}`}
          </span>
        </div>
      </div>

      {result && (
        <div role="status" className="mt-3 rounded-md border border-ink/15 bg-paper px-4 py-3 text-sm leading-relaxed">
          <p className="flex items-center gap-2 font-medium text-ink">
            <span className={cn("h-2 w-2 rounded-full", result.sent ? "bg-ink" : result.ok ? "bg-acid" : "bg-red-500")} />
            {result.sent ? `Sent to ${shortOutlet(pitch.outlet)}` : result.mode === "held" ? "Held: nothing went" : result.mode === "form" ? "Form text ready" : "Not sent"}
          </p>
          <p className="mt-1 text-[13px] text-ink/65">{result.sent ? "The provider accepted the email." : result.reason}</p>
          {result.missing?.length > 0 && (
            <ul className="mt-1 list-disc pl-4 text-xs text-ink/60">
              {result.missing.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
          {result.email && !result.sent && (
            <p className="mt-2 font-mono text-[11px] text-ink/50">
              {result.email.to ? `to: ${result.email.to}` : `form: ${host(result.email.form)}`} · reply-to:{" "}
              {result.email.reply_to}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function Sidebar({ pitch, state, missing }) {
  const isEmail = !!pitch.contact.email;
  return (
    <aside className="space-y-5 text-[13px] lg:col-span-4">
      <SideBlock title="Reviewers">
        <p className="flex items-center gap-2 text-ink/80">
          <img src="/crew/critic.jpg" alt="" className="h-5 w-5 rounded-full object-cover" />
          Critic
          <Check className="ml-auto h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
        </p>
        <p className="mt-2 flex items-center gap-2 text-ink/80">
          <span className="flex h-5 w-5 items-center justify-center rounded-full border border-ink/20">
            <UserRound className="h-3 w-3" aria-hidden="true" />
          </span>
          Owner
          {missing === 0 ? (
            <Check className="ml-auto h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
          ) : (
            <span className="ml-auto h-2 w-2 rounded-full bg-acid" aria-label="review requested" />
          )}
        </p>
      </SideBlock>
      <SideBlock title="Labels">
        <div className="flex flex-wrap gap-1.5">
          <Label>press</Label>
          <Label>{isEmail ? "email" : "web form"}</Label>
          <Label>{state === "sent" ? "sent" : state === "approved" ? "approved" : "needs owner"}</Label>
          {pitch.owner_confirms_extra?.length > 0 && <Label>check fit</Label>}
        </div>
      </SideBlock>
      <SideBlock title="Contact route">
        <p className="break-all font-mono text-[12px] text-ink/80">
          {pitch.contact.email || host(pitch.contact.form)}
        </p>
        <p className="mt-1 text-[12px] leading-relaxed text-ink/55">{pitch.contact.note}</p>
      </SideBlock>
      <SideBlock title="Guardrails">
        <p className="text-[12px] leading-relaxed text-ink/60">{PRESS_REVIEW.scope}</p>
      </SideBlock>
    </aside>
  );
}

function SideBlock({ title, children }) {
  return (
    <div className="border-b border-ink/10 pb-4">
      <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.08em] text-ink/45">{title}</p>
      {children}
    </div>
  );
}

function Label({ children }) {
  return (
    <span className="rounded-full border border-ink/15 bg-paper px-2 py-0.5 font-mono text-[11px] text-ink/70">
      {children}
    </span>
  );
}

function Tick({ on, label, onToggle }) {
  return (
    <li>
      <button type="button" aria-pressed={on} onClick={onToggle} className="group flex w-full items-start gap-3 text-left">
        <span
          className={cn(
            "mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border transition-all",
            on ? "scale-100 border-ink bg-acid text-ink" : "border-ink/30 text-transparent group-hover:border-ink/60"
          )}
          aria-hidden="true"
        >
          <Check className="h-3 w-3" strokeWidth={3} />
        </span>
        <span className={cn("text-[13.5px] leading-relaxed transition-colors", on ? "text-ink/50 line-through decoration-ink/25" : "text-ink/85")}>
          {label}
        </span>
      </button>
    </li>
  );
}
