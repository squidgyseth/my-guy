import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Phone, X } from "lucide-react";
import { FALLBACK_ANSWER, KNOWLEDGE, matchAnswer } from "@/lib/knowledge";
import { MT } from "@/lib/mt";

const SUGGESTIONS = [KNOWLEDGE[0], KNOWLEDGE[1], KNOWLEDGE[2], KNOWLEDGE[8]];

const GREETING = {
  id: "greeting",
  role: "assistant",
  text: "Ask about the work, the service area, or the hours. Every answer here comes from a page M&T publishes, with the link attached.",
};

export default function AskPanel({ open, onClose, extraAnswers = [] }) {
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const panelRef = useRef(null);
  const inputRef = useRef(null);
  const threadRef = useRef(null);
  const timerRef = useRef(null);
  const countRef = useRef(0);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    document.body.style.overflow = "hidden";
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 80);

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const nodes = panelRef.current.querySelectorAll(
        'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'
      );
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [open, onClose]);

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [messages, pending]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const ask = (value) => {
    const question = String(value || "").trim();
    if (!question || pending) return;
    countRef.current += 1;
    setMessages((current) => [
      ...current,
      { id: `q-${countRef.current}`, role: "user", text: question },
    ]);
    setInput("");
    setPending(true);

    timerRef.current = setTimeout(() => {
      const hit = matchAnswer(question, extraAnswers);
      countRef.current += 1;
      setMessages((current) => [
        ...current,
        {
          id: `a-${countRef.current}`,
          role: "assistant",
          text: hit ? hit.answer : FALLBACK_ANSWER,
          source: hit ? hit.source : null,
        },
      ]);
      setPending(false);
    }, 420);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ask-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-[460px] animate-in slide-in-from-right flex-col border-l border-ink/15 bg-paper shadow-[-30px_0_70px_-40px_rgba(26,26,27,0.6)] duration-300"
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink/10 px-5 py-5 sm:px-6">
          <div>
            <h2 id="ask-title" className="font-display text-[30px] leading-none">
              Ask M&amp;T
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-ink/55">
              Sourced from mtplumbing.com. Prototype, not a live chat.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close ask panel"
            className="-mr-2 -mt-2 flex h-11 w-11 items-center justify-center rounded-full text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div ref={threadRef} className="flex-1 overflow-y-auto px-5 py-6 sm:px-6">
          <div className="space-y-6" aria-live="polite">
            {messages.map((message) =>
              message.role === "user" ? (
                <div key={message.id} className="flex justify-end">
                  <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-ink px-4 py-3 text-sm leading-relaxed text-paper">
                    {message.text}
                  </p>
                </div>
              ) : (
                <div key={message.id} className="max-w-[95%]">
                  <p className="text-[15px] leading-[1.65] text-ink/85">{message.text}</p>
                  {message.source && (
                    <a
                      href={message.source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-ink/55 underline decoration-ink/25 underline-offset-4 hover:text-ink"
                    >
                      {message.source.label}
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )
            )}
            {pending && (
              <div className="flex gap-1.5" aria-label="Finding a sourced answer">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink/40" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink/40 [animation-delay:120ms]" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink/40 [animation-delay:240ms]" />
              </div>
            )}
          </div>

          {messages.length === 1 && (
            <div className="mt-8">
              <p className="text-xs text-ink/50">Common questions</p>
              <div className="mt-3 flex flex-col gap-2">
                {SUGGESTIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => ask(item.question)}
                    className="flex min-h-[44px] items-center justify-between gap-3 rounded-full border border-ink/15 px-4 py-2.5 text-left text-[13px] text-ink/80 transition-colors hover:border-ink/35 hover:text-ink"
                  >
                    {item.question}
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink/40" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-ink/10 px-5 py-4 sm:px-6">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              ask(input);
            }}
            className="flex items-center gap-2"
          >
            <label htmlFor="ask-input" className="sr-only">
              Your question
            </label>
            <input
              id="ask-input"
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about hours, areas, the work…"
              autoComplete="off"
              className="h-12 w-full rounded-full border border-ink/20 bg-bone/60 px-4 text-sm text-ink placeholder:text-ink/40 focus:border-ink/45 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || pending}
              aria-label="Send question"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-acid transition-opacity disabled:opacity-40"
            >
              <ArrowUp className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>
          <a
            href={MT.phoneHref}
            className="mt-3 inline-flex items-center gap-2 text-xs text-ink/60 transition-colors hover:text-ink"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            For an emergency, call {MT.phone}
          </a>
        </div>
      </aside>
    </div>
  );
}
