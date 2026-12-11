// Agent Room (owner: Mars). The demo screen: the Oasis back office working on one
// business, drawn instead of read. Live from the Oasis room when OASIS_API_KEY is set,
// otherwise the recorded M&T run. Open /room on the projector.
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import { Search, Compass, PenLine, ShieldCheck, Phone, X, Lock, ArrowUpRight } from "lucide-react";
import { getAgentRoom } from "@/lib/agent-room-fns";
import { SiteNav } from "@/components/crew/SiteNav";

export const Route = createFileRoute("/room")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Agent room — My Guy" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AgentRoomPage,
});

const PASS = 70;

const TEAM = [
  { key: "monitor", name: "Visibility Monitor", job: "Asks AI what customers ask", Icon: Search, color: "hsl(174 45% 40%)" },
  { key: "strategist", name: "Strategist", job: "Decides what to say, to whom", Icon: Compass, color: "hsl(43 90% 50%)" },
  { key: "copywriter", name: "Copywriter", job: "Writes pages AI can quote", Icon: PenLine, color: "hsl(340 65% 55%)" },
  { key: "critic", name: "Critic", job: "Blocks anything unproven", Icon: ShieldCheck, color: "hsl(25 100% 50%)" },
];
const COLOR = Object.fromEntries(TEAM.map((t) => [t.key, t.color]));

// Criteria the Critic scored 0, in owner language, most telling first.
const MISSING = [
  ["ai citability: owner quote", "The owner's own words"],
  ["made to stick: story", "A real job, start to finish"],
  ["cialdini: social proof", "Customers vouching for them"],
  ["ai citability: statistic", "A local number"],
  ["hormozi: short time delay", "How fast they show up"],
  ["blair warren: common enemy", "What they refuse to do"],
];

function nyTime(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/New_York" });
}

function AgentRoomPage() {
  const fetchRoom = useServerFn(getAgentRoom);
  const { data, isLoading } = useQuery({
    queryKey: ["agent-room"],
    queryFn: () => fetchRoom(),
    refetchInterval: 5000,
  });

  if (isLoading || !data) {
    return <div className="min-h-screen bg-background" />;
  }

  const lastWho = data.feed.at(-1)?.who;
  const missing = missingFrom(data.pages);

  return (
    <div className="min-h-screen bg-background px-8 py-5 text-foreground">
      <div className="mx-auto max-w-[1400px] space-y-5">
        <SiteNav />
        <Header data={data} />
        <TeamStrip working={data.working} lastWho={lastWho} />
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr_1.25fr]">
          <BaselineCard baseline={data.baseline} />
          <PlanCard strategy={data.strategy} />
          <GateCard pages={data.pages} missing={missing} />
        </div>
        <Feed feed={data.feed} />
      </div>
    </div>
  );
}

function Header({ data }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-center gap-4">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-foreground font-heading text-lg font-bold text-background">
          MG
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Your guy's team, at work</p>
          <h1 className="font-heading text-3xl font-extrabold leading-tight">
            M&amp;T Plumbing &amp; Heating <span className="text-muted-foreground">· 120 E 13th St · since 1946</span>
          </h1>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold">
          <span className="relative flex h-2.5 w-2.5">
            {data.live && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />}
            <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${data.live ? "bg-emerald-500" : "bg-muted-foreground"}`} />
          </span>
          {data.live ? "Live from Oasis" : "Recorded Oasis run"}
          {data.last_at && <span className="text-muted-foreground">· last move {nyTime(data.last_at)}</span>}
        </span>
        <a
          href={`https://joinoasis.com/rooms/${data.room_id}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background"
        >
          Open the room <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}

function TeamStrip({ working, lastWho }) {
  return (
    <section className="guy-card relative overflow-hidden px-8 py-4">
      <div className="absolute left-[12%] right-[12%] top-[40px] h-[3px] rounded-full bg-border" aria-hidden="true" />
      <motion.div
        className="absolute top-[35px] h-3 w-3 rounded-full bg-primary"
        initial={{ left: "12%" }}
        animate={{ left: ["12%", "88%"] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden="true"
      />
      <ol className="relative grid grid-cols-4 gap-4">
        {TEAM.map((t) => {
          const busy = working.includes(t.key);
          const just = !busy && lastWho === t.key;
          return (
            <li key={t.key} className="flex flex-col items-center text-center">
              <motion.span
                className="grid h-12 w-12 place-items-center rounded-full text-white shadow-sm"
                style={{ background: t.color }}
                animate={busy ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                transition={{ duration: 1.2, repeat: busy ? Infinity : 0 }}
              >
                <t.Icon className="h-6 w-6" aria-hidden="true" />
              </motion.span>
              <span className="mt-2 font-heading text-lg font-bold leading-tight">{t.name}</span>
              <span className="text-sm text-muted-foreground">{t.job}</span>
              <span className="mt-1 h-5 text-xs font-semibold" style={{ color: t.color }}>
                {busy ? "Working…" : just ? "Just posted" : ""}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function CardTitle({ step, title, color }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <span className="grid h-6 w-6 place-items-center rounded-full text-xs font-bold text-white" style={{ background: color }}>
        {step}
      </span>
      <h2 className="font-heading text-lg font-bold">{title}</h2>
    </div>
  );
}

function BaselineCard({ baseline }) {
  if (!baseline) return <section className="guy-card p-6"><CardTitle step="1" title="What AI says today" color={COLOR.monitor} /><p className="text-muted-foreground">Waiting for the Visibility Monitor…</p></section>;
  const max = Math.max(...baseline.competitors.map((c) => c.answers), 1);
  return (
    <section className="guy-card p-6">
      <CardTitle step="1" title="What AI says today" color={COLOR.monitor} />
      <div className="flex items-baseline gap-3">
        <motion.span
          className="font-heading text-7xl font-extrabold leading-none text-destructive"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {baseline.named_in}/{baseline.tested}
        </motion.span>
        <span className="text-base font-medium text-muted-foreground">AI answers name M&amp;T</span>
      </div>
      <ul className="mt-5 space-y-2">
        {baseline.answers.map((a) => (
          <li key={a.question} className="flex gap-2 text-sm">
            <X className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
            <span>
              <span className="font-medium">“{a.question}”</span>
              {a.instead.length > 0 && <span className="text-muted-foreground"> → {a.instead.slice(0, 2).map(shortName).join(", ")}</span>}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Named instead</p>
      <div className="mt-2 space-y-2">
        {baseline.competitors.map((c, i) => (
          <div key={c.name} className="flex items-center gap-3 text-sm">
            <span className="w-28 shrink-0 truncate font-medium">{shortName(c.name)}</span>
            <div className="h-3 flex-1 rounded-full bg-muted">
              <motion.div
                className="h-3 rounded-full bg-foreground/70"
                initial={{ width: 0 }}
                animate={{ width: `${(c.answers / max) * 100}%` }}
                transition={{ delay: 0.2 + i * 0.15, duration: 0.6 }}
              />
            </div>
            <span className="w-6 text-right font-semibold">{c.answers}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function PlanCard({ strategy }) {
  return (
    <section className="guy-card p-6">
      <CardTitle step="2" title="The plan" color={COLOR.strategist} />
      {!strategy ? (
        <p className="text-muted-foreground">Waiting for the Strategist…</p>
      ) : (
        <>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">The one sentence to remember</p>
          <blockquote className="mt-2 border-l-4 pl-4 font-heading text-xl font-bold leading-snug" style={{ borderColor: COLOR.strategist }}>
            {strategy.core_message}
          </blockquote>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Who we talk to</p>
          <ul className="mt-2 space-y-3">
            {strategy.profiles.map((p, i) => (
              <motion.li
                key={p.name}
                className="rounded-2xl bg-muted/60 p-3"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 * i }}
              >
                <p className="font-semibold">{profileName(p.name)}</p>
                {p.fear && <p className="mt-0.5 text-sm text-muted-foreground">Afraid that: {lower(p.fear)}</p>}
              </motion.li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted-foreground">Built on Cialdini, Made to Stick, Blair Warren, Schwartz, Hormozi, STEPPS.</p>
        </>
      )}
    </section>
  );
}

function GateCard({ pages, missing }) {
  const anyPassed = pages.some((p) => p.rounds.at(-1)?.pass);
  return (
    <section className="guy-card p-6">
      <CardTitle step="3" title="The Critic's gate" color={COLOR.critic} />
      {pages.length === 0 ? (
        <p className="text-muted-foreground">The Copywriter is drafting…</p>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">Every page is scored on 36 marketing criteria. Below {PASS}, it doesn't go live.</p>
          <div className="mt-3 space-y-3">
            {pages.map((p, i) => (
              <PageGate key={p.page} page={p} index={i} />
            ))}
          </div>
          {!anyPassed && missing.length > 0 && (
            <div className="mt-4 rounded-2xl border-2 border-primary/40 bg-accent p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Why nothing is published yet</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {missing.map((m) => (
                  <span key={m} className="rounded-full bg-card px-3 py-1 text-sm font-semibold">{m}</span>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-3">
                <motion.span
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-white"
                  animate={{ rotate: [0, -12, 12, -12, 0] }}
                  transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 1.6 }}
                >
                  <Phone className="h-5 w-5" aria-hidden="true" />
                </motion.span>
                <p className="font-heading text-lg font-bold leading-snug">
                  No invented facts. So your guy calls the owner to get them.
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function PageGate({ page, index }) {
  const [place, topic] = page.page.split(/\s+[—–-]\s+/);
  const last = page.rounds.at(-1);
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <p className="font-semibold">
          {place} <span className="font-normal text-muted-foreground">{topic}</span>
        </p>
        {last.pass ? (
          <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">Passed</span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-destructive px-2.5 py-0.5 text-xs font-bold text-white">
            <Lock className="h-3 w-3" aria-hidden="true" /> Blocked
          </span>
        )}
      </div>
      <div className="mt-2 space-y-1.5">
        {page.rounds.map((r, j) => (
          <div key={j} className="flex items-center gap-3">
            <span className="w-16 shrink-0 text-xs font-medium text-muted-foreground">{j === 0 ? "Draft" : `Rewrite ${j}`}</span>
            <div className="relative h-4 flex-1 rounded-full bg-muted">
              <motion.div
                className={`h-4 rounded-full ${r.pass ? "bg-emerald-600" : r.score >= 60 ? "bg-primary" : "bg-destructive"}`}
                initial={{ width: 0 }}
                animate={{ width: `${r.score}%` }}
                transition={{ delay: 0.3 + index * 0.25 + j * 0.5, duration: 0.8, ease: "easeOut" }}
              />
              <span className="absolute top-[-3px] h-[22px] w-[2px] bg-foreground" style={{ left: `${PASS}%` }} aria-hidden="true" />
            </div>
            <span className="w-9 text-right font-heading text-base font-bold">{r.score}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Feed({ feed }) {
  const items = feed.filter((f) => f.who !== "human").slice(-8);
  return (
    <section className="guy-card p-6">
      <h2 className="mb-4 font-heading text-lg font-bold">Hand-offs in the room</h2>
      <ol className="grid gap-3 md:grid-cols-2">
        {items.map((f) => (
          <motion.li key={f.id} className="flex gap-3" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <span className="mt-1 h-3 w-3 shrink-0 rounded-full" style={{ background: COLOR[f.who] || "hsl(var(--muted-foreground))" }} />
            <p className="text-sm leading-snug">
              <span className="font-semibold">{f.name}</span> <span className="text-muted-foreground">{nyTime(f.at)}</span>
              <br />
              {f.text.length > 160 ? `${f.text.slice(0, 160)}…` : f.text}
            </p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

function missingFrom(pages) {
  const zeros = new Set(pages.flatMap((p) => p.rounds.at(-1)?.zeros || []));
  return MISSING.filter(([k]) => zeros.has(k)).map(([, label]) => label).slice(0, 4);
}

function shortName(name) {
  return name.split(/,|&| Plumbing| Plumbers/)[0].trim();
}

const PROFILE_NAMES = { "commercial gc": "General contractor", "building manager": "Building manager", "apartment owner": "Apartment owner" };
function profileName(name) {
  const n = (name || "").toLowerCase();
  return PROFILE_NAMES[n] || n.charAt(0).toUpperCase() + n.slice(1);
}

function lower(s) {
  return s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
}