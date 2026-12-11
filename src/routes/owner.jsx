// Owner board (owner: Mars): the Base44-designed board (board-app/, "My Guy Board")
// ported into the main app and fed with M&T's real results instead of sample rows.
import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import BoardHeader from "@/components/owner-board/BoardHeader";
import GuyHero from "@/components/owner-board/GuyHero";
import FilterChips from "@/components/owner-board/FilterChips";
import BentoBoard from "@/components/owner-board/BentoBoard";
import FloatingMascot from "@/components/owner-board/FloatingMascot";
import getBoardItems from "@/components/owner-board/BoardGrid";
import { ownerBoardData } from "@/lib/owner-board-data";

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
  const [board, setBoard] = useState(ownerBoardData);
  const [filter, setFilter] = useState("all");
  const [draft, setDraft] = useState("");
  const composerRef = useRef(null);

  const send = (text) => {
    const body = text.trim();
    if (!body) return;
    setBoard((b) => ({ ...b, thread: [...b.thread, { id: `o-${Date.now()}`, from: "owner", body, at: "now" }] }));
    setDraft("");
    toast.success("Sent to your guy");
  };

  const focusComposer = () => {
    composerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    composerRef.current?.focus();
  };

  const thread = { messages: board.thread, onSend: send, sending: false, draft, setDraft, inputRef: composerRef };

  return (
    <div className="owner-board min-h-screen">
      <BoardHeader business={board.business} onOpenSettings={() => toast("Settings come with your account")} />
      <main className="mx-auto w-full max-w-[1240px] px-4 pb-36 sm:px-6">
        <GuyHero business={board.business} score={board.score} preferredChannel="SMS" onText={focusComposer} />
        <FilterChips value={filter} onChange={setFilter} />
        <div className="mt-3">
          <BentoBoard
            items={getBoardItems({ data: board, onRecheck: () => toast("No change yet. The engines cache answers for a day."), rechecking: false, thread })}
            filter={filter}
          />
        </div>
      </main>
      <FloatingMascot suggestion="5 minutes on the phone and your site, press and clip can go out." onAsk={() => send("Call me today about the site and press.")} celebrate={false} />
    </div>
  );
}
