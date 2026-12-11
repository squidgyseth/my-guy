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
import { getBoardData } from "@/lib/board-fns";
import { PITCHES, PRESS_REVIEW, OWNER_CONFIRMS } from "@/lib/press";
import carouselSnap from "@/lib/carousel-snapshot.json";
import studio from "@/lib/studio-pack.json";
import { useAuth } from "@/lib/AuthContext";
import ResetDemoButton from "@/components/admin/ResetDemoButton";
import { SiteNav } from "@/components/crew/SiteNav";

export const Route = createFileRoute("/board")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Your board — M&T Plumbing & Heating · My Guy" },
      { name: "robots", content: "noindex" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap",
      },
    ],
  }),
  component: BoardPage,
});

const INK = "#0B0B0B";
const PAPER = "#F9F8F6";
const ALT = "#F2F0EB";
const LINE = "#E6E3DC";
const MUTED = "#3D3D3A";
const RED = "#EE5A2C";
const GREEN = "#3F7D33";
const SANS = "Inter, system-ui, sans-serif";
const HEAD = "'Bricolage Grotesque', Inter, system-ui, sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, monospace";

function BoardPage() {
  const { user } = useAuth();
  const fetchRoom = useServerFn(getAgentRoom);
  const { data: room } = useQuery({ queryKey: ["agent-room"], queryFn: () => fetchRoom(), refetchInterval: 10000 });
  // The real M&T records, polled every 3s so the tiles fill in during a call.
  const fetchBoard = useServerFn(getBoardData);
  const { data: live } = useQuery({ queryKey: ["board"], queryFn: () => fetchBoard(), refetchInterval: 3000 });
  // Live only: after a reset the board shows the next-up state, never the recorded run.
  const feed = room?.live ? room.feed || [] : [];
  const verdicts = feed.filter((f) => f.card?.type === "verdict");
  const carousel = carouselSnap.carousel || {};
  const slides = carousel.slides || [];

  // Real records only: after a reset the board shows the next-up state, never the recorded run.
  const tested = live?.visibility?.tested || 0;
  const namedIn = live?.visibility?.named_in || 0;
  const answers = live?.visibility?.answers?.length
    ? live.visibility.answers
    : (live?.questions || []).map((question) => ({ question, named: null }));
  const competitors = live?.visibility?.competitors || [];
  const listings = live?.presence?.listings || [];
  const gaps = live?.presence?.gaps || [];
  const pages = live?.pages || [];
  // Skip voicemail system lines so the board shows the last real exchange.
  const lastMessage = live?.messages?.find((message) => !/^the user attempted/i.test(message.body || "")) || null;
  const lastCall = live?.last_call || null;
  const score = tested ? `${namedIn}/${tested}` : null;

  return (
    <div style={{ fontFamily: SANS, background: PAPER, color: INK }} className="min-h-screen">
      <header className="sticky top-0 z-20 border-b" style={{ background: "rgba(250,250,247,0.92)", borderColor: LINE, backdropFilter: "blur(8px)" }}>
        <div className="mx-auto max-w-[1400px] px-6 pt-3">
          <SiteNav />
        </div>
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <img src="/brand/logo.png" alt="" className="h-8 w-8" onError={(e) => (e.currentTarget.style.display = "none")} />
            <span className="text-lg font-bold tracking-tight">My Guy</span>
          </div>
          <div className="flex items-center gap-3">
            {user?.role === "admin" && <ResetDemoButton />}
            <div className="text-right">
              <p className="text-sm font-bold sm:text-base">M&amp;T Plumbing &amp; Heating</p>
              <p style={{ color: MUTED, fontFamily: MONO }} className="text-[10px] uppercase tracking-[0.08em]">Plumber · Union Square · since 1946</p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-6 pb-20 pt-6">
        <GuyLine last={lastMessage || (lastCall?.summary ? { channel: "call", body: lastCall.summary } : null)} />

        <h1
          style={{ fontFamily: HEAD, letterSpacing: "-0.045em", lineHeight: 0.95 }}
          className="mt-9 text-[36px] font-extrabold sm:text-[52px] lg:text-[64px]"
        >
          {tested ? `Your guy got you named in ${namedIn} of ${tested} AI answers` : "Your guy is getting you named in AI answers"}
          <span style={{ color: RED }}>.</span>
        </h1>

        <p style={{ fontFamily: MONO, color: MUTED }} className="mb-3 mt-7 text-[11px] uppercase tracking-[0.14em]">
          EVERYTHING YOUR CREW DID · {room?.live ? "LIVE FROM OASIS" : "YOUR GUY IS ON IT"}
        </p>

        <div className="grid auto-rows-[200px] grid-flow-row-dense grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-6">
          {/* AI visibility (L) */}
          <Tile size="L" tag="AI VISIBILITY" plush="auditor" delay={0} status={tested ? "live" : "working"}>
            <p className="text-sm" style={{ color: MUTED }}>When customers ask ChatGPT and Perplexity</p>
            {score ? (
              <>
                <p className="mt-2 text-[72px] font-bold leading-none" style={{ color: RED, letterSpacing: "-0.05em" }}>
                  {score}
                </p>
                <p className="mt-1 text-[15px] font-medium">answers name you today</p>
              </>
            ) : (
              <p className="mt-2 pr-36 text-[15px] font-medium leading-snug">
                Your guy is on it. He asks AI the questions your customers ask, then shows you what came back.
              </p>
            )}
            <div className="mt-4 space-y-2 pr-36">
              {answers.length === 0 && (
                <p className="text-[13px] leading-snug" style={{ color: MUTED }}>
                  No questions yet — the scan sets them, then the checks run.
                </p>
              )}
              {answers.slice(0, 4).map((a) => (
                <p key={a.question} className="flex gap-2 text-[13px] leading-snug">
                  <span style={{ color: a.named === true ? GREEN : a.named === false ? RED : MUTED }}>
                    {a.named === true ? "✓" : a.named === false ? "✗" : "·"}
                  </span>
                  <span>{a.question}</span>
                </p>
              ))}
            </div>
          </Tile>

          {/* Who AI names instead (M) */}
          <Tile size="M" tag="AI VISIBILITY" plush="strategist" delay={1} status={competitors.length ? "live" : "working"}>
            <p className="text-[18px] font-semibold">Who AI names instead</p>
            {competitors.length === 0 ? (
              <p className="mt-3 pr-28 text-[13px] leading-snug" style={{ color: MUTED }}>
                Your guy is on it. Who AI names instead lands with the first check.
              </p>
            ) : (
            <div className="mt-3 space-y-2 pr-28">
              {competitors.slice(0, 3).map((c) => (
                <div key={c.name} className="flex items-center gap-2 text-[13px]">
                  <span className="w-40 truncate">{c.name}</span>
                  <span className="h-2 rounded-full" style={{ width: `${(c.answers / (tested || 5)) * 120}px`, background: INK }} />
                  <span style={{ fontFamily: MONO }}>{c.answers}/{tested || 5}</span>
                </div>
              ))}
              <div className="flex items-center gap-2 text-[13px]">
                <span className="w-40 font-semibold">You</span>
                <span className="h-2 rounded-full" style={{ width: `${(namedIn / (tested || 5)) * 120}px`, background: RED }} />
                <span style={{ fontFamily: MONO, color: RED }}>{namedIn}/{tested}</span>
              </div>
            </div>
            )}
          </Tile>

          {/* Website (L) */}
          <Tile size="L" tag="WEBSITE · BUILT ON BASE44" plush="site" delay={2} status={studio.site.critic.decision === "pass" ? "live" : "working"}>
            <p className="text-[18px] font-semibold">Your new site</p>
            <a href={studio.site.editor_url} target="_blank" rel="noreferrer" className="mt-3 block overflow-hidden rounded-xl border pr-0" style={{ borderColor: LINE }}>
              <img src="/board/site.jpg" alt="M&T site built by Base44" className="h-[230px] w-full object-cover object-left-top" />
            </a>
            <div className="mt-3 space-y-1 pr-36 text-[13px] leading-snug" style={{ color: MUTED }}>
              <p>
                {live?.business?.site_mode === "blog"
                  ? "Blog beside their own site"
                  : live?.business?.site_mode === "full_site"
                    ? "Full site, built by Base44"
                    : "Built by Base44 from the Site Builder's brief"}
                {" · "}
                {live?.published || 0} page{(live?.published || 0) === 1 ? "" : "s"} live
              </p>
              {pages.slice(0, 3).map((page) => (
                <p key={page.title} className="truncate">
                  {page.status === "published" ? "✓" : "·"} {page.title}
                  {page.critic_score !== null ? ` — Critic ${page.critic_score}/100` : ""}
                </p>
              ))}
              {pages.length === 0 && <p>Critic {studio.site.critic.score}/100, waits for your own words from the call.</p>}
            </div>
          </Tile>

          {/* Agent room (M) */}
          <Tile size="M" tag="AGENT ROOM · OASIS" plush="critic" delay={3}>
            <p className="text-[18px] font-semibold">Your crew talked it through</p>
            <p className="mt-1 text-[13px]" style={{ color: MUTED }}>
              {feed.length
                ? `${feed.filter((f) => f.who !== "human").length} messages · ${verdicts.length} Critic verdicts · nothing invented goes live`
                : "Your guy is on it. The room wakes up when the work starts."}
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
          <Tile size="M" tag="CITATIONS" plush={null} delay={5} status={listings.length ? "live" : "working"}>
            <p className="text-[18px] font-semibold">Where AI must find you</p>
            {listings.length === 0 ? (
              <p className="mt-2 text-[12.5px] leading-snug" style={{ color: MUTED }}>
                Your guy is on it. He maps every place AI reads once the scan comes back.
              </p>
            ) : (
              <ol className="mt-2 space-y-1 text-[12.5px] leading-snug">
                {listings.map((listing, i) => (
                  <li key={listing.url || listing.site} className="truncate">
                    <span style={{ fontFamily: MONO, color: MUTED }}>{i + 1}.</span> {listing.site}
                  </li>
                ))}
              </ol>
            )}
            {gaps[0] && (
              <p className="mt-2 text-[12px]" style={{ color: MUTED }}>
                Gap: {gaps[0]}
              </p>
            )}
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
          <Tile size="L" tag="VIDEO · VIDEO EDITOR" plush={null} delay={8} status="working">
            <p className="text-[18px] font-semibold">Your first clip</p>
            <div className="mt-3 flex gap-4">
              <video src="/video/mt-promo.mp4" autoPlay muted loop playsInline controls className="h-[300px] w-[169px] shrink-0 rounded-xl object-cover" style={{ background: INK }} />
              <div className="text-[13px] leading-snug">
                <p>13 s vertical clip for Instagram and TikTok: &ldquo;Same leak, back again?&rdquo;, the family firm since 1946, 120 East 13th Street.</p>
                <p className="mt-2" style={{ color: MUTED }}>Stock footage for now. Text your guy a phone video of a real job and the Video Editor cuts it with captions in your own words.</p>
                <p style={{ fontFamily: MONO, background: "#FFF1B8" }} className="mt-3 inline-block rounded-full px-2 py-0.5 text-[10px]">DRAFT · WAITING FOR YOUR OK</p>
              </div>
            </div>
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

function GuyLine({ last }) {
  return (
    <section
      className="grid gap-6 rounded-[28px] border bg-white p-5 sm:p-6 md:grid-cols-[1fr_320px]"
      style={{ borderColor: LINE, color: INK }}
    >
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <img
          src="/crew/transparent/guy.png"
          alt="Your guy"
          className="h-32 w-32 shrink-0 object-contain sm:h-40 sm:w-40"
          onError={(e) => (e.currentTarget.src = "/crew/guy.jpg")}
        />
        <div>
          <p style={{ fontFamily: MONO, color: MUTED }} className="text-[10px] uppercase tracking-[0.18em]">
            MY GUY · INTAKE &amp; FIELD NOTES
          </p>
          <p style={{ fontFamily: HEAD, letterSpacing: "-0.045em", lineHeight: 0.95 }} className="mt-2 text-[28px] font-extrabold sm:text-[34px]">
            You talk. Your crew does the marketing<span style={{ color: RED }}>.</span>
          </p>
          <p className="mt-3 text-[15px] leading-relaxed" style={{ color: MUTED }}>
            He calls you, you tell him about the job, you text him photos. Nothing goes out without your yes.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a href="sms:" className="rounded-full px-5 py-3 text-sm font-bold" style={{ background: RED, color: INK }}>Text your guy ↗</a>
            <a href="tel:" className="rounded-full px-5 py-3 text-sm font-bold" style={{ background: INK, color: "#fff" }}>Call your guy ↗</a>
          </div>
          {last && (
            <p className="mt-3 line-clamp-2 max-w-full text-[12px]" style={{ color: MUTED }}>
              Last {last.channel === "voice" || last.channel === "call" ? "call" : String(last.channel || "text").toUpperCase()}: “{last.body}”
            </p>
          )}
        </div>
      </div>
      <div className="rounded-[24px] p-4" style={{ background: ALT }}>
        <p style={{ fontFamily: MONO, color: MUTED }} className="mb-3 text-[10px] uppercase tracking-[0.18em]">HOW IT WORKS</p>
        {[
          ["intake", "Your guy calls you", "5 minutes about your work"],
          ["auditor", "The Brain decides the message", "what AI says, who to talk to"],
          ["site", "The Studio makes it real", "site, AI files, press, posts"],
          ["critic", "The Critic checks every piece", "under 70, it goes back"],
        ].map(([img, t, s]) => (
          <div key={t} className="mb-2 flex items-center gap-3 rounded-2xl bg-white p-2">
            <img src={`/crew/transparent/${img}.png`} alt="" className="h-10 w-10 object-contain" onError={(e) => (e.currentTarget.src = `/crew/${img}.jpg`)} />
            <div>
              <p className="text-[13px] font-semibold">{t}</p>
              <p className="text-[11px]" style={{ color: MUTED }}>{s}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const SPAN = { L: "col-span-2 row-span-2", M: "col-span-2 row-span-1", S: "col-span-1 row-span-1" };
const PLUSH = { L: 150, M: 110, S: 80 };

// Pastel tile colour by owning agent: auditor blue, caller yellow,
// strategist pink, copywriter lilac, critic grey.
const TILE_BG = {
  auditor: "#B3C8F6",
  geo: "#B3C8F6",
  strategist: "#F2AECB",
  press: "#F2AECB",
  copywriter: "#CCBDF6",
  site: "#CCBDF6",
  critic: "#E2E1DD",
  video: "#F8DA7A",
  intake: "#F8DA7A",
};

function Tile({ size, tag, plush, children, delay = 0, status = "live" }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay * 0.05 }}
      whileHover={{ y: -2 }}
      className={`relative overflow-hidden rounded-[24px] p-5 ${SPAN[size]}`}
      style={{ background: TILE_BG[plush] || "#FFFFFF" }}
    >
      <div className="flex items-center justify-between">
        <span style={{ fontFamily: MONO, color: MUTED }} className="text-[10px] uppercase tracking-[0.14em]">{tag}</span>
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