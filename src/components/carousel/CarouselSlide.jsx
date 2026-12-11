// One carousel slide at its real size (1080x1350). Pure layout: the words and the
// photo choice come from the Carousel Maker agent's JSON, the look is fixed here so
// every carousel of a business shares one style. Photos: /carousel/<id>.jpg, credited
// on the slide (CC BY / CC BY-SA / public domain, see /carousel/photos.json).
import photos from "../../../public/carousel/photos.json";

export const W = 1080;
export const H = 1350;
export const C = {
  ink: "#0F1A24",
  paper: "#F4EFE6",
  copper: "#D9773A",
  copperSoft: "#F2C29B",
  white: "#FFFFFF",
  muted: "rgba(255,255,255,0.72)",
};
export const DISPLAY = "'Archivo', 'Inter', system-ui, sans-serif";
export const MONO = "'Geist Mono', ui-monospace, monospace";

const PHOTOS = Object.fromEntries(photos.map((p) => [p.id, p]));

function credit(p) {
  if (!p) return "";
  const lic = /public domain|pd/i.test(p.license) ? "Public domain" : p.license;
  return `Photo: ${p.author || "Wikimedia Commons"} · ${lic} · illustration`;
}

// Headline with the agent's accent word in color.
function Accent({ text = "", word, color }) {
  if (!word) return text;
  const i = text.toLowerCase().indexOf(String(word).toLowerCase());
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <span style={{ color }}>{text.slice(i, i + word.length)}</span>
      {text.slice(i + word.length)}
    </>
  );
}

// Owner slots stay visible as slots: never mistaken for final copy.
function Text({ children }) {
  if (typeof children !== "string") return children;
  return children.split(/(\[OWNER TO CONFIRM\])/).map((part, i) =>
    part === "[OWNER TO CONFIRM]" ? (
      <span key={i} style={{ display: "inline-block", padding: "0 14px", borderRadius: 10, border: "3px dashed currentColor", fontFamily: MONO, fontSize: "0.7em", verticalAlign: "middle" }}>owner to confirm</span>
    ) : (
      part
    ),
  );
}

function Photo({ id, style }) {
  const p = PHOTOS[id];
  if (!p) return null;
  return <img src={`/carousel/${p.id}.jpg`} alt={p.description} crossOrigin="anonymous" style={{ position: "absolute", objectFit: "cover", ...style }} />;
}

function Footer({ index, total, business, dark, photo }) {
  const fg = dark ? C.muted : "rgba(15,26,36,0.6)";
  return (
    <div style={{ position: "absolute", left: 72, right: 72, bottom: 48, display: "flex", alignItems: "flex-end", justifyContent: "space-between", fontFamily: MONO, color: fg }}>
      <div>
        <div style={{ fontSize: 24, letterSpacing: 2, textTransform: "uppercase", color: dark ? C.white : C.ink, fontWeight: 600 }}>{business}</div>
        {photo ? <div style={{ fontSize: 16, marginTop: 8, opacity: 0.8 }}>{credit(PHOTOS[photo])}</div> : null}
      </div>
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        {Array.from({ length: total }).map((_, i) => (
          <span key={i} style={{ width: i === index ? 34 : 12, height: 12, borderRadius: 6, background: i === index ? C.copper : fg, opacity: i === index ? 1 : 0.45 }} />
        ))}
      </div>
    </div>
  );
}

const base = { position: "relative", width: W, height: H, overflow: "hidden", fontFamily: DISPLAY, boxSizing: "border-box" };
const headline = (size, color) => ({ fontSize: size, lineHeight: 1.02, fontWeight: 800, letterSpacing: -2, color, margin: 0 });
const centered = { position: "absolute", left: 72, right: 72, top: 0, bottom: 150, display: "flex", flexDirection: "column", justifyContent: "center" };
const ghost = (color) => ({ position: "absolute", right: -30, top: 40, fontSize: 560, lineHeight: 1, fontWeight: 900, letterSpacing: -30, color, opacity: 0.12, fontFamily: DISPLAY });
const bodyStyle = (color) => ({ fontSize: 42, lineHeight: 1.3, fontWeight: 500, color, margin: 0, whiteSpace: "pre-line" });

export function CarouselSlide({ slide, index, total, business = "M&T Plumbing & Heating", signoff = "" }) {
  const kind = slide.kind || "point";
  const photo = slide.photo && slide.photo !== "none" && PHOTOS[slide.photo] ? slide.photo : null;
  const foot = (dark) => <Footer index={index} total={total} business={business} dark={dark} photo={photo} />;

  if (kind === "hook") {
    return (
      <div style={{ ...base, background: C.ink }}>
        {photo ? <Photo id={photo} style={{ inset: 0, width: "100%", height: "100%" }} /> : null}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(15,26,36,0.15) 0%, rgba(15,26,36,0.35) 38%, rgba(15,26,36,0.94) 72%)" }} />
        {slide.kicker ? (
          <div style={{ position: "absolute", top: 72, left: 72, padding: "14px 26px", borderRadius: 999, background: C.copper, color: C.ink, fontFamily: MONO, fontSize: 26, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>{slide.kicker}</div>
        ) : null}
        <div style={{ position: "absolute", left: 72, right: 72, bottom: 210 }}>
          <h1 style={headline(118, C.white)}>
            <Accent text={slide.headline} word={slide.accent} color={C.copper} />
          </h1>
          {slide.body ? <p style={{ ...bodyStyle(C.muted), marginTop: 28 }}><Text>{slide.body}</Text></p> : null}
        </div>
        <div style={{ position: "absolute", right: 72, bottom: 132, fontFamily: MONO, fontSize: 28, color: C.copperSoft, letterSpacing: 3 }}>SWIPE →</div>
        {foot(true)}
      </div>
    );
  }

  if (kind === "list") {
    const items = slide.items || [];
    return (
      <div style={{ ...base, background: C.ink, padding: "120px 72px" }}>
        <h2 style={headline(84, C.white)}>
          <Accent text={slide.headline} word={slide.accent} color={C.copper} />
        </h2>
        <div style={{ marginTop: 64, display: "flex", flexDirection: "column", gap: 40 }}>
          {items.map((it, i) => (
            <div key={i} style={{ display: "flex", gap: 36, alignItems: "baseline" }}>
              <span style={{ fontSize: 76, fontWeight: 900, color: C.copper, minWidth: 96, fontFamily: DISPLAY }}>{String(i + 1).padStart(2, "0")}</span>
              <span style={{ fontSize: 44, lineHeight: 1.25, fontWeight: 600, color: C.white }}>{it}</span>
            </div>
          ))}
        </div>
        {foot(true)}
      </div>
    );
  }

  if (kind === "cta") {
    return (
      <div style={{ ...base, background: C.copper }}>
        <div style={centered}>
        <svg width="92" height="112" viewBox="0 0 24 30" fill={C.ink} aria-hidden="true">
          <path d="M2 0h20a2 2 0 0 1 2 2v28l-12-8-12 8V2a2 2 0 0 1 2-2z" />
        </svg>
        <h2 style={{ ...headline(112, C.ink), marginTop: 56 }}>
          <Accent text={slide.headline} word={slide.accent} color={C.white} />
        </h2>
        {slide.body ? <p style={{ ...bodyStyle(C.ink), marginTop: 40, maxWidth: 880 }}><Text>{slide.body}</Text></p> : null}
        </div>
        {signoff ? <div style={{ position: "absolute", left: 72, bottom: 150, fontFamily: MONO, fontSize: 30, color: C.ink, letterSpacing: 1 }}>{signoff}</div> : null}
        {foot(false)}
      </div>
    );
  }

  if (kind === "proof") {
    return (
      <div style={{ ...base, background: C.ink }}>
        {photo ? <Photo id={photo} style={{ inset: 0, width: "100%", height: "100%", opacity: 0.35 }} /> : null}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(15,26,36,0.55), rgba(15,26,36,0.92))" }} />
        {(String(slide.headline).match(/\b(1[89]\d\d|20\d\d)\b/) || [])[0] ? (
          <div style={{ ...ghost(C.copper), opacity: 0.18, top: 70, right: -10, fontSize: 380, letterSpacing: -20 }}>{String(slide.headline).match(/\b(1[89]\d\d|20\d\d)\b/)[0]}</div>
        ) : null}
        <div style={centered}>
          <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: 3, color: C.copper, fontWeight: 700 }}>THE RECORD</div>
          <h2 style={{ ...headline(96, C.white), marginTop: 28 }}>
            <Accent text={slide.headline} word={slide.accent} color={C.copper} />
          </h2>
          {slide.body ? <p style={{ ...bodyStyle(C.muted), marginTop: 36 }}><Text>{slide.body}</Text></p> : null}
          {slide.source ? (
            <div style={{ marginTop: 40, fontFamily: MONO, fontSize: 22, color: C.copperSoft, wordBreak: "break-all" }}>
              Source: {String(slide.source).replace(/^https?:\/\//, "").slice(0, 70)}
            </div>
          ) : null}
        </div>
        {foot(true)}
      </div>
    );
  }

  if (kind === "myth") {
    return (
      <div style={{ ...base, background: C.paper, padding: "130px 72px" }}>
        <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: 3, color: "rgba(15,26,36,0.5)" }}>MYTH</div>
        <p style={{ fontSize: 56, lineHeight: 1.15, fontWeight: 700, color: "rgba(15,26,36,0.45)", textDecoration: "line-through", textDecorationColor: C.copper, textDecorationThickness: 6, margin: "20px 0 0" }}>{slide.myth || slide.body}</p>
        <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: 3, color: C.copper, marginTop: 80, fontWeight: 700 }}>FACT</div>
        <h2 style={{ ...headline(88, C.ink), marginTop: 20 }}>
          <Accent text={slide.headline} word={slide.accent} color={C.copper} />
        </h2>
        {slide.myth && slide.body ? <p style={{ ...bodyStyle(C.ink), marginTop: 32 }}><Text>{slide.body}</Text></p> : null}
        {foot(false)}
      </div>
    );
  }

  // point without a photo: dark, centered, a giant number behind.
  if (!photo) {
    return (
      <div style={{ ...base, background: C.ink }}>
        {slide.number != null ? <div style={ghost(C.copper)}>{String(slide.number).padStart(2, "0")}</div> : null}
        <div style={centered}>
          {slide.number != null ? (
            <div style={{ alignSelf: "flex-start", padding: "10px 24px", borderRadius: 14, background: C.copper, color: C.ink, fontSize: 44, fontWeight: 900 }}>{String(slide.number).padStart(2, "0")}</div>
          ) : null}
          <h2 style={{ ...headline(104, C.white), marginTop: 40 }}>
            <Accent text={slide.headline} word={slide.accent} color={C.copper} />
          </h2>
          {slide.body ? <p style={{ ...bodyStyle(C.muted), marginTop: 36 }}><Text>{slide.body}</Text></p> : null}
        </div>
        {foot(true)}
      </div>
    );
  }

  // point (default): photo on top, the idea below.
  return (
    <div style={{ ...base, background: C.paper }}>
      {photo ? <Photo id={photo} style={{ top: 0, left: 0, width: "100%", height: 600 }} /> : null}
      <div style={{ position: "absolute", left: 72, right: 72, top: photo ? 560 : 150 }}>
        {slide.number != null ? (
          <div style={{ display: "inline-block", padding: "10px 24px", borderRadius: 14, background: C.copper, color: C.ink, fontSize: 44, fontWeight: 900 }}>{String(slide.number).padStart(2, "0")}</div>
        ) : null}
        <h2 style={{ ...headline(photo ? 80 : 96, C.ink), marginTop: 36 }}>
          <Accent text={slide.headline} word={slide.accent} color={C.copper} />
        </h2>
        {slide.body ? <p style={{ ...bodyStyle("rgba(15,26,36,0.82)"), marginTop: 28 }}><Text>{slide.body}</Text></p> : null}
      </div>
      {foot(false)}
    </div>
  );
}
