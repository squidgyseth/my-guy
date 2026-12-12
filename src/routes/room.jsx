// Agent Room (owner: Mars). The My Guy crew working in the app's own room: the
// live RoomMessage feed, refreshed every 3s. The recorded Dec 11 run stays behind
// a "Replay earlier run" toggle. Open /room on the projector.
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence } from "framer-motion";
import { getRoom } from "@/lib/room-fns";
import LiveRoom from "@/components/room/LiveRoom";
import { SiteNav } from "@/components/crew/SiteNav";
import { C, FONT, STEP_MS, Rail, ChatList, Message, TypingLine, Composer, Members, Outcome, useReplay, useStickToBottom } from "@/components/oasis/OasisRoom";
import snapshot from "@/lib/agent-room-snapshot.json";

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
  component: RoomPage,
});

function RoomPage() {
  const fetchRoom = useServerFn(getRoom);
  const { data } = useQuery({ queryKey: ["room"], queryFn: () => fetchRoom({ data: {} }), refetchInterval: 3000 });
  const [replay, setReplay] = useState(false);

  return (
    <div style={{ fontFamily: FONT, background: C.canvas, color: C.text }} className="flex h-screen flex-col px-4 py-4 sm:px-6">
      <div className="mb-3 shrink-0">
        <SiteNav />
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden rounded-2xl" style={{ background: C.pane, boxShadow: "0 2px 10px rgba(0,0,0,.06)" }}>
        {replay ? (
          <ReplayFrame onLive={() => setReplay(false)} />
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">
            <header className="flex h-14 shrink-0 items-center gap-3 px-6" style={{ borderBottom: `1px solid ${C.line}` }}>
              <span className="grid h-7 w-7 place-items-center rounded-md text-[14px]" style={{ background: C.bubble, color: C.muted }}>#</span>
              <span className="text-[16px] font-semibold">{data?.room_id || "mt-plumbing"}</span>
              <span className="hidden text-[13px] sm:inline" style={{ color: C.muted }}>
                {[data?.business?.name, data?.business?.place].filter(Boolean).join(" · ")}
              </span>
              <span className="ml-auto flex items-center gap-1.5 rounded-md px-2 py-1 text-[12px] font-semibold" style={{ background: "#0B0B0B", color: "#FAFAF7" }}>
                <span className="h-2 w-2 animate-pulse rounded-full" style={{ background: C.online }} /> Live in this app
              </span>
              <button
                type="button"
                onClick={() => setReplay(true)}
                className="rounded-md px-3 py-1 text-[13px] font-medium"
                style={{ border: `1px solid ${C.line}`, color: C.text }}
              >
                Replay earlier run
              </button>
            </header>
            {data ? (
              <div className="min-h-0 flex-1">
                <LiveRoom data={data} />
              </div>
            ) : (
              <div className="flex-1" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// The recorded M&T run of Dec 11, played message by message.
function ReplayFrame({ onLive }) {
  const [fast, setFast] = useState(false);
  const r = useReplay(snapshot.feed || [], { step: fast ? STEP_MS / 3 : STEP_MS });
  const listRef = useStickToBottom([r.visible.length, r.typingWho]);

  return (
    <>
      <Rail />
      <ChatList counts={r.counts} typingWho={r.typingWho} />
      <main className="flex min-w-0 flex-1 flex-col" style={{ borderLeft: `1px solid ${C.line}`, borderRight: `1px solid ${C.line}` }}>
        <header className="flex h-14 shrink-0 items-center gap-3 px-6" style={{ borderBottom: `1px solid ${C.line}` }}>
          <span className="grid h-7 w-7 place-items-center rounded-md text-[14px]" style={{ background: C.bubble, color: C.muted }}>#</span>
          <span className="text-[16px] font-semibold">mt-plumbing</span>
          <span className="hidden text-[13px] sm:inline" style={{ color: C.muted }}>
            Recorded run · 11 Dec
          </span>
          <button
            type="button"
            onClick={onLive}
            className="ml-auto rounded-md px-3 py-1 text-[13px] font-medium"
            style={{ border: `1px solid ${C.line}`, color: C.text }}
          >
            Back to the live room
          </button>
        </header>
        <div className="relative min-h-0 flex-1">
          <div ref={listRef} className="h-full overflow-y-auto px-4 pb-4 pt-4 sm:px-8">
            <AnimatePresence initial={false}>
              {r.visible.map((f, i) => (
                <Message key={`${r.run}-${f.id}`} item={f} grouped={i > 0 && r.visible[i - 1].who === f.who} />
              ))}
            </AnimatePresence>
            {r.done && r.visible.length > 0 && <Outcome />}
          </div>
        </div>
        <TypingLine who={r.typingWho} />
        <Composer fast={fast} onFast={() => setFast((v) => !v)} onReplay={r.replay} onEnd={r.skip} />
      </main>
      <Members typingWho={r.typingWho} lastWho={r.visible.at(-1)?.who} />
    </>
  );
}