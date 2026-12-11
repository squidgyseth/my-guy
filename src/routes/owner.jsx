// Owner board (owner: Mars): the Base44-designed board (board-app/) and the app's
// real owner board. Every tile reads M&T's live records, polled every 3s, so a
// reset shows the working states instead of a recorded run.
import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import BoardHeader from "@/components/owner-board/BoardHeader";
import GuyHero from "@/components/owner-board/GuyHero";
import LiveCallBanner from "@/components/owner-board/LiveCallBanner";
import ActivityTicker from "@/components/owner-board/ActivityTicker";
import FilterChips from "@/components/owner-board/FilterChips";
import BentoBoard from "@/components/owner-board/BentoBoard";
import FloatingMascot from "@/components/owner-board/FloatingMascot";
import OasisBubble from "@/components/oasis/OasisBubble";
import getBoardItems from "@/components/owner-board/BoardGrid";
import ResetDemoButton from "@/components/admin/ResetDemoButton";
import { getBoardData } from "@/lib/board-fns";
import { buildOwnerBoard } from "@/lib/owner-board-live";
import { ownerBoardData } from "@/lib/owner-board-data";
import { useAuth } from "@/lib/AuthContext";

// Survives remounts (the auth wrapper remounts the page while it retries).
const PAGE_LOADED_AT = Date.now();

export const Route = createFileRoute("/owner")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Owner board · M&T Plumbing & Heating · My Guy" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800&family=Geist+Mono:wght@400;500&display=swap" }],
  }),
  component: OwnerBoard,
});

function OwnerBoard() {
  const { user } = useAuth();
  const fetchBoard = useServerFn(getBoardData);
  const { data: live, isError } = useQuery({ queryKey: ["board"], queryFn: () => fetchBoard(), refetchInterval: 3000, retry: 1 });
  // No backend reachable (e.g. a local preview): show the recorded M&T run instead of spinning.
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const waited = Date.now() - PAGE_LOADED_AT > 4000;
  const offline = !live?.business && (isError || waited);

  const [filter, setFilter] = useState("all");
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState([]);
  const composerRef = useRef(null);

  const board = useMemo(() => (offline ? ownerBoardData() : buildOwnerBoard(live)), [live, offline]);

  const send = (text) => {
    const body = text.trim();
    if (!body) return;
    setSent((list) => [...list, { id: `local-${Date.now()}`, from: "owner", body, at: "now" }]);
    setDraft("");
    toast.success("Sent to your guy");
  };

  const focusComposer = () => {
    composerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    composerRef.current?.focus();
  };

  const thread = {
    messages: [...board.thread, ...sent],
    onSend: send,
    sending: false,
    draft,
    setDraft,
    inputRef: composerRef,
  };

  const header = (
    <BoardHeader
      business={board.business}
      onOpenSettings={() => toast("Settings come with your account")}
      actions={user?.role === "admin" ? <ResetDemoButton /> : null}
    />
  );

  return (
    <div className="owner-board min-h-screen">
      {header}
      <main className="mx-auto w-full max-w-[1240px] px-4 pb-36 sm:px-6">
        {live || offline ? (
          <>
            {board.liveCall && <LiveCallBanner startedAt={board.liveCall.startedAt} />}
            <GuyHero
              business={board.business}
              score={board.score}
              preferredChannel={board.settings.channel}
            />
            <ActivityTicker items={board.activity} />
            <FilterChips value={filter} onChange={setFilter} />
            <div className="mt-3">
              <BentoBoard
                items={getBoardItems({
                  data: board,
                  onRecheck: () => toast("No change yet. The engines cache answers for a day."),
                  rechecking: false,
                  thread,
                })}
                filter={filter}
              />
            </div>
          </>
        ) : (
          <p className="eyebrow py-24 text-center text-sidewalk">Loading your board…</p>
        )}
      </main>
      <OasisBubble callActive={Boolean(board.liveCall)} />
      <FloatingMascot
        suggestion="5 minutes on the phone and your site, press and clip can go out."
        onAsk={() => send("Call me today about the site and press.")}
        celebrate={false}
      />
    </div>
  );
}