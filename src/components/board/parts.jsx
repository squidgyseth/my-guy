import { useEffect, useState } from "react";

// Plush crew art lives in public/brand. Characters not drawn yet borrow the
// closest existing plush; drop the new file in and change one line here.
export const PLUSH = {
  guy: "/brand/mascot.webp",
  intake: "/brand/crew/intake.webp",
  auditor: "/brand/crew/auditor.webp",
  strategist: "/brand/crew/strategist.webp",
  copywriter: "/brand/crew/copywriter.webp",
  critic: "/brand/crew/critic.webp",
  reviews: "/brand/crew/reviews.webp",
  press: "/brand/crew/press.webp",
  video: "/brand/crew/video.webp",
  builder: "/brand/crew/strategist.webp", // TODO: crew/builder.webp
  local: "/brand/crew/reviews.webp", // TODO: crew/local.webp
  scout: "/brand/crew/auditor.webp", // TODO: crew/scout.webp
  linker: "/brand/crew/critic.webp", // TODO: crew/linker.webp
};

const SIZE = {
  L: "col-span-2 row-span-2",
  M: "col-span-2",
  S: "col-span-1",
};

const PLUSH_SIZE = {
  L: "h-[140px] w-[140px] md:h-[180px] md:w-[180px]",
  M: "h-[112px] w-[112px] md:h-[140px] md:w-[140px]",
  S: "h-[80px] w-[80px] md:h-[96px] md:w-[96px]",
};

const DOT = {
  live: "bg-emerald-500",
  working: "bg-primary animate-pulse",
  next_up: "bg-muted-foreground/40",
  coming_soon: "bg-muted-foreground/25",
};

export function Plush({ name, className = "", motion = "" }) {
  return (
    <img
      src={PLUSH[name] || PLUSH.guy}
      alt=""
      aria-hidden="true"
      draggable="false"
      className={`select-none object-contain drop-shadow-[0_6px_10px_rgba(16,24,40,0.12)] ${motion} ${className}`}
    />
  );
}

// One tile on the bento board. Words sit top-left; the plush sits big in the
// bottom-right corner, hanging off the edge a little, like a pinned sticker.
export function Tile({ size = "S", tag, status = "live", plush, plushMotion = "", onOpen, dashed, className = "", children, delay = 0 }) {
  // A div with button semantics, so tiles can hold their own links and chips.
  const open = onOpen
    ? {
        role: "button",
        tabIndex: 0,
        onClick: onOpen,
        onKeyDown: (e) => {
          if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onOpen();
          }
        },
      }
    : {};
  return (
    <div
      {...open}
      style={{ animationDelay: `${delay}ms` }}
      className={`board-rise group relative flex flex-col overflow-visible rounded-2xl border bg-card p-4 text-left transition-all duration-200 md:p-5 ${
        dashed ? "border-2 border-dashed border-primary/60" : "border-border"
      } ${onOpen ? "hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-12px_rgba(16,24,40,0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" : ""} ${SIZE[size]} ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{tag}</span>
        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${DOT[status] || DOT.live}`} aria-label={status} />
      </div>
      <div className={`relative z-10 mt-2 flex min-h-0 flex-1 flex-col ${plush ? (size === "S" ? "pr-10 md:pr-12" : "pr-24 md:pr-32") : ""}`}>
        {children}
      </div>
      {plush && (
        <Plush
          name={plush}
          motion={plushMotion}
          className={`plush-hover pointer-events-none absolute -bottom-3 -right-3 transition-transform duration-200 ${PLUSH_SIZE[size]}`}
        />
      )}
    </div>
  );
}

export function StatusChip({ status }) {
  if (status === "live") return <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">Live</span>;
  if (status === "working") return <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-primary">On it</span>;
  if (status === "coming_soon") return <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">🔒 Coming soon</span>;
  return <span className="rounded-full border border-primary/60 px-2.5 py-0.5 text-xs font-semibold text-primary">Next up</span>;
}

export function smsHref(number, body = "") {
  const to = String(number || "").replace(/[^\d+]/g, "");
  return `sms:${to}${body ? `?&body=${encodeURIComponent(body)}` : ""}`;
}

export function AskChip({ number, body, children = "Ask your guy" }) {
  return (
    <a
      href={smsHref(number, body)}
      onClick={(e) => e.stopPropagation()}
      className="relative z-20 inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
    >
      💬 {children}
    </a>
  );
}

export function useCountUp(target, duration = 1200) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!Number.isFinite(target) || target <= 0) {
      setValue(0);
      return undefined;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      setValue(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}
