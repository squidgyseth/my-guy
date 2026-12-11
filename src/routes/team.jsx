// Team talk (owner: Mars). The demo screen that shows the four Oasis teammates
// talking to each other: each with its own expertise, handing work over with
// @mentions, the Critic sending pages back. Replays the real Oasis conversation
// message by message; when the room is live, new messages join the end.
import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion } from "framer-motion";
import { Search, Compass, PenLine, ShieldCheck, Smartphone, RotateCcw, ArrowRight, Lock, Phone } from "lucide-react";
import { getAgentRoom } from "@/lib/agent-room-fns";

export const Route = createFileRoute("/team")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "The team at work — My Guy" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TeamTalkPage,
});

const STEP_MS = 2600;
const TYPING_MS = 1100;

const TEAM = {
  monitor: {
    name: "Visibility Monitor",
    Icon: Search,
    color: "hsl(174 45% 40%)",
    expertise: "AI search",
    knows: ["Asks ChatGPT and Perplexity what customers ask", "Logs who gets named and the sources cited"],
  },
  strategist: {
    name: "Strategist",
    Icon: Compass,
    color: "hsl(43 90% 46%)",
    expertise: "Persuasion",
    knows: ["Cialdini, Made to Stick, Blair Warren", "Schwartz awareness levels, Hormozi value equation"],
  },
  copywriter: {
    name: "Copywriter",
    Icon: PenLine,
    color: "hsl(340 65% 52%)",
    expertise: "Pages AI can quote",
    knows: ["Question as title, direct answer first", "Sourced fact, statistic, the owner's own words"],
  },
  critic: {
    name: "Critic",
    Icon: ShieldCheck,
    color: "hsl(25 100% 50%)",
    expertise: "Quality gate",
    knows: ["36 criteria from 6 marketing books", "Rejects anything invented or unproven"],
  },
  human: { name: "My Guy app", Icon: Smartphone, color: "hsl(210 54% 11%)", expertise: "New business", knows: [] },
};
const ORDER = ["monitor", "strategist", "copywriter", "critic"];
// Diamond layout for the hand-off map (percent of the box).
const POS = { monitor: [50, 24], strategist: [80, 54], copywriter: [50, 82], critic: [20, 54], human: [50, 54] };

function nyTime(iso) {
  return iso ? new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/New_York" }) : "";
}

function TeamTalkPage() {
  const fetchRoom = useServerFn(getAgentRoom);
  const { data } = useQuery({ queryKey: ["agent-room"], queryFn: () => fetchRoom(), refetchInterval: 5000 });
  const feed = useMemo(() => data?.feed || [], [data]);

  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (shown >= feed.length) {
      setTyping(false);
      return undefined;
    }
    setTyping(true);
    const t1 = setTimeout(() => setTyping(false), TYPING_MS);
    const t2 = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 600 : STEP_MS);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [shown, feed.length, run]);

  const listRef = useRef(null);
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [shown, typing]);

  if (!data) return <div className="min-h-screen bg-background" />;

  const visible = feed.slice(0, shown);
  const current = visible.at(-1);
  const next = feed[shown];
  const done = shown >= feed.length;
  const verdicts = visible.filter((f) => f.card?.type === "verdict");
  const handoffs = visible.reduce((n, f) => n + (f.who !== "human" ? f.to.length : 0), 0);

  return (
    <div className="flex h-screen flex-col bg-background px-8 py-5 text-foreground">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-foreground font-heading text-lg font-bold text-background">MG</span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Four AI experts, one room in Oasis · {data.live ? "live" : "recorded run, 11 Dec"}
            </p>
            <h1 className="font-heading text-3xl font-extrabold leading-tight">
              The team working on M&amp;T Plumbing &amp; Heating
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Stat value={visible.filter((f) => f.who !== "human").length} label="messages" />
          <Stat value={handoffs} label="hand-offs" />
          <Stat value={verdicts.length} label="Critic verdicts" />
          <button
            type="button"
            onClick={() => {
              setShown(0);
              setRun((r) => r + 1);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Replay
          </button>
        </div>
      </header>

      <div className="mt-5 grid min-h-0 flex-1 gap-6 lg:grid-cols-[380px_1fr]">
        <aside className="flex min-h-0 flex-col gap-4">
          <HandoffMap current={current} />
          <div className="space-y-3 overflow-auto">
            {ORDER.map((key) => (
              <ExpertCard
                key={key}
                agent={TEAM[key]}
                talking={current?.who === key}
                typing={typing && next?.who === key}
                addressed={current?.to.includes(key)}
              />
            ))}
          </div>
        </aside>

        <section className="guy-card flex min-h-0 flex-col p-5">
          <div ref={listRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-2">
            <AnimatePresence initial={false}>
              {visible.map((f) => (
                <Bubble key={`${run}-${f.id}`} item={f} />
              ))}
            </AnimatePresence>
            {typing && next && <Typing who={next.who} />}
            {done && visible.length > 0 && <Outcome verdicts={verdicts} />}
          </div>
        </section>
      </div>
    </div>
  );
}

function Stat({ value, label }) {
  return (
    <div className="rounded-2xl border border-border bg-card px-4 py-1.5 text-center">
      <motion.p key={value} className="font-heading text-xl font-extrabold leading-tight" initial={{ scale: 1.3 }} animate={{ scale: 1 }}>
        {value}
      </motion.p>
      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
    </div>
  );
}

function HandoffMap({ current }) {
  const from = current?.who;
  const targets = current?.to || [];
  return (
    <div className="guy-card relative aspect-[16/10] w-full shrink-0 overflow-hidden p-2">
      <p className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Who's talking to whom</p>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {ORDER.flatMap((a, i) => ORDER.slice(i + 1).map((b) => [a, b])).map(([a, b]) => (
          <line key={`${a}${b}`} x1={POS[a][0]} y1={POS[a][1]} x2={POS[b][0]} y2={POS[b][1]} stroke="hsl(var(--border))" strokeWidth="0.6" />
        ))}
        {from &&
          targets.map((t) => (
            <motion.line
              key={`${current.id}-${t}`}
              x1={POS[from][0]}
              y1={POS[from][1]}
              x2={POS[t][0]}
              y2={POS[t][1]}
              stroke={TEAM[from].color}
              strokeWidth="1.6"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.7 }}
            />
          ))}
      </svg>
      {[...ORDER, ...(from === "human" ? ["human"] : [])].map((key) => {
        const a = TEAM[key];
        const active = from === key;
        const hit = targets.includes(key);
        return (
          <motion.div
            key={key}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            style={{ left: `${POS[key][0]}%`, top: `${POS[key][1]}%` }}
            animate={{ scale: active ? 1.18 : hit ? 1.08 : 1 }}
          >
            <span
              className="grid h-11 w-11 place-items-center rounded-full text-white shadow"
              style={{ background: a.color, boxShadow: active ? `0 0 0 6px ${a.color}33` : undefined }}
            >
              <a.Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="mt-1 whitespace-nowrap text-[11px] font-bold">{a.name}</span>
          </motion.div>
        );
      })}
    </div>
  );
}

function ExpertCard({ agent, talking, typing, addressed }) {
  return (
    <motion.div
      className="guy-card flex gap-3 p-3"
      animate={{ borderColor: talking ? agent.color : "hsl(var(--border))", scale: talking ? 1.02 : 1 }}
      style={{ borderWidth: 2 }}
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white" style={{ background: agent.color }}>
        <agent.Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="flex items-center gap-2">
          <span className="font-heading font-bold">{agent.name}</span>
          <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold text-white" style={{ background: agent.color }}>
            {agent.expertise}
          </span>
        </p>
        {agent.knows.map((k) => (
          <p key={k} className="text-xs leading-snug text-muted-foreground">{k}</p>
        ))}
        <p className="h-4 text-xs font-semibold" style={{ color: agent.color }}>
          {talking ? "Talking" : typing ? "Typing…" : addressed ? "Got the hand-off" : ""}
        </p>
      </div>
    </motion.div>
  );
}

function Avatar({ who, size = "h-10 w-10" }) {
  const a = TEAM[who] || TEAM.human;
  return (
    <span className={`grid ${size} shrink-0 place-items-center rounded-full text-white`} style={{ background: a.color }}>
      <a.Icon className="h-5 w-5" aria-hidden="true" />
    </span>
  );
}

function Bubble({ item }) {
  const a = TEAM[item.who] || TEAM.human;
  const kickoff = item.who === "human";
  return (
    <motion.div
      layout
      className="flex gap-3"
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
    >
      <Avatar who={item.who} />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-heading font-bold">{a.name}</span>
          <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold text-white" style={{ background: a.color }}>
            {a.expertise}
          </span>
          <span className="text-muted-foreground">{nyTime(item.at)}</span>
        </p>
        <div className="mt-1 rounded-2xl rounded-tl-sm border border-border bg-background/60 px-4 py-2.5">
          <p className="text-[15px] leading-snug">
            {kickoff ? "New business signed up: M&T Plumbing & Heating, 120 E 13th St, family firm since 1946. Team, take it from here." : clip(item.text)}
          </p>
          {item.card && <Card card={item.card} />}
        </div>
        {item.to.length > 0 && (
          <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /> hands off to
            {item.to.map((t) => (
              <span key={t} className="rounded-full px-2 py-0.5 text-white" style={{ background: TEAM[t].color }}>
                {TEAM[t].name}
              </span>
            ))}
          </p>
        )}
      </div>
    </motion.div>
  );
}

function Card({ card }) {
  if (card.type === "baseline") {
    return (
      <div className="mt-2 flex items-center gap-3">
        <span className="font-heading text-3xl font-extrabold text-destructive">{card.named_in}/{card.tested}</span>
        <span className="text-sm text-muted-foreground">AI answers name M&amp;T · named instead: {card.instead.join(", ")}</span>
      </div>
    );
  }
  if (card.type === "strategy") {
    return (
      <p className="mt-2 border-l-4 pl-3 font-heading text-base font-bold" style={{ borderColor: TEAM.strategist.color }}>
        “{card.core_message}”
      </p>
    );
  }
  if (card.type === "drafts") {
    return (
      <div className="mt-2 flex flex-wrap gap-1.5">
        {card.titles.map((t) => (
          <span key={t} className="rounded-lg bg-muted px-2 py-1 text-xs font-medium">📄 {t}</span>
        ))}
      </div>
    );
  }
  if (card.type === "verdict") {
    return (
      <div className="mt-2 flex items-center gap-3">
        <div className="relative h-3 w-48 rounded-full bg-muted">
          <motion.div
            className={`h-3 rounded-full ${card.pass ? "bg-emerald-600" : card.score >= 60 ? "bg-primary" : "bg-destructive"}`}
            initial={{ width: 0 }}
            animate={{ width: `${card.score}%` }}
            transition={{ duration: 0.8 }}
          />
          <span className="absolute top-[-3px] h-[18px] w-[2px] bg-foreground" style={{ left: "70%" }} />
        </div>
        <span className="font-heading text-lg font-bold">{card.score}/100</span>
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold text-white ${card.pass ? "bg-emerald-600" : "bg-destructive"}`}>
          {!card.pass && <Lock className="h-3 w-3" aria-hidden="true" />}
          {card.pass ? "Passed" : card.round > 1 ? "Still blocked" : "Sent back"}
        </span>
      </div>
    );
  }
  return null;
}

function Typing({ who }) {
  const a = TEAM[who] || TEAM.human;
  return (
    <div className="flex items-center gap-3">
      <Avatar who={who} />
      <div className="flex items-center gap-2 rounded-2xl border border-border bg-background/60 px-4 py-3">
        <span className="text-sm font-semibold" style={{ color: a.color }}>{a.name}</span>
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-2 w-2 rounded-full"
            style={{ background: a.color }}
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </div>
    </div>
  );
}

function Outcome({ verdicts }) {
  const passed = verdicts.some((v) => v.card.pass);
  return (
    <motion.div
      className="rounded-2xl border-2 border-primary/50 bg-accent p-4"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <div className="flex items-center gap-3">
        <motion.span
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-white"
          animate={{ rotate: [0, -12, 12, -12, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 1.6 }}
        >
          <Phone className="h-5 w-5" aria-hidden="true" />
        </motion.span>
        <p className="font-heading text-lg font-bold leading-snug">
          {passed
            ? "Pages passed the Critic. Ready to publish."
            : "The Critic won't let anything invented go live. What's missing is the owner's own words, so your guy calls him."}
        </p>
      </div>
    </motion.div>
  );
}

function clip(text) {
  return text.length > 230 ? `${text.slice(0, 230).replace(/\s+\S*$/, "")}…` : text;
}
