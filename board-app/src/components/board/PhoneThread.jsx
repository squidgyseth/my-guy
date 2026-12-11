import { useEffect, useRef } from "react";
import { ArrowUp, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function PhoneThread({ messages, onSend, sending, inputRef, draft, setDraft }) {
  const listRef = useRef(null);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, [messages.length, sending]);

  const submit = (event) => {
    event.preventDefault();
    if (!draft.trim() || sending) return;
    onSend(draft.trim());
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div ref={listRef} className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 py-3">
        {messages.map((message) => {
          const mine = message.from === "owner";
          return (
            <div key={message.id} className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
              <div
                className={cn(
                  "max-w-[82%] rounded-[16px] px-3 py-2 text-[12.5px] leading-snug",
                  mine ? "rounded-br-md bg-ink text-white" : "rounded-bl-md bg-card text-ink",
                )}
              >
                {message.body}
              </div>
              <span className="eyebrow-sm mt-1 px-1 text-ink/40">{message.at}</span>
            </div>
          );
        })}
        {sending && (
          <div className="flex items-center gap-1.5 self-start rounded-[16px] rounded-bl-md bg-card px-3 py-2 text-[11px] font-medium text-ink/55">
            <Loader2 className="h-3 w-3 animate-spin" /> your guy is typing…
          </div>
        )}
      </div>

      <form onSubmit={submit} className="flex items-center gap-2 border-t border-ink/10 px-3 py-3">
        <input
          ref={inputRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Text your guy…"
          aria-label="Text your guy"
          className="min-w-0 flex-1 rounded-full border border-ink/10 bg-card px-4 py-3 text-[13px] font-medium text-ink outline-none placeholder:text-ink/40 focus:border-ink/30"
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          aria-label="Send text"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-white transition hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-30"
        >
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4" strokeWidth={2.6} />}
        </button>
      </form>
    </div>
  );
}