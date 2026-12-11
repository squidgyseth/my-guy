// Agent Room (owner: Mars). The demo screen: the My Guy crew working inside Oasis,
// drawn like the real Oasis room (chat list, # mt-plumbing, members panel). Replays the
// real room message by message: live from Oasis when OASIS_API_KEY is set, otherwise
// the recorded M&T run of Dec 11. New live messages join the end. Open /room on the
// projector.
import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion } from "framer-motion";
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
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" },
    ],
  }),
  component: OasisRoomPage,
});

// Oasis's own look, read off the real room: grey canvas, white panes, grey bubbles,
// blue mentions, green presence dots.
const C = {
  canvas: "#EEF0F2",
  pane: "#FFFFFF",
  rail: "#F4F5F7",
  line: "#E6E8EB",
  bubble: "#F1F2F4",
  text: "#1D1F23",
  muted: "#8A9099",
  mention: "#2563EB",
  online: "#22C55E",
  red: "#FF4A1C",
  green: "#15803D",
};
const FONT = "Inter, system-ui, -apple-system, sans-serif";

const STEP_MS = 2300;
const TYPING_MS = 1000;

const CREW = {
  monitor: { name: "Visibility Monitor", img: "auditor", anim: "auditor" },
  strategist: { name: "Strategist", img: "strategist", anim: "strategist" },
  copywriter: { name: "Copywriter", img: "copywriter", anim: "copywriter" },
  critic: { name: "Critic", img: "critic", anim: "critic" },
  site: { name: "Site Builder", img: "site", fallback: "video" },
  geo: { name: "GEO Engineer", img: "geo", fallback: "intake" },
  press: { name: "Press Agent", img: "press", anim: "press" },
  video: { name: "Video Editor", img: "video" },
  carousel: { name: "Carousel Maker", img: "copywriter" },
  human: { name: "My Guy app", img: "guy", anim: "mascot" },
};
const TEAMMATES = ["monitor", "strategist", "copywriter", "critic", "site", "geo", "press", "video", "carousel"];

function hhmm(iso) {
  return iso ? new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "America/New_York" }) : "";
}

function OasisRoomPage() {
  const fetchRoom = useServerFn(getAgentRoom);
  const { data } = useQuery({ queryKey: ["agent-room"], queryFn: () => fetchRoom(), refetchInterval: 5000 });
  const feed = useMemo(() => data?.feed || [], [data]);

  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);
  const [fast, setFast] = useState(false);
  const [run, setRun] = useState(0);
  const step = fast ? STEP_MS / 3 : STEP_MS;

  useEffect(() => {
    if (shown >= feed.length) {
      setTyping(false);
      return undefined;
    }
    setTyping(true);
    const t1 = setTimeout(() => setTyping(false), Math.min(TYPING_MS, step * 0.5));
    const t2 = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 700 : step);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [shown, feed.length, run, step]);

  const listRef = useRef(null);
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [shown, typing]);

  if (!data) return <div style={{ minHeight: "100vh", background: C.canvas }} />;

  const visible = feed.slice(0, shown);
  const next = shown < feed.length ? feed[shown] : null;
  const typingWho = typing && next ? next.who : null;
  const counts = visible.reduce((m, f) => ({ ...m, [f.who]: (m[f.who] || 0) + 1 }), {});
  const done = shown >= feed.length;

  return (
    <div style={{ fontFamily: FONT, background: C.canvas, color: C.text }} className="flex h-screen flex-col px-6 py-4">
      <div className="mb-3 shrink-0">
        <SiteNav />
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden rounded-2xl" style={{ background: C.pane, boxShadow: "0 2px 10px rgba(0,0,0,.06)" }}>
        <Rail />
        <ChatList counts={counts} typingWho={typingWho} />

        <main className="flex min-w-0 flex-1 flex-col" style={{ borderLeft: `1px solid ${C.line}`, borderRight: `1px solid ${C.line}` }}>
          <RoomHeader live={data.live} roomId={data.room_id} />
          <div className="relative min-h-0 flex-1">
            <div
              className="absolute right-6 top-3 z-10 flex items-center gap-2 rounded-lg px-3 py-1.5 text-[12px] font-semibold"
              style={{ background: "#0B0B0B", color: "#FAFAF7" }}
            >
              {data.live ? (
                <>
                  <span className="h-2 w-2 animate-pulse rounded-full" style={{ background: C.online }} /> Live from the Oasis room
                </>
              ) : (
                "Replay of the real Oasis room, Dec 11"
              )}
            </div>
            <div ref={listRef} className="h-full overflow-y-auto px-8 pb-4 pt-12">
              <AnimatePresence initial={false}>
                {visible.map((f, i) => (
                  <Message key={`${run}-${f.id}`} item={f} grouped={i > 0 && visible[i - 1].who === f.who} />
                ))}
              </AnimatePresence>
              {done && visible.length > 0 && <Outcome />}
            </div>
          </div>
          <TypingLine who={typingWho} />
          <Composer
            fast={fast}
            onFast={() => setFast((v) => !v)}
            onReplay={() => {
              setShown(0);
              setRun((r) => r + 1);
            }}
            onEnd={() => setShown(feed.length)}
          />
        </main>

        <Members typingWho={typingWho} lastWho={visible.at(-1)?.who} />
      </div>
    </div>
  );
}

function Face({ who, size = 36, live = false, radius = 10 }) {
  const c = CREW[who] || CREW.human;
  const [src, setSrc] = useState(`/crew/${c.img}.jpg`);
  const style = { width: size, height: size, objectFit: "cover", borderRadius: radius, background: "#E9EBEE", display: "block", flexShrink: 0 };
  if (live && c.anim) {
    return <video src={`/anim/${c.anim}.mp4`} poster={src} autoPlay muted loop playsInline style={style} aria-label={c.name} />;
  }
  return <img src={src} alt={c.name} style={style} onError={() => c.fallback && setSrc(`/crew/${c.fallback}.jpg`)} />;
}

function Presence({ children, size = 36 }) {
  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      {children}
      <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full" style={{ background: C.online, border: "2px solid #fff" }} />
    </span>
  );
}

function Rail() {
  const icon = (d, active) => (
    <span className="grid h-9 w-9 place-items-center rounded-lg" style={{ background: active ? "#E4E7EB" : "transparent", color: active ? C.text : C.muted }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={d} />
      </svg>
    </span>
  );
  return (
    <nav className="hidden w-14 shrink-0 flex-col items-center gap-2 py-3 md:flex" style={{ background: C.rail, borderRight: `1px solid ${C.line}` }}>
      <span className="mb-2 grid h-8 w-8 place-items-center rounded-lg text-sm font-bold text-white" style={{ background: "#1E88E5" }}>
        M
      </span>
      {icon("M3 10.5 12 3l9 7.5V21H3z", false)}
      {icon("M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z", true)}
      {icon("M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z", false)}
      <span className="mt-auto">
        <Face who="human" size={32} radius={8} />
      </span>
    </nav>
  );
}

function ChatList({ counts, typingWho }) {
  return (
    <aside className="hidden w-[240px] shrink-0 flex-col py-3 lg:flex" style={{ background: C.rail }}>
      <p className="mb-2 flex items-center justify-between px-4 text-[15px] font-semibold">
        Chat <span style={{ color: C.muted }}>+</span>
      </p>
      <div className="mx-2 mb-1 flex items-center gap-2 rounded-lg px-2 py-1.5 text-[14px] font-semibold" style={{ background: "#E4E7EB" }}>
        <span className="grid h-8 w-8 place-items-center rounded-lg" style={{ background: "#fff", color: C.muted }}>#</span>
        mt-plumbing
      </div>
      {TEAMMATES.map((k) => (
        <div key={k} className="mx-2 flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[14px]" style={{ background: typingWho === k ? "#E9ECEF" : "transparent" }}>
          <Presence size={32}>
            <Face who={k} size={32} radius={8} />
          </Presence>
          <span className="min-w-0 flex-1 truncate font-medium">{CREW[k].name}</span>
          {typingWho === k ? (
            <span className="text-[11px] font-semibold" style={{ color: C.green }}>typing…</span>
          ) : (
            counts[k] > 0 && (
              <motion.span
                key={counts[k]}
                initial={{ scale: 1.4 }}
                animate={{ scale: 1 }}
                className="rounded-full px-1.5 text-[11px] font-semibold"
                style={{ background: "#E2E5E9", color: C.text }}
              >
                {counts[k]}
              </motion.span>
            )
          )}
        </div>
      ))}
    </aside>
  );
}

function RoomHeader({ live, roomId }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 px-6" style={{ borderBottom: `1px solid ${C.line}` }}>
      <span className="grid h-7 w-7 place-items-center rounded-md text-[14px]" style={{ background: C.bubble, color: C.muted }}>#</span>
      <span className="text-[16px] font-semibold">mt-plumbing</span>
      <span className="text-[13px]" style={{ color: C.muted }}>
        M&amp;T Plumbing &amp; Heating · 120 E 13th St · since 1946
      </span>
      <span className="ml-auto flex items-center gap-1.5 rounded-md px-2 py-1 text-[13px]" style={{ border: `1px solid ${C.line}` }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
        </svg>
        10
      </span>
      <a
        href={`https://joinoasis.com/rooms/${roomId}`}
        target="_blank"
        rel="noreferrer"
        className="rounded-md px-3 py-1 text-[13px] font-medium"
        style={{ border: `1px solid ${C.line}`, color: C.text }}
      >
        {live ? "Open in Oasis ↗" : "Open the real room ↗"}
      </a>
    </header>
  );
}

function Mention({ k }) {
  return <span style={{ color: C.mention, fontWeight: 500 }}>@{(CREW[k] || CREW.human).name} </span>;
}

function Message({ item, grouped }) {
  const c = CREW[item.who] || CREW.human;
  const text = cleanText(item);
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 26 }}
      className={`flex items-end gap-3 ${grouped ? "mt-1.5" : "mt-5"}`}
    >
      <span className="w-9 shrink-0">{!grouped && <Face who={item.who} size={36} />}</span>
      <div className="min-w-0 max-w-[760px]">
        {!grouped && (
          <p className="mb-1 text-[13px]">
            <span className="font-semibold">{item.who === "human" ? item.name : c.name}</span>
            <span className="ml-2" style={{ color: C.muted }}>{hhmm(item.at)}</span>
          </p>
        )}
        <div className="rounded-2xl px-3.5 py-2 text-[14px] leading-[1.45]" style={{ background: C.bubble }}>
          {item.who === "human" && item.to.map((k) => <Mention key={k} k={k} />)}
          {text}
          {item.who !== "human" && item.to.length > 0 && (
            <span>
              {" "}
              {item.to.map((k) => (
                <Mention key={k} k={k} />
              ))}
            </span>
          )}
          {item.card && <Card card={item.card} />}
        </div>
        {item.card?.type === "verdict" && (
          <p className="mt-1 flex items-center gap-1.5 text-[12px]" style={{ color: C.muted }}>
            <Face who="critic" size={18} radius={5} /> 1 reply
          </p>
        )}
      </div>
    </motion.div>
  );
}

function Card({ card }) {
  if (card.type === "baseline") {
    return (
      <span className="mt-1.5 flex flex-wrap items-baseline gap-2">
        <span className="text-[22px] font-bold" style={{ color: C.red }}>{card.named_in} of {card.tested}</span>
        <span style={{ color: C.muted }}>AI answers name M&amp;T · named instead: {card.instead.join(", ")}</span>
      </span>
    );
  }
  if (card.type === "strategy") {
    return (
      <span className="mt-1.5 block border-l-[3px] pl-3 font-semibold" style={{ borderColor: "#FF7AC6" }}>
        “{card.core_message}”
      </span>
    );
  }
  if (card.type === "drafts") {
    return (
      <span className="mt-1.5 flex flex-wrap gap-1.5">
        {card.titles.map((t) => (
          <span key={t} className="rounded-md px-2 py-0.5 text-[12px]" style={{ background: "#fff", border: `1px solid ${C.line}` }}>
            📄 {t}
          </span>
        ))}
      </span>
    );
  }
  if (card.type === "verdict") {
    return (
      <span className="mt-1.5 flex flex-wrap items-center gap-2">
        <span className="relative inline-block h-2 w-36 rounded-full" style={{ background: "#DADDE1" }}>
          <motion.span
            className="absolute left-0 top-0 h-2 rounded-full"
            style={{ background: card.pass ? C.green : C.red }}
            initial={{ width: 0 }}
            animate={{ width: `${card.score}%` }}
            transition={{ duration: 0.8 }}
          />
          <span className="absolute top-[-3px] h-[14px] w-[2px]" style={{ left: "70%", background: C.text }} />
        </span>
        <span className="font-bold" style={{ color: card.pass ? C.green : C.red }}>
          {card.score}/100 · {card.pass ? "PASSED" : "SENT BACK"}
        </span>
      </span>
    );
  }
  return null;
}

function TypingLine({ who }) {
  return (
    <div className="flex h-7 shrink-0 items-center gap-2 px-8 text-[13px]" style={{ color: C.muted }}>
      {who && (
        <>
          <span className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: C.muted }}
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
              />
            ))}
          </span>
          {(CREW[who] || CREW.human).name} is typing…
        </>
      )}
    </div>
  );
}

function Composer({ fast, onFast, onReplay, onEnd }) {
  const btn = "rounded-md px-2.5 py-1 text-[12px] font-medium";
  return (
    <div className="mx-6 mb-4 shrink-0 rounded-xl px-4 py-2.5" style={{ border: `1px solid ${C.line}` }}>
      <p className="text-[14px]" style={{ color: C.muted }}>Send something to mt-plumbing…</p>
      <div className="mt-2 flex items-center gap-3" style={{ color: C.muted }}>
        <span className="text-[14px]">@</span>
        <span className="text-[14px]">📎</span>
        <span className="text-[14px]">☺</span>
        <span className="ml-auto flex items-center gap-2">
          <button type="button" onClick={onFast} className={btn} style={{ border: `1px solid ${C.line}`, color: C.text }}>
            {fast ? "Normal speed" : "Speed ×3"}
          </button>
          <button type="button" onClick={onEnd} className={btn} style={{ border: `1px solid ${C.line}`, color: C.text }}>
            Skip to end
          </button>
          <button type="button" onClick={onReplay} className={btn} style={{ background: "#0B0B0B", color: "#FAFAF7" }}>
            ↺ Replay
          </button>
        </span>
      </div>
    </div>
  );
}

function Members({ typingWho, lastWho }) {
  return (
    <aside className="hidden w-[250px] shrink-0 flex-col px-4 py-3 xl:flex">
      <p className="mb-3 rounded-lg px-3 py-1.5 text-[14px] font-medium" style={{ background: C.bubble }}>Members</p>
      <p className="mb-1.5 text-[12px]" style={{ color: C.muted }}>Teammates 9</p>
      {TEAMMATES.map((k) => {
        const busy = typingWho === k;
        return (
          <div key={k} className="flex items-center gap-2.5 py-1.5 text-[14px]">
            <Presence size={30}>
              <Face who={k} size={30} radius={15} live={busy} />
            </Presence>
            <span className="flex-1 truncate">{CREW[k].name}</span>
            {busy ? (
              <span className="text-[11px] font-semibold" style={{ color: C.green }}>working</span>
            ) : (
              lastWho === k && <span className="text-[11px]" style={{ color: C.muted }}>just posted</span>
            )}
          </div>
        );
      })}
      <p className="mb-1.5 mt-4 text-[12px]" style={{ color: C.muted }}>People 1</p>
      <div className="flex items-center gap-2.5 py-1.5 text-[14px]">
        <Presence size={30}>
          <span className="grid h-[30px] w-[30px] place-items-center rounded-full text-[13px] font-semibold text-white" style={{ background: "#16A34A" }}>
            M
          </span>
        </Presence>
        M&amp;T owner <span className="text-[11px]" style={{ color: C.muted }}>on the call</span>
      </div>
    </aside>
  );
}

function Outcome() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="mt-6 flex items-center gap-4 rounded-2xl p-4"
      style={{ background: "#FFF1B8" }}
    >
      <Face who="human" size={52} live radius={14} />
      <div>
        <p className="text-[16px] font-semibold leading-snug">
          Nothing invented goes live. What's missing is the owner's own words, so your guy calls him.
        </p>
        <span className="mt-2 inline-block rounded-full px-3 py-1 text-[13px] font-semibold text-white" style={{ background: C.red }}>
          Your guy is calling M&amp;T →
        </span>
      </div>
    </motion.div>
  );
}

// Mentions come out of the feed as `to`; drop what was left of them in the text,
// and any raw @[Name](kind:id) the shaper did not resolve.
function cleanText(item) {
  let t = (item.text || "")
    .replace(/^\[My Guy app\]\s*/, "")
    // @[Name](human:id) and [label](https://…), closed or cut off mid-link.
    .replace(/(@?)\[([^\]]+)\]\((?:human|user|agent|https?):[^)\s]*\)?/g, "$1$2")
    .trim()
    .replace(/( to)\s+[A-Z][a-z]{0,2}\.?$/, "$1");
  if (item.who === "human" && /baseline here/i.test(t)) {
    t = "New business signed up: M&T Plumbing & Heating, 120 E 13th St, family firm since 1946. Post the baseline, then the team runs the full chain. Public facts only until the owner's call.";
  }
  t = t.charAt(0).toUpperCase() + t.slice(1);
  return t.length > 340 ? `${t.slice(0, 340).replace(/\s+\S*$/, "")}…` : t;
}
