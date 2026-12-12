// A small window onto the room, on the side of the owner board. It sits closed as a
// pill until a call is detected (the board's live Vapi call), then opens by itself and
// plays the crew's real messages, one at a time, from the app's own room. The owner can
// also start it by hand. `?call=1` on the URL simulates a call for the demo.
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion } from "framer-motion";
import { getAgentRoom } from "@/lib/agent-room-fns";
import { C, CREW, FONT, Face, Message, TypingLine, Outcome, useReplay, useStickToBottom } from "@/components/oasis/OasisRoom";

const FACES = ["monitor", "strategist", "copywriter", "critic"];

export default function OasisBubble({ callActive = false }) {
  const simulated = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("call");
  const onCall = callActive || simulated;

  const [started, setStarted] = useState(false);
  const [open, setOpen] = useState(false);

  // A call starts the crew: open the window and play.
  useEffect(() => {
    if (onCall) {
      setStarted(true);
      setOpen(true);
    }
  }, [onCall]);

  const fetchRoom = useServerFn(getAgentRoom);
  const { data } = useQuery({
    queryKey: ["agent-room"],
    queryFn: () => fetchRoom(),
    enabled: started,
    refetchInterval: started ? 5000 : false,
  });
  const feed = useMemo(() => data?.feed || [], [data]);
  const r = useReplay(feed, { running: started });
  const listRef = useStickToBottom([r.visible.length, r.typingWho, open]);

  const who = r.typingWho ? r.typingWho : r.visible.at(-1)?.who;
  const status = !started
    ? "Starts by itself when your guy is on a call"
    : r.done
      ? "Done. Waiting on the owner's words"
      : r.typingWho
        ? `${CREW[r.typingWho]?.name || "The crew"} is working…`
        : "Your crew is working";

  return (
    <div style={{ fontFamily: FONT }} className="pointer-events-none fixed bottom-36 right-4 z-50 flex flex-col items-end gap-2 sm:bottom-40 sm:right-6">
      <AnimatePresence>
        {open && (
          <motion.section
            key="win"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="pointer-events-auto flex h-[min(520px,62vh)] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl"
            style={{ background: C.pane, color: C.text, border: `1px solid ${C.line}`, boxShadow: "0 12px 40px rgba(0,0,0,.16)" }}
            aria-label="Your crew in the room"
          >
            <header className="flex items-center gap-2 px-4 py-2.5" style={{ borderBottom: `1px solid ${C.line}` }}>
              <span className="grid h-6 w-6 place-items-center rounded-md text-[12px]" style={{ background: C.bubble, color: C.muted }}>#</span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold leading-tight">mt-plumbing</p>
                <p className="flex items-center gap-1.5 text-[11px]" style={{ color: C.muted }}>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: onCall ? C.red : C.online }} />
                  {onCall ? "Call detected · crew started" : "Live room · 9 teammates"}
                </p>
              </div>
              <a href="/room" className="rounded-md px-2 py-1 text-[11px] font-medium" style={{ border: `1px solid ${C.line}`, color: C.text }}>
                Full room ↗
              </a>
              <button type="button" onClick={() => setOpen(false)} aria-label="Minimise" className="grid h-7 w-7 place-items-center rounded-md text-[16px]" style={{ color: C.muted }}>
                –
              </button>
            </header>

            <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto px-3 pb-3 text-[13px]">
              {!started ? (
                <div className="grid h-full place-items-center px-6 text-center">
                  <div>
                    <p className="text-[14px] font-semibold">Your crew starts when your guy picks up a call.</p>
                    <button
                      type="button"
                      onClick={() => setStarted(true)}
                      className="mt-3 rounded-full px-4 py-1.5 text-[12px] font-semibold text-white"
                      style={{ background: "#0B0B0B" }}
                    >
                      Watch them work now
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <AnimatePresence initial={false}>
                    {r.visible.map((f, i) => (
                      <Message key={`${r.run}-${f.id}`} item={f} grouped={i > 0 && r.visible[i - 1].who === f.who} />
                    ))}
                  </AnimatePresence>
                  {r.done && r.visible.length > 0 && <Outcome />}
                </>
              )}
            </div>
            {started && (
              <div className="shrink-0 pb-1" style={{ borderTop: `1px solid ${C.line}` }}>
                <TypingLine who={r.typingWho} />
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="pointer-events-auto flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 text-left"
        style={{ background: "#0B0B0B", color: "#FAFAF7", boxShadow: "0 6px 20px rgba(0,0,0,.18)" }}
        animate={onCall && !open ? { scale: [1, 1.06, 1] } : { scale: 1 }}
        transition={{ duration: 1.2, repeat: onCall && !open ? Infinity : 0 }}
        aria-expanded={open}
      >
        <span className="flex -space-x-2">
          {FACES.map((k) => (
            <span key={k} className="rounded-full" style={{ outline: `2px solid ${who === k ? C.online : "#0B0B0B"}` }}>
              <Face who={k} size={26} radius={13} live={r.typingWho === k} />
            </span>
          ))}
        </span>
        <span className="leading-tight">
          <span className="block text-[12px] font-semibold">Your crew, live</span>
          <span className="flex items-center gap-1.5 text-[10.5px]" style={{ color: "#B9B9B2" }}>
            {started && !r.done && <span className="h-1.5 w-1.5 animate-pulse rounded-full" style={{ background: C.online }} />}
            {status}
          </span>
        </span>
      </motion.button>
    </div>
  );
}