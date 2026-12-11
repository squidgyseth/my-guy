// Agent Room (owner: Mars). The demo screen: the Oasis back office working on one
// business, drawn instead of read. Live from the Oasis room when OASIS_API_KEY is set,
// otherwise the recorded M&T run. Open /room on the projector.
// Design: same brand sheet as /team (Geist, ink/paper, red for scores and the call to
// act only, plush crew in /public/crew and /public/anim).
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import { getAgentRoom } from "@/lib/agent-room-fns";
import { SiteNav } from "@/components/crew/SiteNav";

export const Route = createFileRoute("/room")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Agent room — My Guy" },
      { name: "robots", content: "noindex" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap" },
    ],
  }),
  component: AgentRoomPage,
});

const INK = "#0B0B0B";
const PAPER = "#FAFAF7";
const LINE = "#E2E2DC";
const MUTED = "#6B6B66";
const RED = "#FF4A1C";
const GREEN = "#7ED957";
const SANS = "Geist, Inter, system-ui, sans-serif";
const MONO = "'Geist Mono', ui-monospace, monospace";

const PASS = 70;

const CREW = {
  monitor: { name: "Visibility monitor", handle: "@visibility", img: "auditor", anim: "auditor", tint: "#DCE8FF", accent: "#2F5BFF", job: "Asks AI what customers ask" },
  strategist: { name: "The strategist", handle: "@strategist", img: "strategist", anim: "strategist", tint: "#FFE0F1", accent: "#FF7AC6", job: "Decides what to say, to whom" },
  copywriter: { name: "The copywriter", handle: "@copywriter", img: "copywriter", anim: "copywriter", tint: "#EDE3FF", accent: "#7C5CFF", job: "Writes pages AI can quote" },
  critic: { name: "The critic", handle: "@critic", img: "critic", anim: "critic", tint: "#E2E2DC", accent: INK, job: "Blocks anything unproven" },
  site: { name: "Site builder", handle: "@site", img: "site", fallback: "video", anim: null, tint: "#F3E6D8", accent: "#8B5A2B", job: "Builds the site on Base44" },
  geo: { name: "GEO engineer", handle: "@geo", img: "geo", fallback: "intake", anim: null, tint: "#DCE4FF", accent: "#1E3A8A", job: "Makes AI find and cite them" },
  press: { name: "Press agent", handle: "@press", img: "press", anim: "press", tint: "#D6F3F1", accent: "#0F9D8A", job: "Gets local press to mention them" },
  carousel: { name: "Carousel maker", handle: "@carousel", img: "copywriter", anim: null, tint: "#F6DCC6", accent: "#D9773A", job: "Turns the message into carousels" },
  video: { name: "Video editor", handle: "@video", img: "video", anim: null, tint: "#FFE1E7", accent: "#E11D48", job: "Cuts the owner's video into a clip" },
  human: { name: "My Guy app", handle: "@myguy", img: "guy", anim: "mascot", tint: "#FFF1B8", accent: RED, job: "" },
};
const BRAIN = ["monitor", "strategist", "copywriter", "critic"];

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
    return <div style={{ minHeight: "100vh", background: PAPER }} />;
  }

  const lastWho = data.feed.at(-1)?.who;
  const missing = missingFrom(data.pages);
  const blocked = data.pages.filter((p) => !p.rounds.at(-1)?.pass).length;
  const rounds = data.pages.reduce((n, p) => n + p.rounds.length, 0);

  return (
    <div style={{ fontFamily: SANS, background: PAPER, color: INK }} className="min-h-screen px-8 py-5">
      <div className="mx-auto max-w-[1440px] space-y-5">
        <SiteNav />
        <Header data={data} blocked={blocked} rounds={rounds} />
        <CrewStrip working={data.working} lastWho={lastWho} />
        <div className="grid gap-5 lg:grid-cols-[1fr_1fr_1.2fr]">
          <BaselineCard baseline={data.baseline} />
          <PlanCard strategy={data.strategy} />
          <GateCard pages={data.pages} missing={missing} />
        </div>
        <Feed feed={data.feed} />
      </div>
    </div>
  );
}

function Panel({ children, className = "", style }) {
  return (
    <section style={{ background: "#FFFFFF", border: `1px solid ${LINE}`, ...style }} className={`rounded-[24px] ${className}`}>
      {children}
    </section>
  );
}

function Eyebrow({ children, color = MUTED, className = "" }) {
  return (
    <p style={{ fontFamily: MONO, color }} className={`text-[11px] tracking-[0.08em] ${className}`}>
      {children}
    </p>
  );
}

function Header({ data, blocked, rounds }) {
  const b = data.baseline;
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-center gap-4">
        <img src="/brand/logo.png" alt="My Guy" width="48" height="48" style={{ objectFit: "contain" }} />
        <div>
          <Eyebrow>
            AGENT ROOM · {data.live ? "LIVE ON OASIS" : "RECORDED ON OASIS, DEC 11"}
            {data.last_at ? ` · LAST MOVE ${nyTime(data.last_at).toUpperCase()}` : ""}
          </Eyebrow>
          <h1 className="text-[32px] font-bold leading-tight" style={{ letterSpacing: "-0.03em" }}>
            M&amp;T Plumbing &amp; Heating <span style={{ color: MUTED, fontWeight: 500 }}>· 120 E 13th St · since 1946</span>
          </h1>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {b && <Stat value={`${b.named_in}/${b.tested}`} label="AI ANSWERS NAME M&T" red />}
        <Stat value={data.pages.length} label="PAGES DRAFTED" />
        <Stat value={rounds} label="CRITIC ROUNDS" />
        <Stat value={blocked} label="BLOCKED" red={blocked > 0} />
        <span
          style={{ fontFamily: MONO, background: "#FFFFFF", border: `1px solid ${LINE}` }}
          className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[11px] tracking-[0.06em]"
        >
          <span className="relative flex h-2.5 w-2.5">
            {data.live && <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" style={{ background: GREEN }} />}
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full" style={{ background: data.live ? GREEN : MUTED }} />
          </span>
          {data.live ? "LIVE" : "REPLAY"}
        </span>
        <a
          href={`https://joinoasis.com/rooms/${data.room_id}`}
          target="_blank"
          rel="noreferrer"
          style={{ background: INK, color: PAPER }}
          className="rounded-full px-5 py-2.5 text-sm font-semibold"
        >
          Open the room ↗
        </a>
      </div>
    </header>
  );
}

function Stat({ value, label, red = false }) {
  return (
    <div style={{ background: "#FFFFFF", border: `1px solid ${LINE}` }} className="rounded-2xl px-4 py-1.5 text-center">
      <motion.p
        key={value}
        className="text-2xl font-bold leading-tight"
        style={{ letterSpacing: "-0.03em", color: red ? RED : INK }}
        initial={{ scale: 1.3 }}
        animate={{ scale: 1 }}
      >
        {value}
      </motion.p>
      <p style={{ fontFamily: MONO, color: MUTED }} className="text-[10px] tracking-[0.06em]">{label}</p>
    </div>
  );
}

function Face({ who, size = 44, live = false }) {
  const c = CREW[who] || CREW.human;
  const [src, setSrc] = useState(`/crew/${c.img}.jpg`);
  const style = { width: size, height: size, objectFit: "cover", borderRadius: size > 60 ? 16 : 999, background: c.tint, display: "block", flexShrink: 0 };
  if (live && c.anim) {
    return <video src={`/anim/${c.anim}.mp4`} poster={src} autoPlay muted loop playsInline style={style} aria-label={c.name} />;
  }
  return <img src={src} alt={c.name} style={style} onError={() => c.fallback && setSrc(`/crew/${c.fallback}.jpg`)} />;
}

function CrewStrip({ working, lastWho }) {
  return (
    <Panel className="p-4">
      <p className="mb-3 flex items-baseline gap-2 px-1">
        <span style={{ fontFamily: MONO }} className="text-xs font-medium tracking-[0.08em]">THE BRAIN</span>
        <span style={{ color: MUTED }} className="text-sm">four agents, one hand-off at a time</span>
      </p>
      <ol className="grid gap-3 md:grid-cols-4">
        {BRAIN.map((key, i) => {
          const c = CREW[key];
          const busy = working.includes(key);
          const just = !busy && lastWho === key;
          return (
            <motion.li
              key={key}
              className="relative flex items-center gap-3 rounded-2xl p-2"
              style={{ background: c.tint, outline: busy ? `2px solid ${INK}` : "none" }}
              animate={{ scale: busy ? 1.02 : 1 }}
            >
              <Face who={key} size={60} live={busy} />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-2">
                  <span className="text-[16px] font-semibold">{c.name}</span>
                  <span style={{ fontFamily: MONO, color: "#3D3D3A" }} className="text-[11px]">{c.handle}</span>
                </p>
                <p className="text-[12.5px] leading-snug" style={{ color: "#2A2A28" }}>{c.job}</p>
                <span
                  style={{ fontFamily: MONO, background: busy ? INK : "#FFFFFF", color: busy ? PAPER : INK, visibility: busy || just ? "visible" : "hidden" }}
                  className="mt-1 inline-block rounded-full px-2 py-0.5 text-[10px]"
                >
                  {busy ? "● WORKING" : "JUST POSTED"}
                </span>
              </div>
              {i < BRAIN.length - 1 && (
                <span aria-hidden="true" style={{ fontFamily: MONO, color: MUTED }} className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 text-sm md:block">
                  →
                </span>
              )}
            </motion.li>
          );
        })}
      </ol>
    </Panel>
  );
}

function CardHead({ step, who, title }) {
  const c = CREW[who];
  return (
    <div className="mb-4 flex items-center gap-3">
      <Face who={who} size={44} />
      <div>
        <Eyebrow>
          {step} · {c.handle.toUpperCase()}
        </Eyebrow>
        <h2 className="text-[20px] font-semibold leading-tight" style={{ letterSpacing: "-0.02em" }}>{title}</h2>
      </div>
    </div>
  );
}

function Waiting({ children }) {
  return <p style={{ color: MUTED }} className="text-[15px]">{children}</p>;
}

function BaselineCard({ baseline }) {
  if (!baseline) {
    return (
      <Panel className="p-6">
        <CardHead step="01" who="monitor" title="What AI says today" />
        <Waiting>Waiting for the visibility monitor…</Waiting>
      </Panel>
    );
  }
  const max = Math.max(...baseline.competitors.map((c) => c.answers), 1);
  return (
    <Panel className="p-6">
      <CardHead step="01" who="monitor" title="What AI says today" />
      <div className="flex items-baseline gap-3">
        <motion.span
          className="text-[76px] font-bold leading-none"
          style={{ color: RED, letterSpacing: "-0.05em" }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {baseline.named_in}/{baseline.tested}
        </motion.span>
        <span style={{ color: MUTED }} className="text-[15px]">AI answers name M&amp;T</span>
      </div>
      <ul className="mt-5 space-y-2">
        {baseline.answers.map((a) => (
          <li key={a.question} style={{ background: PAPER, border: `1px solid ${LINE}` }} className="flex gap-2 rounded-xl px-3 py-2 text-[13.5px] leading-snug">
            <span style={{ color: RED }} className="font-bold" aria-hidden="true">✕</span>
            <span>
              “{a.question}”
              {a.instead.length > 0 && (
                <span style={{ fontFamily: MONO, color: MUTED }} className="block text-[11px]">
                  → {a.instead.slice(0, 2).map(shortName).join(", ")}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
      <Eyebrow className="mt-5">NAMED INSTEAD</Eyebrow>
      <div className="mt-2 space-y-2">
        {baseline.competitors.map((c, i) => (
          <div key={c.name} className="flex items-center gap-3 text-sm">
            <span className="w-28 shrink-0 truncate font-medium">{shortName(c.name)}</span>
            <div className="h-2.5 flex-1 rounded-full" style={{ background: LINE }}>
              <motion.div
                className="h-2.5 rounded-full"
                style={{ background: INK }}
                initial={{ width: 0 }}
                animate={{ width: `${(c.answers / max) * 100}%` }}
                transition={{ delay: 0.2 + i * 0.15, duration: 0.6 }}
              />
            </div>
            <span style={{ fontFamily: MONO }} className="w-6 text-right">{c.answers}</span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function PlanCard({ strategy }) {
  return (
    <Panel className="p-6">
      <CardHead step="02" who="strategist" title="The plan" />
      {!strategy ? (
        <Waiting>Waiting for the strategist…</Waiting>
      ) : (
        <>
          <Eyebrow>THE ONE SENTENCE TO REMEMBER</Eyebrow>
          <blockquote
            className="mt-2 border-l-4 pl-4 text-[21px] font-semibold leading-snug"
            style={{ borderColor: CREW.strategist.accent, letterSpacing: "-0.02em" }}
          >
            “{strategy.core_message}”
          </blockquote>
          <Eyebrow className="mt-6">WHO WE TALK TO</Eyebrow>
          <ul className="mt-2 space-y-2">
            {strategy.profiles.map((p, i) => (
              <motion.li
                key={p.name}
                className="rounded-2xl p-3"
                style={{ background: CREW.strategist.tint }}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 * i }}
              >
                <p className="text-[15px] font-semibold">{profileName(p.name)}</p>
                {p.fear && (
                  <p className="mt-0.5 text-[13px] leading-snug" style={{ color: "#2A2A28" }}>
                    Afraid that: {lower(p.fear)}
                  </p>
                )}
              </motion.li>
            ))}
          </ul>
          <p style={{ fontFamily: MONO, color: MUTED }} className="mt-4 text-[10.5px] leading-relaxed">
            BUILT ON CIALDINI · MADE TO STICK · BLAIR WARREN · SCHWARTZ · HORMOZI · STEPPS
          </p>
        </>
      )}
    </Panel>
  );
}

function GateCard({ pages, missing }) {
  const anyPassed = pages.some((p) => p.rounds.at(-1)?.pass);
  return (
    <Panel className="p-6">
      <CardHead step="03" who="critic" title="The critic's gate" />
      {pages.length === 0 ? (
        <Waiting>The copywriter is drafting…</Waiting>
      ) : (
        <>
          <p style={{ color: MUTED }} className="text-[13.5px]">
            Every page is scored on 36 criteria from 6 marketing books. Under {PASS}, it goes back.
          </p>
          <div className="mt-4 space-y-4">
            {pages.map((p, i) => (
              <PageGate key={p.page} page={p} index={i} />
            ))}
          </div>
          {!anyPassed && missing.length > 0 && (
            <div className="mt-5 rounded-[20px] p-4" style={{ background: "#FFF1B8" }}>
              <Eyebrow color={INK}>WHY NOTHING IS PUBLISHED YET</Eyebrow>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {missing.map((m) => (
                  <span key={m} style={{ background: "#FFFFFF" }} className="rounded-full px-3 py-1 text-[13px] font-medium">
                    {m}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-3">
                <Face who="human" size={56} live />
                <div>
                  <p className="text-[17px] font-semibold leading-snug" style={{ letterSpacing: "-0.02em" }}>
                    No invented facts. So your guy calls the owner to get them.
                  </p>
                  <span style={{ background: RED, color: "#FFFFFF" }} className="mt-2 inline-block rounded-full px-4 py-1.5 text-sm font-semibold">
                    Your guy is calling M&amp;T →
                  </span>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </Panel>
  );
}

function PageGate({ page, index }) {
  const [place, topic] = page.page.split(/\s+[—–-]\s+/);
  const last = page.rounds.at(-1);
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[15px] font-semibold">
          {place} <span style={{ color: MUTED, fontWeight: 400 }}>{topic}</span>
        </p>
        <span
          style={{ fontFamily: MONO, background: last.pass ? GREEN : INK, color: last.pass ? INK : PAPER }}
          className="rounded-full px-2 py-0.5 text-[10px]"
        >
          {last.pass ? "PASSED" : "BLOCKED"}
        </span>
      </div>
      <div className="mt-2 space-y-1.5">
        {page.rounds.map((r, j) => (
          <div key={j} className="flex items-center gap-3">
            <span style={{ fontFamily: MONO, color: MUTED }} className="w-[72px] shrink-0 text-[10.5px]">
              {j === 0 ? "DRAFT" : `REWRITE ${j}`}
            </span>
            <div className="relative h-2.5 flex-1 rounded-full" style={{ background: LINE }}>
              <motion.div
                className="h-2.5 rounded-full"
                style={{ background: r.pass ? GREEN : RED }}
                initial={{ width: 0 }}
                animate={{ width: `${r.score}%` }}
                transition={{ delay: 0.3 + index * 0.25 + j * 0.5, duration: 0.8, ease: "easeOut" }}
              />
              <span className="absolute top-[-4px] h-[18px] w-[2px]" style={{ left: `${PASS}%`, background: INK }} aria-hidden="true" />
            </div>
            <span style={{ fontFamily: MONO }} className="w-14 text-right text-[14px] font-medium">
              {r.score}/100
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Feed({ feed }) {
  const items = feed.filter((f) => f.who !== "human").slice(-8);
  return (
    <Panel className="p-6">
      <p className="mb-4 flex items-baseline gap-2">
        <span style={{ fontFamily: MONO }} className="text-xs font-medium tracking-[0.08em]">HAND-OFFS IN THE ROOM</span>
        <span style={{ color: MUTED }} className="text-sm">the last {items.length} messages</span>
      </p>
      <ol className="grid gap-4 md:grid-cols-2">
        {items.map((f) => {
          const c = CREW[f.who] || CREW.human;
          return (
            <motion.li key={f.id} className="flex gap-3" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
              <Face who={f.who} size={40} />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-semibold">{c.name}</span>
                  <span style={{ fontFamily: MONO, background: c.tint }} className="rounded-full px-2 py-0.5 text-[11px]">{c.handle}</span>
                  <span style={{ fontFamily: MONO, color: MUTED }} className="text-[11px]">{nyTime(f.at)}</span>
                </p>
                <div style={{ background: PAPER, border: `1px solid ${LINE}` }} className="mt-1 rounded-2xl rounded-tl-sm px-4 py-2.5">
                  <p className="text-[14px] leading-snug">{clip(f.text)}</p>
                </div>
                {f.to?.length > 0 && (
                  <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]" style={{ fontFamily: MONO, color: MUTED }}>
                    HANDS OFF TO
                    {f.to.map((t) => (
                      <span key={t} style={{ background: (CREW[t] || CREW.human).tint, color: INK }} className="rounded-full px-2 py-0.5">
                        {(CREW[t] || CREW.human).handle}
                      </span>
                    ))}
                  </p>
                )}
              </div>
            </motion.li>
          );
        })}
      </ol>
    </Panel>
  );
}

function clip(raw) {
  const text = raw.replace(/@\[([^\]]+)\]\((?:human|user|agent):[^)]+\)/g, "@$1");
  return text.length > 180 ? `${text.slice(0, 180).replace(/\s+\S*$/, "")}…` : text;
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
