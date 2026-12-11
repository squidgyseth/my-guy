// Carousel (owner: Mars). The Carousel Maker's latest carousel from the Oasis room,
// rendered as finished 1080x1350 slides in the business's look, with the caption, the
// Critic's verdict and a PNG download of every slide. Live when OASIS_API_KEY is set,
// otherwise the recorded M&T run. Nothing is posted from here.
import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getCarousel } from "@/lib/carousel-fns";
import { CarouselSlide, W, H, C, DISPLAY, MONO } from "@/components/carousel/CarouselSlide";
import photos from "../../public/carousel/photos.json";

export const Route = createFileRoute("/carousel")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Carousel — My Guy" },
      { name: "robots", content: "noindex" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800;900&family=Geist+Mono:wght@400;600;700&display=swap" },
    ],
  }),
  validateSearch: (search) => ({ slide: search.slide ? Number(search.slide) : undefined }),
  component: CarouselPage,
});

const SCALE = 0.4;

function signoffFor(c) {
  if (c.signoff) return c.signoff;
  return /M&T/i.test(c.business || "") ? "120 East 13th Street · since 1946" : "";
}

function CarouselPage() {
  const fetchCarousel = useServerFn(getCarousel);
  const { data, isLoading } = useQuery({ queryKey: ["carousel"], queryFn: () => fetchCarousel(), refetchInterval: 8000 });
  const c = data?.carousel;
  const single = Route.useSearch().slide;
  const full = useRef([]);
  const [busy, setBusy] = useState(false);

  async function download() {
    setBusy(true);
    try {
      await document.fonts.ready;
      const { default: html2canvas } = await import("html2canvas");
      for (let i = 0; i < full.current.length; i++) {
        const node = full.current[i];
        if (!node) continue;
        const canvas = await html2canvas(node, { width: W, height: H, scale: 1, useCORS: true, backgroundColor: null });
        const a = document.createElement("a");
        a.href = canvas.toDataURL("image/png");
        a.download = `carousel-${String(i + 1).padStart(2, "0")}.png`;
        a.click();
        await new Promise((r) => setTimeout(r, 250));
      }
    } finally {
      setBusy(false);
    }
  }

  if (isLoading) return <Shell><p style={{ fontFamily: MONO }}>Loading the carousel…</p></Shell>;
  if (!c) {
    return (
      <Shell>
        <p style={{ fontFamily: MONO }}>No carousel from the Carousel Maker yet. Ask it in the Oasis room.</p>
      </Shell>
    );
  }
  const slides = c.slides || [];
  // ?slide=N shows slide N alone at its real size, for screenshots and exports.
  if (single && slides[single - 1]) {
    return (
      <div style={{ width: W, height: H }}>
        <CarouselSlide slide={slides[single - 1]} index={single - 1} total={slides.length} business={c.business} signoff={signoffFor(c)} />
      </div>
    );
  }
  const used = new Set(slides.map((s) => s.photo));
  const credits = photos.filter((p) => used.has(p.id));

  return (
    <Shell>
      <header style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-end", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontFamily: MONO, fontSize: 13, letterSpacing: 2, color: C.copper, fontWeight: 700 }}>
            CAROUSEL MAKER · ROUND {c.round ?? 1} · {data.live ? "LIVE FROM OASIS" : "RECORDED RUN"}
          </div>
          <h1 style={{ fontFamily: DISPLAY, fontSize: 40, fontWeight: 800, letterSpacing: -1, margin: "8px 0 4px" }}>{c.business}</h1>
          <p style={{ margin: 0, color: "#5b6670" }}>
            {c.pattern ? `${c.pattern} · ` : ""}
            {c.angle}
          </p>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          {data.critic?.score != null ? (
            <span style={{ fontFamily: MONO, fontSize: 14, padding: "10px 16px", borderRadius: 999, border: `1px solid ${C.ink}` }}>
              Critic {data.critic.score}/100 {data.critic.verdict ? `· ${data.critic.verdict}` : ""}
            </span>
          ) : (
            <span style={{ fontFamily: MONO, fontSize: 14, color: "#5b6670" }}>Waiting for the Critic</span>
          )}
          <button type="button" onClick={download} disabled={busy} style={{ background: C.ink, color: "#fff", border: 0, borderRadius: 999, padding: "12px 22px", fontWeight: 700, cursor: "pointer", opacity: busy ? 0.6 : 1 }}>
            {busy ? "Exporting…" : `Download ${slides.length} PNGs`}
          </button>
        </div>
      </header>

      <div style={{ display: "flex", gap: 20, overflowX: "auto", scrollSnapType: "x mandatory", padding: "28px 0 20px" }}>
        {slides.map((s, i) => (
          <div key={i} style={{ flex: "0 0 auto", width: W * SCALE, height: H * SCALE, scrollSnapAlign: "start", borderRadius: 14, overflow: "hidden", boxShadow: "0 12px 30px rgba(15,26,36,0.18)" }}>
            <div style={{ transform: `scale(${SCALE})`, transformOrigin: "top left" }}>
              <CarouselSlide slide={s} index={i} total={slides.length} business={c.business} signoff={signoffFor(c)} />
            </div>
          </div>
        ))}
      </div>

      <section style={{ display: "grid", gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr)", gap: 32, marginTop: 12 }}>
        <div>
          <h2 style={{ fontFamily: MONO, fontSize: 13, letterSpacing: 2, color: "#5b6670" }}>CAPTION</h2>
          <p style={{ whiteSpace: "pre-line", fontSize: 17, lineHeight: 1.5 }}>{c.caption}</p>
          {c.hashtags?.length ? <p style={{ color: C.copper, fontSize: 15 }}>{c.hashtags.map((h) => (h.startsWith("#") ? h : `#${h}`)).join(" ")}</p> : null}
        </div>
        <div>
          <h2 style={{ fontFamily: MONO, fontSize: 13, letterSpacing: 2, color: "#5b6670" }}>BEFORE IT GOES OUT</h2>
          <ul style={{ paddingLeft: 18, fontSize: 15, lineHeight: 1.5 }}>
            {(c.to_confirm || []).map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
          <h2 style={{ fontFamily: MONO, fontSize: 13, letterSpacing: 2, color: "#5b6670", marginTop: 20 }}>PHOTO CREDITS</h2>
          <ul style={{ paddingLeft: 18, fontSize: 13, lineHeight: 1.5, color: "#5b6670" }}>
            {credits.map((p) => (
              <li key={p.id}>
                <a href={p.source} target="_blank" rel="noreferrer">{p.author || p.id}</a>, {p.license}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Full-size copies, off screen, for the PNG export. */}
      <div aria-hidden="true" style={{ position: "fixed", left: -20000, top: 0 }}>
        {slides.map((s, i) => (
          <div key={i} ref={(el) => (full.current[i] = el)} style={{ width: W, height: H }}>
            <CarouselSlide slide={s} index={i} total={slides.length} business={c.business} signoff={signoffFor(c)} />
          </div>
        ))}
      </div>
    </Shell>
  );
}

function Shell({ children }) {
  return <main style={{ minHeight: "100vh", background: C.paper, color: C.ink, padding: "40px 48px", fontFamily: "Inter, system-ui, sans-serif" }}>{children}</main>;
}
