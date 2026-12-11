// Agent Room (owner: Mars). The demo screen: the My Guy crew working inside Oasis,
// drawn like the real Oasis room (chat list, # mt-plumbing, members panel). Replays the
// real room message by message: live from Oasis when OASIS_API_KEY is set, otherwise
// the recorded M&T run of Dec 11. New live messages join the end. Open /room on the
// projector.
import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence } from "framer-motion";
import { getAgentRoom } from "@/lib/agent-room-fns";
import { SiteNav } from "@/components/crew/SiteNav";
import { C, FONT, STEP_MS, Rail, ChatList, RoomHeader, Message, TypingLine, Composer, Members, Outcome, useReplay, useStickToBottom } from "@/components/oasis/OasisRoom";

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

function OasisRoomPage() {
  const fetchRoom = useServerFn(getAgentRoom);
  const { data } = useQuery({ queryKey: ["agent-room"], queryFn: () => fetchRoom(), refetchInterval: 5000 });
  const feed = useMemo(() => data?.feed || [], [data]);
  const [fast, setFast] = useState(false);
  const r = useReplay(feed, { step: fast ? STEP_MS / 3 : STEP_MS });
  const listRef = useStickToBottom([r.visible.length, r.typingWho]);

  if (!data) return <div style={{ minHeight: "100vh", background: C.canvas }} />;

  return (
    <div style={{ fontFamily: FONT, background: C.canvas, color: C.text }} className="flex h-screen flex-col px-6 py-4">
      <div className="mb-3 shrink-0">
        <SiteNav />
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden rounded-2xl" style={{ background: C.pane, boxShadow: "0 2px 10px rgba(0,0,0,.06)" }}>
        <Rail />
        <ChatList counts={r.counts} typingWho={r.typingWho} />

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
      </div>
    </div>
  );
}
