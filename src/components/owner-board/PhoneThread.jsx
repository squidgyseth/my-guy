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
        {messages.length === 0 && (
          <p className="my-auto max-w-[86%] text-[12px] font-medium leading-snug text-sidewalk">
            No texts yet. Text him a job and he replies in about a minute.
          </p>
        )}
        {messages.map((message) => {
          const mine = message.from === "owner";
          return (
            <div key={message.id} className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
              <div
                className={cn(
                  "max-w-[82%] rounded-[16px] px-3 py-2 text-[12.5px] leading-snug",
                  mine
                    ? "rounded-br-md bg-ink text-white"
                    : "rounded-bl-md border border-line bg-paper text-ink",
                )}
              >
                {message.body}
              </div>
              <span className="eyebrow-sm mt-1 px-1 text-[9px] text-sidewalk">{message.at}</span>
            </div>
          );
        })}
        {sending && (
          <div className="flex items-center gap-1.5 self-start rounded-[16px] rounded-bl-md border border-line bg-paper px-3 py-2 text-[11px] font-medium text-sidewalk">
            <Loader2 className="h-3 w-3 animate-spin" /> your guy is typing…
          </div>
        )}
      </div>

      <form onSubmit={submit} className="flex items-center gap-2 border-t border-line px-3 py-3">
        <input
          ref={inputRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Text your guy…"
          aria-label="Text your guy"
          className="min-w-0 flex-1 rounded-full border border-line bg-paper px-4 py-3 text-[13px] font-medium text-ink outline-none placeholder:text-sidewalk focus:border-ink/25"
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          aria-label="Send text"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-white transition disabled:opacity-30"
        >
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4" strokeWidth={2.6} />}
        </button>
      </form>
    </div>
  );
}