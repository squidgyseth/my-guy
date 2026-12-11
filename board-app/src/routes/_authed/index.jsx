import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import BoardHeader from "@/components/board/BoardHeader";
import GuyHero from "@/components/board/GuyHero";
import FilterChips from "@/components/board/FilterChips";
import BentoBoard from "@/components/board/BentoBoard";
import FloatingMascot from "@/components/board/FloatingMascot";
import SettingsSheet from "@/components/board/SettingsSheet";
import Mascot from "@/components/board/Mascot";
import getBoardItems from "@/components/board/BoardGrid";
import { loadBoardData, timeLabel } from "@/lib/board-data";
import { textYourGuy } from "@/lib/server-fns";
import { base44 } from "@/api/base44Client";

export const Route = createFileRoute("/_authed/")({
  head: () => ({
    meta: [
      { title: "Owner board · My Guy" },
      { name: "description", content: "What your guy shipped while you were on the tools." },
    ],
  }),
  component: OwnerBoard,
});

const SUGGESTION = "Two AI answers still skip you. Want me to fix them before Friday?";
const SUGGESTION_TEXT = "Fix the two AI answers that skip us before Friday.";

function OwnerBoard() {
  const [board, setBoard] = useState(null);
  const [filter, setFilter] = useState("all");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [rechecking, setRechecking] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const composerRef = useRef(null);

  useEffect(() => {
    loadBoardData().then(setBoard);
  }, []);

  if (!board) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Mascot variant="guy" className="bob h-24 w-24" />
          <p className="text-sm font-semibold text-sidewalk">Your guy is pulling the board together…</p>
        </div>
      </div>
    );
  }

  const send = async (text) => {
    const body = text.trim();
    if (!body || sending) return;
    const tempId = `temp-${Date.now()}`;
    setBoard((current) => ({
      ...current,
      thread: [...current.thread, { id: tempId, from: "owner", body, at: "now" }],
    }));
    setDraft("");
    setSending(true);
    try {
      const result = await textYourGuy({ data: { message: body } });
      setBoard((current) => ({
        ...current,
        thread: [
          ...current.thread.filter((message) => message.id !== tempId),
          { id: result.sent.id, from: "owner", body: result.sent.body, at: timeLabel(result.sent.sent_at) },
          { id: result.reply.id, from: "guy", body: result.reply.body, at: timeLabel(result.reply.sent_at) },
        ],
      }));
    } catch {
      setBoard((current) => ({
        ...current,
        thread: current.thread.filter((message) => message.id !== tempId),
      }));
      toast.error("Your guy didn't get that. Try again in a sec.");
    } finally {
      setSending(false);
    }
  };

  const recheck = async () => {
    if (rechecking) return;
    setRechecking(true);
    await new Promise((resolve) => setTimeout(resolve, 1400));
    setRechecking(false);

    const next = Math.min(board.score.now + 1, board.score.total);
    if (next === board.score.now) {
      toast("No change yet. The engines cache answers for a day.");
      return;
    }
    setBoard((current) => ({ ...current, score: { ...current.score, now: next } }));
    setCelebrate(true);
    setTimeout(() => setCelebrate(false), 3600);
    confetti({
      particleCount: 120,
      spread: 78,
      startVelocity: 44,
      origin: { y: 0.72 },
      colors: ["#EE5A2C", "#B3C8F6", "#F8DA7A", "#F2AECB", "#CCBDF6"],
    });
    toast.success(`Named in ${next} of ${board.score.total} AI answers`);
    if (board.business.id) {
      base44.entities.Business.update(board.business.id, { named_now: next });
    }
  };

  const saveSettings = async (next) => {
    try {
      if (board.settings.id) {
        await base44.entities.AgentSettings.update(board.settings.id, next);
      } else {
        await base44.entities.AgentSettings.create(next);
      }
      setBoard((current) => ({ ...current, settings: { ...current.settings, ...next } }));
      setSettingsOpen(false);
      toast.success("His settings are saved");
    } catch {
      toast.error("That didn't save. Try again.");
    }
  };

  const focusComposer = () => {
    composerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    composerRef.current?.focus();
  };

  const thread = {
    messages: board.thread,
    onSend: send,
    sending,
    draft,
    setDraft,
    inputRef: composerRef,
  };

  return (
    <div className="min-h-screen bg-background">
      <BoardHeader business={board.business} onOpenSettings={() => setSettingsOpen(true)} />

      <main className="mx-auto w-full max-w-[1240px] px-4 sm:px-6">
        <GuyHero
          business={board.business}
          score={board.score}
          preferredChannel={board.settings.channel || "SMS"}
          onText={focusComposer}
        />
      </main>

      <section className="mt-4 border-t border-line bg-panel">
        <div className="mx-auto w-full max-w-[1240px] px-4 pb-36 pt-6 sm:px-6">
          <p className="eyebrow text-ink/45">The board</p>

          <FilterChips value={filter} onChange={setFilter} />

          <div className="mt-3">
            <BentoBoard
              items={getBoardItems({ data: board, onRecheck: recheck, rechecking, thread })}
              filter={filter}
            />
          </div>
        </div>
      </section>

      <FloatingMascot suggestion={SUGGESTION} onAsk={() => send(SUGGESTION_TEXT)} celebrate={celebrate} />

      <SettingsSheet
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        settings={board.settings}
        onSave={saveSettings}
      />
    </div>
  );
}