// Team talk (owner: Mars). The demo screen that shows the My Guy crew talking to
// each other in Oasis: the Brain (Visibility Monitor, Strategist, Copywriter, Critic)
// decides what to say, then hands the approved message to the Studio (Site Builder,
// GEO Engineer, Press Agent) who make the real assets, still gated by the Critic.
// Replays the real Oasis conversation; live messages join the end.
// Design: brand sheet on the design-brand branch (Geist, ink/paper, red for scores
// and the call to act only, plush crew in /public/crew and /public/anim).
import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion } from "framer-motion";
import { getAgentRoom } from "@/lib/agent-room-fns";
import { buildSite } from "@/lib/site-builder-fns";
import { renderVideo } from "@/lib/video-editor-fns";

export const Route = createFileRoute("/team")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "The crew at work — My Guy" },
      { name: "robots", content: "noindex" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap" },
    ],
  }),
  component: TeamTalkPage,
});

const INK = "#0B0B0B";
const PAPER = "#FAFAF7";
const LINE = "#E2E2DC";
const MUTED = "#6B6B66";
const RED = "#FF4A1C";
const SANS = "Geist, Inter, system-ui, sans-serif";
const MONO = "'Geist Mono', ui-monospace, monospace";

const STEP_MS = 2600;
const TYPING_MS = 1100;

const CREW = {
  monitor: { name: "Visibility monitor", handle: "@visibility", img: "auditor", anim: "auditor", tint: "#DCE8FF", accent: "#2F5BFF", job: "Asks ChatGPT and Perplexity what customers ask, logs who gets named." },
  strategist: { name: "The strategist", handle: "@strategist", img: "strategist", anim: "strategist", tint: "#FFE0F1", accent: "#FF7AC6", job: "Cialdini, Made to Stick, Blair Warren, Schwartz: what to say, to whom." },
  copywriter: { name: "The copywriter", handle: "@copywriter", img: "copywriter", anim: "copywriter", tint: "#EDE3FF", accent: "#7C5CFF", job: "Writes the pages AI quotes, in the customers' words." },
  critic: { name: "The critic", handle: "@critic", img: "critic", anim: "critic", tint: "#E2E2DC", accent: INK, job: "36 criteria from 6 marketing books. Under 70, it goes back." },
  site: { name: "Site builder", handle: "@site", img: "site", fallback: "video", anim: null, tint: "#F3E6D8", accent: "#8B5A2B", job: "Turns the message into a one-page site, built on Base44." },
  geo: { name: "GEO engineer", handle: "@geo", img: "geo", fallback: "intake", anim: null, tint: "#DCE4FF", accent: "#1E3A8A", job: "Schema, llms.txt, AI crawlers, the 5 places AI must find them." },
  press: { name: "Press agent", handle: "@press", img: "press", anim: "press", tint: "#D6F3F1", accent: "#0F9D8A", job: "Local press and guides: the angle, the list, the pitches." },
  carousel: { name: "Carousel maker", handle: "@carousel", img: "copywriter", anim: null, tint: "#F6DCC6", accent: "#D9773A", job: "Swipeable carousels for Instagram: one hook, one idea per slide, real photos. Renders at /carousel." },
  video: { name: "Video editor", handle: "@video", img: "video", anim: null, tint: "#FFE1E7", accent: "#E11D48", job: "Cuts the owner's phone video into a 15-30 s vertical clip, captions in his own words." },
  human: { name: "My Guy app", handle: "@myguy", img: "guy", anim: "mascot", tint: "#FFF1B8", accent: RED, job: "" },
};
const BRAIN = ["monitor", "strategist", "copywriter", "critic"];
const STUDIO = ["site", "geo", "press", "carousel", "video"];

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

  if (!data) return <div style={{ minHeight: "100vh", background: PAPER }} />;

  const visible = feed.slice(0, shown);
  const current = visible.at(-1);
  const next = feed[shown];
  const done = shown >= feed.length;
  const verdicts = visible.filter((f) => f.card?.type === "verdict");
  const handoffs = visible.reduce((n, f) => n + (f.who !== "human" ? f.to.length : 0), 0);
  const studioOn = visible.some((f) => STUDIO.includes(f.who) || isStudioKickoff(f));

  return (
    <div style={{ fontFamily: SANS, background: PAPER, color: INK }} className="flex h-screen flex-col px-8 py-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <Logo />
          <div>
            <p style={{ fontFamily: MONO, color: MUTED }} className="text-xs tracking-[0.08em]">
              AGENT ROOM · {data.live ? "LIVE ON OASIS" : "RECORDED ON OASIS, DEC 11"}
            </p>
            <h1 className="text-[32px] font-bold leading-tight" style={{ letterSpacing: "-0.03em" }}>
              The crew working on M&amp;T Plumbing &amp; Heating
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Stat value={visible.filter((f) => f.who !== "human").length} label="MESSAGES" />
          <Stat value={handoffs} label="HAND-OFFS" />
          <Stat value={verdicts.length} label="CRITIC VERDICTS" />
          <BuildSiteButton />
          <RenderVideoButton />
          <button
            type="button"
            onClick={() => {
              setShown(0);
              setRun((r) => r + 1);
            }}
            style={{ background: INK, color: PAPER }}
            className="rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            ↺ Replay
          </button>
        </div>
      </header>

      <div className="mt-5 grid min-h-0 flex-1 gap-6 lg:grid-cols-[420px_1fr]">
        <aside className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-1">
          <TeamPanel title="THE BRAIN" subtitle="decides what to say" keys={BRAIN} current={current} next={typing ? next : null} dim={false} />
          <div className="flex items-center gap-2 px-2" style={{ fontFamily: MONO, color: studioOn ? INK : MUTED }}>
            <motion.span
              className="h-[2px] flex-1"
              style={{ background: studioOn ? RED : LINE, originX: 0 }}
              animate={{ scaleX: studioOn ? 1 : 0.15 }}
              transition={{ duration: 0.8 }}
            />
            <span className="text-[11px]">{studioOn ? "MESSAGE APPROVED → STUDIO" : "WAITING FOR AN APPROVED MESSAGE"}</span>
          </div>
          <TeamPanel title="THE STUDIO" subtitle="makes it real" keys={STUDIO} current={current} next={typing ? next : null} dim={!studioOn} />
        </aside>

        <section style={{ background: "#FFFFFF", border: `1px solid ${LINE}` }} className="flex min-h-0 flex-col rounded-[24px] p-5">
          <div ref={listRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-2">
            <AnimatePresence initial={false}>
              {visible.map((f) =>
                isStudioKickoff(f) ? <HandoffBanner key={`${run}-${f.id}`} item={f} /> : <Bubble key={`${run}-${f.id}`} item={f} />,
              )}
            </AnimatePresence>
            {typing && next && !isStudioKickoff(next) && <Typing who={next.who} />}
            {done && visible.length > 0 && <Outcome verdicts={verdicts} studioOn={studioOn} />}
          </div>
        </section>
      </div>
    </div>
  );
}

// The Site Builder's brief, sent to Base44 to build the real site.
function BuildSiteButton() {
  const run = useServerFn(buildSite);
  const [state, setState] = useState({ busy: false, result: null });
  if (state.result?.ok) {
    return (
      <a href={state.result.editorUrl} target="_blank" rel="noreferrer" style={{ background: "#7ED957", color: INK }} className="rounded-full px-5 py-2.5 text-sm font-semibold">
        ✓ Site building on Base44 →
      </a>
    );
  }
  return (
    <button
      type="button"
      disabled={state.busy}
      title={state.result?.reason || "Send the Site Builder's brief to Base44"}
      onClick={async () => {
        setState({ busy: true, result: null });
        const result = await run().catch((e) => ({ ok: false, reason: String(e) }));
        setState({ busy: false, result });
      }}
      style={{ background: RED, color: "#FFFFFF", opacity: state.busy ? 0.6 : 1 }}
      className="rounded-full px-5 py-2.5 text-sm font-semibold"
    >
      {state.busy ? "Base44 is starting…" : state.result ? "Retry: build the site" : "@site → build it on Base44"}
    </button>
  );
}

function isStudioKickoff(f) {
  return f?.who === "human" && /Brain to Studio/i.test(f.text);
}

function Logo() {
  const dots = [];
  for (let i = 0; i < 9; i++) dots.push(<circle key={`t${i}`} cx={5 + i * 10} cy="5" r="3.6" fill={i % 2 ? INK : RED} />);
  [[25, 35, 5, RED], [65, 35, 5, RED], [15, 55, 3.6, INK], [75, 55, 3.6, INK], [25, 65, 3.6, INK], [35, 65, 3.6, INK], [45, 65, 3.6, INK], [55, 65, 3.6, INK], [65, 65, 3.6, INK]].forEach(([x, y, r, c], i) =>
    dots.push(<circle key={`f${i}`} cx={x} cy={y} r={r} fill={c} />),
  );
  return (
    <svg width="44" height="44" viewBox="0 0 90 90" role="img" aria-label="My Guy">
      {dots}
    </svg>
  );
}

function Stat({ value, label }) {
  return (
    <div style={{ background: "#FFFFFF", border: `1px solid ${LINE}` }} className="rounded-2xl px-4 py-1.5 text-center">
      <motion.p key={value} className="text-2xl font-bold leading-tight" style={{ letterSpacing: "-0.03em" }} initial={{ scale: 1.3 }} animate={{ scale: 1 }}>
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

function TeamPanel({ title, subtitle, keys, current, next, dim }) {
  return (
    <motion.div animate={{ opacity: dim ? 0.45 : 1 }} className="rounded-[24px] p-4" style={{ background: "#FFFFFF", border: `1px solid ${LINE}` }}>
      <p className="mb-3 flex items-baseline gap-2">
        <span style={{ fontFamily: MONO }} className="text-xs font-medium tracking-[0.08em]">{title}</span>
        <span style={{ color: MUTED }} className="text-sm">{subtitle}</span>
      </p>
      <div className="space-y-2">
        {keys.map((key) => {
          const c = CREW[key];
          const talking = current?.who === key;
          const typing = next?.who === key;
          const addressed = current?.to?.includes(key);
          return (
            <motion.div
              key={key}
              className="flex items-center gap-3 rounded-2xl p-2"
              style={{ background: c.tint, outline: talking ? `2px solid ${INK}` : "none" }}
              animate={{ scale: talking ? 1.02 : 1 }}
            >
              <Face who={key} size={60} live={talking || typing} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2">
                  <span className="text-[16px] font-semibold">{c.name}</span>
                  <span style={{ fontFamily: MONO, color: "#3D3D3A" }} className="text-[11px]">{c.handle}</span>
                </p>
                <p className="text-[12.5px] leading-snug" style={{ color: "#2A2A28" }}>{c.job}</p>
              </div>
              <span
                style={{ fontFamily: MONO, background: talking ? INK : "#FFFFFF", color: talking ? PAPER : INK, visibility: talking || typing || addressed ? "visible" : "hidden" }}
                className="shrink-0 rounded-full px-2 py-1 text-[10px]"
              >
                {talking ? "● TALKING" : typing ? "TYPING…" : "← HAND-OFF"}
              </span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

function Bubble({ item }) {
  const c = CREW[item.who] || CREW.human;
  const kickoff = item.who === "human";
  return (
    <motion.div
      layout
      className="flex gap-3"
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
    >
      <Face who={item.who} size={44} />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold">{c.name}</span>
          <span style={{ fontFamily: MONO, background: c.tint }} className="rounded-full px-2 py-0.5 text-[11px]">{c.handle}</span>
          <span style={{ fontFamily: MONO, color: MUTED }} className="text-[11px]">{nyTime(item.at)}</span>
        </p>
        <div style={{ background: PAPER, border: `1px solid ${LINE}` }} className="mt-1 rounded-2xl rounded-tl-sm px-4 py-2.5">
          <p className="text-[15px] leading-snug">
            {kickoff ? "New business signed up: M&T Plumbing & Heating, 120 E 13th St, family firm since 1946. Crew, take it from here." : clip(item.text)}
          </p>
          {item.card && <Card card={item.card} />}
        </div>
        {item.to.length > 0 && (
          <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]" style={{ fontFamily: MONO, color: MUTED }}>
            HANDS OFF TO
            {item.to.map((t) => (
              <span key={t} style={{ background: CREW[t].tint, color: INK }} className="rounded-full px-2 py-0.5">
                {CREW[t].handle}
              </span>
            ))}
          </p>
        )}
      </div>
    </motion.div>
  );
}

function HandoffBanner({ item }) {
  return (
    <motion.div layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} style={{ background: INK, color: PAPER }} className="rounded-[20px] p-5">
      <p style={{ fontFamily: MONO, color: "#9A9A94" }} className="text-[11px] tracking-[0.08em]">
        {nyTime(item.at)} · THE BRAIN HANDS THE APPROVED MESSAGE TO THE STUDIO
      </p>
      <p className="mt-2 text-[22px] font-semibold leading-snug" style={{ letterSpacing: "-0.02em" }}>
        “M&amp;T Plumbing &amp; Heating is a family plumbing firm based at 120 East 13th Street that has been in business since 1946.”
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {STUDIO.map((k) => (
          <span key={k} style={{ fontFamily: MONO, background: CREW[k].tint, color: INK }} className="rounded-full px-3 py-1 text-xs">
            {CREW[k].handle} · {CREW[k].name}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

function Card({ card }) {
  if (card.type === "baseline") {
    return (
      <div className="mt-2 flex items-center gap-3">
        <span className="text-4xl font-bold" style={{ color: RED, letterSpacing: "-0.05em" }}>{card.named_in}/{card.tested}</span>
        <span className="text-sm" style={{ color: MUTED }}>AI answers name M&amp;T · AI picks instead: {card.instead.join(", ")}</span>
      </div>
    );
  }
  if (card.type === "strategy") {
    return (
      <p className="mt-2 border-l-4 pl-3 text-base font-semibold" style={{ borderColor: CREW.strategist.accent }}>
        “{card.core_message}”
      </p>
    );
  }
  if (card.type === "drafts") {
    return (
      <div className="mt-2 flex flex-wrap gap-1.5">
        {card.titles.map((t) => (
          <span key={t} style={{ background: "#FFFFFF", border: `1px solid ${LINE}` }} className="rounded-lg px-2 py-1 text-xs">📄 {t}</span>
        ))}
      </div>
    );
  }
  if (card.type === "verdict") {
    return (
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <span style={{ fontFamily: MONO, color: MUTED }} className="text-[11px]">{card.page}</span>
        <div className="relative h-2.5 w-44 rounded-full" style={{ background: LINE }}>
          <motion.div
            className="h-2.5 rounded-full"
            style={{ background: card.pass ? "#7ED957" : RED }}
            initial={{ width: 0 }}
            animate={{ width: `${card.score}%` }}
            transition={{ duration: 0.8 }}
          />
          <span className="absolute top-[-4px] h-[18px] w-[2px]" style={{ left: "70%", background: INK }} />
        </div>
        <span style={{ fontFamily: MONO }} className="text-base font-medium">{card.score}/100</span>
        <span style={{ fontFamily: MONO, background: card.pass ? "#7ED957" : INK, color: card.pass ? INK : PAPER }} className="rounded-full px-2 py-0.5 text-[10px]">
          {card.pass ? "PASSED" : card.round > 1 ? "STILL BLOCKED" : "SENT BACK"}
        </span>
      </div>
    );
  }
  return null;
}

function Typing({ who }) {
  const c = CREW[who] || CREW.human;
  return (
    <div className="flex items-center gap-3">
      <Face who={who} size={44} live />
      <div style={{ background: PAPER, border: `1px solid ${LINE}` }} className="flex items-center gap-2 rounded-2xl px-4 py-3">
        <span style={{ fontFamily: MONO }} className="text-xs">{c.handle}</span>
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-2 w-2 rounded-full"
            style={{ background: INK }}
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </div>
    </div>
  );
}

function Outcome({ verdicts, studioOn }) {
  const passed = verdicts.filter((v) => v.card.pass).length;
  return (
    <motion.div
      className="flex items-center gap-4 rounded-[20px] p-5"
      style={{ background: "#FFF1B8" }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <Face who="human" size={64} live />
      <div>
        <p className="text-[20px] font-semibold leading-snug" style={{ letterSpacing: "-0.02em" }}>
          {studioOn && passed > 0
            ? `${passed} asset${passed > 1 ? "s" : ""} passed the critic. Everything that needs the owner waits for one phone call.`
            : "Nothing invented goes live. What's missing is the owner's own words, so your guy calls him."}
        </p>
        <span style={{ background: RED, color: "#FFFFFF" }} className="mt-2 inline-block rounded-full px-4 py-1.5 text-sm font-semibold">
          Your guy is calling M&amp;T →
        </span>
      </div>
    </motion.div>
  );
}

function clip(text) {
  return text.length > 230 ? `${text.slice(0, 230).replace(/\s+\S*$/, "")}…` : text;
}

// The Video Editor's EDL, rendered by the ffmpeg server on capServ.
function RenderVideoButton() {
  const run = useServerFn(renderVideo);
  const [state, setState] = useState({ busy: false, result: null });
  if (state.result?.ok) {
    return (
      <a href={state.result.url} target="_blank" rel="noreferrer" style={{ background: "#7ED957", color: INK }} className="rounded-full px-5 py-2.5 text-sm font-semibold">
        ✓ Clip rendered ({state.result.seconds} s) →
      </a>
    );
  }
  return (
    <button
      type="button"
      disabled={state.busy}
      title={state.result?.reason || "Render the Video Editor's latest edit"}
      onClick={async () => {
        setState({ busy: true, result: null });
        const result = await run().catch((e) => ({ ok: false, reason: String(e) }));
        setState({ busy: false, result });
      }}
      style={{ background: RED, color: "#FFFFFF", opacity: state.busy ? 0.6 : 1 }}
      className="rounded-full px-5 py-2.5 text-sm font-semibold"
    >
      {state.busy ? "Rendering the clip…" : state.result ? "Retry: render the clip" : "@video → render the clip"}
    </button>
  );
}
