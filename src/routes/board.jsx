// Owner board (owner: Mars). The bento page the owner gets by text: everything the
// crew did for the business, on one screen. The Brain decided the message, the
// Studio turned it into a site, AI files, press pitches and an Instagram carousel,
// the Critic gated every piece. All numbers come from the real M&T run in Oasis
// (room mt-plumbing, Dec 11); live data replaces the recording when the secrets are set.
// Layout follows docs/OWNER-BOARD-SPEC.md (bento grid, plush crew, Guy Line on top).
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import { getAgentRoom } from "@/lib/agent-room-fns";
import { PITCHES, PRESS_REVIEW, OWNER_CONFIRMS } from "@/lib/press";
import carouselSnap from "@/lib/carousel-snapshot.json";
import studio from "@/lib/studio-pack.json";

export const Route = createFileRoute("/board")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Your board — M&T Plumbing & Heating · My Guy" },
      { name: "robots", content: "noindex" },
    ],
    links: [
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap" },
    ],
  }),
  component: BoardPage,
});

const INK = "#0B0B0B";
const PAPER = "#FAFAF7";
const LINE = "#E2E2DC";
const MUTED = "#6B6B66";
const RED = "#FF4A1C";
const GREEN = "#7ED957";
const SANS = "Geist, Inter, system-ui, sans-serif";
const MONO = "'Geist Mono', ui-monospace, monospace";

function BoardPage() {
  const fetchRoom = useServerFn(getAgentRoom);
  const { data: room } = useQuery({ queryKey: ["agent-room"], queryFn: () => fetchRoom(), refetchInterval: 10000 });
  const base = room?.baseline;
  const feed = room?.feed || [];
  const verdicts = feed.filter((f) => f.card?.type === "verdict");
  const carousel = carouselSnap.carousel || {};
  const slides = carousel.slides || [];

  return (
    <div style={{ fontFamily: SANS, background: PAPER, color: INK }} className="min-h-screen">
      <header className="sticky top-0 z-20 border-b" style={{ background: "rgba(250,250,247,0.92)", borderColor: LINE, backdropFilter: "blur(8px)" }}>
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <img src="/brand/logo.png" alt="" className="h-8 w-8" onError={(e) => (e.currentTarget.style.display = "none")} />
            <span className="text-lg font-bold tracking-tight">My Guy</span>
          </div>
          <div className="text-right">
            <p className="font-semibold">M&amp;T Plumbing &amp; Heating</p>
            <p style={{ color: MUTED }} className="text-xs">Plumber · Union Square, Manhattan · since 1946</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-6 pb-20 pt-6">
        <GuyLine />

        <p style={{ fontFamily: MONO, color: MUTED }} className="mb-3 mt-8 text-[11px] tracking-[0.08em]">
          EVERYTHING YOUR CREW DID · {room?.live ? "LIVE FROM OASIS" : "FROM THE OASIS RUN, DEC 11"}
        </p>

        <div className="grid auto-rows-[200px] grid-flow-row-dense grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-6">
          {/* AI visibility (L) */}
          <Tile size="L" tag="AI VISIBILITY" plush="auditor" delay={0}>
            <p className="text-sm" style={{ color: MUTED }}>When customers ask ChatGPT and Perplexity</p>
            <p className="mt-2 text-[72px] font-bold leading-none" style={{ color: RED, letterSpacing: "-0.05em" }}>
              {base ? `${base.named_in}/${base.tested}` : "0/5"}
            </p>
            <p className="mt-1 text-[15px] font-medium">answers name you today</p>
            <div className="mt-4 space-y-2 pr-36">
              {(base?.answers || []).slice(0, 4).map((a) => (
                <p key={a.question} className="flex gap-2 text-[13px] leading-snug">
                  <span style={{ color: a.named ? GREEN : RED }}>{a.named ? "✓" : "✗"}</span>
                  <span>{a.question}</span>
                </p>
              ))}
            </div>
          </Tile>

          {/* Who AI names instead (M) */}
          <Tile size="M" tag="AI VISIBILITY" plush="strategist" delay={1}>
            <p className="text-[18px] font-semibold">Who AI names instead</p>
            <div className="mt-3 space-y-2 pr-28">
              {(base?.competitors || []).slice(0, 3).map((c) => (
                <div key={c.name} className="flex items-center gap-2 text-[13px]">
                  <span className="w-40 truncate">{c.name}</span>
                  <span className="h-2 rounded-full" style={{ width: `${(c.answers / (base?.tested || 5)) * 120}px`, background: INK }} />
                  <span style={{ fontFamily: MONO }}>{c.answers}/{base?.tested || 5}</span>
                </div>
              ))}
              <div className="flex items-center gap-2 text-[13px]">
                <span className="w-40 font-semibold">You</span>
                <span className="h-2 w-1 rounded-full" style={{ background: RED }} />
                <span style={{ fontFamily: MONO, color: RED }}>0/{base?.tested || 5}</span>
              </div>
            </div>
          </Tile>

          {/* Website (L) */}
          <Tile size="L" tag="WEBSITE · BUILT ON BASE44" plush="site" delay={2} status={studio.site.critic.decision === "pass" ? "live" : "working"}>
            <p className="text-[18px] font-semibold">Your new site</p>
            <a href={studio.site.editor_url} target="_blank" rel="noreferrer" className="mt-3 block overflow-hidden rounded-xl border pr-0" style={{ borderColor: LINE }}>
              <img src="/board/site.jpg" alt="M&T site built by Base44" className="h-[230px] w-full object-cover object-left-top" />
            </a>
            <p className="mt-3 pr-36 text-[13px] leading-snug" style={{ color: MUTED }}>
              Built by Base44 from the Site Builder&apos;s brief. Critic: {studio.site.critic.score}/100, waits for your own words from the call.
            </p>
          </Tile>

          {/* Agent room (M) */}
          <Tile size="M" tag="AGENT ROOM · OASIS" plush="critic" delay={3}>
            <p className="text-[18px] font-semibold">Your crew talked it through</p>
            <p className="mt-1 text-[13px]" style={{ color: MUTED }}>
              {feed.filter((f) => f.who !== "human").length} messages · {verdicts.length} Critic verdicts · nothing invented goes live
            </p>
            <div className="mt-3 flex -space-x-2">
              {["auditor", "strategist", "copywriter", "critic", "site", "geo", "press", "video"].map((k) => (
                <img key={k} src={`/crew/${k}.jpg`} alt="" className="h-10 w-10 rounded-full border-2 object-cover" style={{ borderColor: "#fff" }} />
              ))}
            </div>
            <Link to="/team" className="mt-3 inline-block text-[13px] font-semibold underline underline-offset-4">Watch them work →</Link>
          </Tile>

          {/* GEO pack (M) */}
          <Tile size="M" tag="GET CITED BY AI" plush="geo" delay={4} status="live">
            <p className="text-[18px] font-semibold">AI can now read you</p>
            <ul className="mt-2 space-y-1 pr-28 text-[13px]">
              {studio.geo.files.map((f) => (
                <li key={f}>✓ {f}</li>
              ))}
            </ul>
            <p className="mt-2 text-[12px]" style={{ color: MUTED }}>Critic {studio.geo.critic.score}/100 · passed</p>
          </Tile>

          {/* Where AI should find you (M) */}
          <Tile size="M" tag="CITATIONS" plush={null} delay={5}>
            <p className="text-[18px] font-semibold">Where AI must find you</p>
            <ol className="mt-2 space-y-1 text-[12.5px] leading-snug">
              {studio.geo.citation_plan.map((c, i) => (
                <li key={c.target} className="truncate">
                  <span style={{ fontFamily: MONO, color: MUTED }}>{i + 1}.</span> {shortTarget(c.target)}
                </li>
              ))}
            </ol>
          </Tile>

          {/* Press (L) */}
          <Tile size="L" tag="LOCAL PRESS" plush="press" delay={6}>
            <p className="text-[18px] font-semibold">5 local outlets, 5 pitches</p>
            <p className="mt-1 pr-36 text-[13px]" style={{ color: MUTED }}>
              Angle: {PRESS_REVIEW.story_angle.split("?")[0]}?
            </p>
            <ul className="mt-3 space-y-2 pr-36">
              {PITCHES.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 text-[13px]">
                  <span className="font-medium">{p.outlet}</span>
                  <span style={{ fontFamily: MONO, background: "#FFF1B8" }} className="rounded-full px-2 py-0.5 text-[10px]">
                    WAITS FOR YOUR OK
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 pr-36 text-[12px]" style={{ color: MUTED }}>
              Critic {PRESS_REVIEW.critic.percent}/100 · nothing sent until you say yes · {OWNER_CONFIRMS.length} things to confirm on the call
            </p>
          </Tile>

          {/* Instagram carousel (L) */}
          <Tile size="L" tag="INSTAGRAM · CAROUSEL MAKER" plush="copywriter" delay={7}>
            <p className="text-[18px] font-semibold">Your first carousel</p>
            <p className="mt-1 text-[13px]" style={{ color: MUTED }}>{carousel.pattern || "Carousel"} · {slides.length} slides</p>
            <div className="mt-3 flex gap-2 pr-28">
              {slides.slice(0, 3).map((s, i) => (
                <div key={i} className="relative h-[200px] w-[150px] shrink-0 overflow-hidden rounded-lg" style={{ background: INK }}>
                  {s.photo && <img src={`/carousel/${s.photo}.jpg`} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />}
                  <p className="absolute bottom-2 left-2 right-2 text-[13px] font-bold leading-tight text-white">{s.headline}</p>
                </div>
              ))}
            </div>
            <Link to="/carousel" className="mt-3 inline-block text-[13px] font-semibold underline underline-offset-4">See all slides →</Link>
          </Tile>

          {/* Video Editor (M) */}
          <Tile size="M" tag="VIDEO · VIDEO EDITOR" plush="video" delay={8} status="working">
            <p className="text-[18px] font-semibold">Your first clip</p>
            <p className="mt-2 pr-28 text-[13px] leading-snug">
              Text your guy a 1-minute phone video of a job. The Video Editor cuts it into a 15-30 s vertical clip with captions in your own words.
            </p>
            <p className="mt-2 text-[12px]" style={{ color: MUTED }}>Waits for your video</p>
          </Tile>

          {/* What's next (M) */}
          <Tile size="M" tag="NEXT STEP" plush="intake" delay={9} status="working">
            <p className="text-[18px] font-semibold">One call unlocks the rest</p>
            <p className="mt-2 pr-28 text-[13px] leading-snug">
              Your site, press pitches and posts wait for 3 things only you have: a story from the trade, a quote in your words, and a photo of your work.
            </p>
          </Tile>
        </div>
      </main>
    </div>
  );
}

function GuyLine() {
  return (
    <section className="grid gap-6 rounded-[24px] p-6 md:grid-cols-[1fr_320px]" style={{ background: INK, color: PAPER }}>
      <div className="flex items-center gap-5">
        <img src="/crew/transparent/guy.png" alt="Your guy" className="h-36 w-36 object-contain" onError={(e) => (e.currentTarget.src = "/crew/guy.jpg")} />
        <div>
          <p style={{ fontFamily: MONO, color: RED }} className="text-xs tracking-[0.1em]">YOUR GUY</p>
          <p className="mt-1 text-[34px] font-bold leading-tight" style={{ letterSpacing: "-0.03em" }}>
            You talk. Your crew does the marketing.
          </p>
          <p className="mt-2 text-[15px]" style={{ color: "#BDBDB6" }}>
            He calls you, you tell him about the job, you text him photos. Nothing goes out without your yes.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a href="sms:" className="rounded-full px-5 py-3 text-sm font-semibold" style={{ background: RED, color: "#fff" }}>Text your guy</a>
            <a href="tel:" className="rounded-full border px-5 py-3 text-sm font-semibold" style={{ borderColor: "#555" }}>Call your guy</a>
          </div>
        </div>
      </div>
      <div className="rounded-[28px] border p-4" style={{ borderColor: "#333", background: "#151515" }}>
        <p style={{ fontFamily: MONO, color: "#8A8A84" }} className="mb-3 text-[10px] tracking-[0.08em]">HOW IT WORKS</p>
        {[
          ["intake", "Your guy calls you", "5 minutes about your work"],
          ["auditor", "The Brain decides the message", "what AI says, who to talk to"],
          ["site", "The Studio makes it real", "site, AI files, press, posts"],
          ["critic", "The Critic checks every piece", "under 70, it goes back"],
        ].map(([img, t, s]) => (
          <div key={t} className="mb-2 flex items-center gap-3 rounded-2xl p-2" style={{ background: "#1E1E1E" }}>
            <img src={`/crew/${img}.jpg`} alt="" className="h-9 w-9 rounded-full object-cover" />
            <div>
              <p className="text-[13px] font-semibold">{t}</p>
              <p className="text-[11px]" style={{ color: "#8A8A84" }}>{s}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const SPAN = { L: "col-span-2 row-span-2", M: "col-span-2 row-span-1", S: "col-span-1 row-span-1" };
const PLUSH = { L: 150, M: 110, S: 80 };

function Tile({ size, tag, plush, children, delay = 0, status = "live" }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay * 0.05 }}
      whileHover={{ y: -2 }}
      className={`relative overflow-hidden rounded-[20px] border bg-white p-5 ${SPAN[size]}`}
      style={{ borderColor: LINE }}
    >
      <div className="flex items-center justify-between">
        <span style={{ fontFamily: MONO, color: MUTED }} className="text-[10.5px] tracking-[0.08em]">{tag}</span>
        <span
          className={`h-2.5 w-2.5 rounded-full ${status === "working" ? "animate-pulse" : ""}`}
          style={{ background: status === "working" ? RED : GREEN }}
          title={status === "working" ? "Your guy is on it" : "Done"}
        />
      </div>
      <div className="mt-2">{children}</div>
      {plush && (
        <img
          src={`/crew/transparent/${plush}.png`}
          alt=""
          className="pointer-events-none absolute -bottom-2 -right-2 object-contain"
          style={{ width: PLUSH[size], height: PLUSH[size] }}
          onError={(e) => (e.currentTarget.style.display = "none")}
        />
      )}
    </motion.article>
  );
}

function shortTarget(t) {
  if (t.includes("mtplumbing.com/about")) return "Your About page";
  if (t.includes("data.cityofnewyork.us")) return "NYC plumbing permit record";
  if (t.startsWith("BuildNYC")) return "BuildNYC property record";
  return t;
}
