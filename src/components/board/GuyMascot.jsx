import { useEffect, useState } from "react";
import { Plush, smsHref } from "@/components/board/parts";

const MOTION = {
  curious: "plush-bob",
  phone: "plush-wiggle",
  working: "plush-wiggle",
  nudging: "plush-hop",
  celebrating: "plush-jump",
};

const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  dx: `${Math.round(Math.cos((i / 18) * Math.PI * 2) * (60 + (i % 3) * 25))}px`,
  dy: `${Math.round(Math.sin((i / 18) * Math.PI * 2) * (60 + (i % 4) * 20) - 40)}px`,
  color:
    i % 3 === 0
      ? "hsl(var(--primary))"
      : i % 3 === 1
        ? "hsl(var(--foreground))"
        : "#FFCF3F",
}));

// The Guy, floating bottom-right: the same guy who answers the phone, saying
// one line about the board and offering a text to send him.
export function GuyMascot({ number, mood, line, history }) {
  const [open, setOpen] = useState(false);
  // On phones the bubble would cover the tiles: show each new line for 8s,
  // then tuck it away until the Guy is tapped.
  const [bubble, setBubble] = useState(true);
  useEffect(() => {
    setBubble(true);
    if (typeof window === "undefined" || window.innerWidth >= 768)
      return undefined;
    const id = setTimeout(() => setBubble(false), 8000);
    return () => clearTimeout(id);
  }, [line.text]);

  return (
    <div className="pointer-events-none fixed bottom-20 right-3 z-40 flex flex-col items-end gap-2 md:bottom-6 md:right-6">
      {open && history.length > 0 && (
        <div className="pointer-events-auto w-72 rounded-2xl border border-border bg-card p-3 shadow-lg">
          {history.map((h, i) => (
            <p
              key={i}
              className="border-b border-border py-1.5 text-sm last:border-0"
            >
              {h}
            </p>
          ))}
        </div>
      )}
      {bubble && (
        <div className="pointer-events-auto max-w-[260px] rounded-2xl rounded-br-md border-2 border-primary bg-card px-4 py-3 shadow-lg md:max-w-xs">
          <p className="text-sm font-medium leading-snug text-foreground">
            {line.text}
          </p>
          {line.chip && (
            <a
              href={smsHref(number, line.chip.body)}
              className="mt-2 inline-flex rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-white"
            >
              💬 {line.chip.label}
            </a>
          )}
        </div>
      )}
      <button
        type="button"
        onClick={() => {
          setBubble(true);
          setOpen((o) => !o);
        }}
        className="pointer-events-auto relative"
        aria-label="What your guy said"
      >
        {mood === "celebrating" &&
          CONFETTI.map((c, i) => (
            <span
              key={i}
              className="confetti-bit absolute left-1/2 top-1/2 h-2.5 w-1.5 rounded-sm"
              style={{ background: c.color, "--dx": c.dx, "--dy": c.dy }}
            />
          ))}
        {mood === "phone" ? (
          <span className="ring-pulse block rounded-full">
            <Plush
              name="intake"
              motion={MOTION.phone}
              className="h-16 w-16 md:h-[88px] md:w-[88px]"
            />
          </span>
        ) : (
          <Plush
            name="guy"
            motion={MOTION[mood] || ""}
            className="h-16 w-16 md:h-[88px] md:w-[88px]"
          />
        )}
      </button>
    </div>
  );
}
