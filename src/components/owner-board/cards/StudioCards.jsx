// Studio cards for the owner board: what the Studio made from the Brain's message.
// Real data only (press pitches, Base44 site, GEO pack, carousel, clip).
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import CardShell from "@/components/owner-board/CardShell";
import { PITCHES, PRESS_REVIEW } from "@/lib/press";
import studio from "@/lib/studio-pack.json";
import carouselSnap from "@/lib/carousel-snapshot.json";

function Plush({ name, size = 120 }) {
  return (
    <img
      src={`/crew/transparent/${name}.png`}
      alt=""
      className="pointer-events-none absolute -bottom-2 -right-2 object-contain"
      style={{ width: size, height: size }}
    />
  );
}

const Pill = ({ children, className = "bg-sun text-ink" }) => (
  <span className={`eyebrow-sm shrink-0 rounded-full px-2 py-0.5 text-[9.5px] ${className}`}>{children}</span>
);

export function PressCard() {
  return (
    <CardShell tone="mist">
      <p className="eyebrow text-ink/55">Press relations · Press agent</p>
      <p className="headline mt-1 text-[26px] text-ink">5 outlets, 5 pitches</p>
      <p className="mt-1 max-w-[80%] text-[12px] text-ink/60">One family story: how a trade passes down since 1946. Critic {Math.round(PRESS_REVIEW.critic.percent)}/100.</p>
      <ul className="mt-3 space-y-1.5 pr-28">
        {PITCHES.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-2 text-[12.5px] font-medium text-ink">
            <span className="truncate">{p.outlet}</span>
            <Pill>Waits for your OK</Pill>
          </li>
        ))}
      </ul>
      <Link to="/workspace/press" className="mt-auto pt-2 text-[12px] font-semibold text-ink underline underline-offset-4">Read the pitches →</Link>
      <Plush name="press" />
    </CardShell>
  );
}

// The thumbnail is the site WE built (siteUrl), never the owner's old site: a
// thum.io screenshot of that address, linked to it. Until a page is published
// there is nothing to shoot, so the tile says he is building it.
export function SiteBuiltCard({ siteUrl = "", existingSite = "", published = 0, name = "M&T Plumbing & Heating" }) {
  const [failed, setFailed] = useState(false);
  const built = String(siteUrl || "").trim();
  const host = built.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  // thum.io wants the target URL appended raw — a percent-encoded URL returns 400.
  const shot = built ? `https://image.thum.io/get/width/800/crop/600/${built}` : "";
  const favicon = host ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64` : "";
  const live = Boolean(built) && published > 0;

  return (
    <CardShell tone="white">
      <p className="eyebrow text-ink/55">Website · Site builder on Base44</p>
      <p className="headline mt-1 text-[26px] text-ink">Your new site</p>
      {live ? (
        <a
          href={built}
          target="_blank"
          rel="noopener"
          className="mt-3 block overflow-hidden rounded-xl border border-line"
        >
          {failed ? (
            <div className="flex h-[170px] w-full flex-col items-center justify-center gap-2 bg-mist/40 px-4 text-center">
              <img src={favicon} alt="" className="h-10 w-10 rounded-[8px]" />
              <p className="text-[13px] font-semibold text-ink">{name}</p>
              <p className="text-[11.5px] text-sidewalk">{host}</p>
            </div>
          ) : (
            <img
              src={shot}
              alt={`${name} website`}
              loading="lazy"
              onError={() => setFailed(true)}
              className="h-[170px] w-full object-cover object-top"
            />
          )}
        </a>
      ) : (
        <div className="mt-3 flex h-[170px] w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line bg-mist/40 px-4 text-center">
          <p className="text-[13px] font-semibold text-ink">Your guy is building it</p>
          <p className="text-[11.5px] text-sidewalk">It goes live the moment you say OK.</p>
        </div>
      )}
      {existingSite && (
        <p className="mt-2 text-[11.5px] text-sidewalk">Your existing site: {existingSite}</p>
      )}
      <p className="mt-1 max-w-[70%] text-[12px] text-ink/60">Built by Base44 from the brief. Critic {studio.site.critic.score}/100: needs a quote in your words.</p>
      {live && (
        <a
          href={built}
          target="_blank"
          rel="noopener"
          className="mt-auto pt-1 text-[12px] font-semibold text-ink underline underline-offset-4"
        >
          Open your website →
        </a>
      )}
      <Plush name="site" size={100} />
    </CardShell>
  );
}

export function GeoCard() {
  return (
    <CardShell tone="lilac">
      <p className="eyebrow text-ink/55">Get cited by AI · GEO engineer</p>
      <p className="headline mt-1 text-[26px] text-ink">Where AI must find you</p>
      <ol className="mt-2 space-y-1 pr-28 text-[12px] text-ink">
        {studio.geo.citation_plan.map((c, i) => (
          <li key={c.target} className="truncate"><span className="text-ink/45">{i + 1}.</span> {c.target.split(" (")[0]}</li>
        ))}
      </ol>
      <p className="mt-auto pt-2 text-[11.5px] text-ink/60">Schema, llms.txt, robots.txt ready · Critic {studio.geo.critic.score}/100</p>
      <Plush name="geo" size={110} />
    </CardShell>
  );
}

export function CarouselCard() {
  const slides = carouselSnap.carousel?.slides || [];
  return (
    <CardShell tone="blossom">
      <p className="eyebrow text-ink/55">Instagram · Carousel maker</p>
      <p className="headline mt-1 text-[26px] text-ink">Your first carousel</p>
      <div className="mt-3 flex gap-2">
        {slides.slice(0, 3).map((s) => (
          <div key={s.headline} className="relative h-[190px] w-[140px] shrink-0 overflow-hidden rounded-xl bg-ink">
            {s.photo && <img src={`/carousel/${s.photo}.jpg`} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />}
            <p className="absolute bottom-2 left-2 right-2 text-[12.5px] font-bold leading-tight text-white">{s.headline}</p>
          </div>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-2 pt-2">
        <Link to="/carousel" className="text-[12px] font-semibold text-ink underline underline-offset-4">All {slides.length} slides →</Link>
        <Pill>Draft</Pill>
      </div>
    </CardShell>
  );
}

export function ClipCard() {
  return (
    <CardShell tone="butter">
      <p className="eyebrow text-ink/55">Video · Video editor</p>
      <p className="headline mt-1 text-[26px] text-ink">Your first clip</p>
      <div className="mt-3 flex gap-3">
        <video src="/video/mt-promo.mp4" autoPlay muted loop playsInline controls className="h-[250px] w-[141px] shrink-0 rounded-xl bg-ink object-cover" />
        <div className="text-[12px] leading-snug text-ink/70">
          <p>13 s vertical clip: &ldquo;Same leak, back again?&rdquo;, family firm since 1946, 120 East 13th Street.</p>
          <p className="mt-2">Stock footage for now. Text your guy a phone video of a real job and he cuts it with your own words.</p>
          <div className="mt-3"><Pill>Waits for your OK</Pill></div>
        </div>
      </div>
    </CardShell>
  );
}

export function AnswerPagesCard({ pages = [] }) {
  return (
    <CardShell tone="white">
      <p className="eyebrow text-ink/55">Answer pages · Copywriter + Critic</p>
      <p className="headline mt-1 text-[26px] text-ink">3 pages AI can quote</p>
      <ul className="mt-3 space-y-2 pr-24">
        {pages.map((p) => {
          const last = p.rounds[p.rounds.length - 1];
          return (
            <li key={p.page} className="text-[12.5px] text-ink">
              <p className="font-semibold">{p.page.replace(" — ", ": ")}</p>
              <p className="text-[11.5px] text-ink/60">
                Critic {p.rounds.map((r) => r.score).join(" → ")}/100 · {last?.pass ? "passed" : "needs a quote from you"}
              </p>
            </li>
          );
        })}
      </ul>
      <Plush name="copywriter" size={100} />
    </CardShell>
  );
}