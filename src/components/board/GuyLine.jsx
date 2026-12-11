import { useEffect, useRef, useState } from "react";
import { MessageSquare, Phone } from "lucide-react";
import { Plush, smsHref } from "@/components/board/parts";

const CHANNELS = [
  { key: "sms", label: "📱 SMS" },
  { key: "voice", label: "📞 Call" },
  { key: "whatsapp", label: "💬 WhatsApp" },
];

const QUICK = ["Just finished a job: ", "How am I doing on ChatGPT?", "Call me when you're free"];

function MiniBubble({ message }) {
  const out = message.direction === "out";
  if (message.channel === "voice") {
    return (
      <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-[13px] leading-snug text-white">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">📞 Call</p>
        <p className="mt-1 line-clamp-3">{message.body}</p>
      </div>
    );
  }
  return (
    <div className={`flex ${out ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-3 py-2 text-[13px] leading-snug ${
          out ? "bg-primary text-white" : "bg-white text-foreground"
        }`}
      >
        <span className="mr-1 text-[10px] opacity-70">{message.channel === "whatsapp" ? "💬" : "📱"}</span>
        {message.body}
      </div>
    </div>
  );
}

function CallTimer() {
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="tabular-nums">
      {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}
    </span>
  );
}

// The Guy Line: the owner's direct line to their guy, pinned on top of the
// board. Everything below it is a result; this is how you make more.
export function GuyLine({ board }) {
  const number = board.guy_number_raw;
  const display = board.guy_number || "Your guy's number";
  const preferred = board.business.preferred_channel;
  const messages = (board.messages || []).slice(-6);
  const calling = board.interview?.status === "calling";

  const lastInbound = [...messages].reverse().find((m) => m.direction === "in")?.id;
  const seen = useRef(lastInbound);
  const [shake, setShake] = useState(false);
  useEffect(() => {
    if (lastInbound && seen.current && lastInbound !== seen.current) {
      setShake(true);
      const id = setTimeout(() => setShake(false), 450);
      seen.current = lastInbound;
      return () => clearTimeout(id);
    }
    seen.current = lastInbound;
    return undefined;
  }, [lastInbound]);

  const endRef = useRef(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  return (
    <section className="board-rise relative overflow-hidden rounded-[1.75rem] bg-foreground p-5 text-background md:p-8">
      <div className="grid items-center gap-6 md:grid-cols-[1fr_300px]">
        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">Your guy</p>
          <p className="mt-2 font-heading text-4xl font-extrabold tracking-tight text-white md:text-5xl">{display}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={smsHref(number)} className="guy-btn h-12 bg-primary text-white hover:brightness-110">
              <MessageSquare className="h-5 w-5" aria-hidden="true" /> Text your guy
            </a>
            <a href={`tel:${String(number).replace(/[^\d+]/g, "")}`} className="guy-btn h-12 border-2 border-white/80 text-white hover:bg-white hover:text-foreground">
              <Phone className="h-5 w-5" aria-hidden="true" /> Call your guy
            </a>
            {preferred === "whatsapp" && number && (
              <a href={`https://wa.me/${String(number).replace(/\D/g, "")}`} className="guy-btn h-12 bg-emerald-500 text-white hover:brightness-110">
                WhatsApp
              </a>
            )}
          </div>
          <p className="mt-4 text-sm text-white/70">He picks up 24/7. Texts, calls and WhatsApp all go to the same guy.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {CHANNELS.map((c) => (
              <span
                key={c.key}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  c.key === preferred ? "bg-primary text-white" : "bg-white/10 text-white/80"
                }`}
              >
                {c.label}
                {c.key === preferred && " · preferred"}
              </span>
            ))}
          </div>
        </div>

        <div className={`relative mx-auto h-[300px] w-full max-w-[300px] rounded-[2rem] border-4 border-white/15 bg-[#13233a] p-3 ${shake ? "phone-shake" : ""}`}>
          {calling ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <div className="ring-pulse grid h-32 w-32 place-items-center rounded-full bg-white/10">
                <Plush name="intake" className="h-28 w-28" motion="plush-wiggle" />
              </div>
              <p className="font-heading text-lg font-bold text-white">Your guy is on the phone with you</p>
              <p className="text-sm text-primary">
                <CallTimer />
              </p>
            </div>
          ) : messages.length ? (
            <div className="flex h-full flex-col gap-2 overflow-y-auto pr-1">
              <p className="text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50">Live thread · all channels</p>
              {messages.map((m) => (
                <MiniBubble key={m.id} message={m} />
              ))}
              <div ref={endRef} />
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <Plush name="guy" className="h-24 w-24" motion="plush-bob" />
              <p className="rounded-2xl bg-white px-3 py-2 text-[13px] text-foreground">Text me anything. A job you finished, a photo, a question.</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {QUICK.map((q) => (
          <a
            key={q}
            href={smsHref(number, q)}
            className="shrink-0 rounded-full border border-white/25 px-4 py-2 text-sm font-medium text-white/90 transition-colors hover:border-primary hover:text-white"
          >
            “{q.trim()}”
          </a>
        ))}
      </div>
      {!board.business.sms_consent && (
        <p className="mt-3 text-xs text-white/50">Reply START to get texts from your guy.</p>
      )}
    </section>
  );
}

// On phones, Text and Call stay in thumb reach once the hero scrolls away.
export function StickyGuyBar({ number }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-border bg-background/95 p-3 backdrop-blur md:hidden">
      <a href={smsHref(number)} className="guy-btn h-12 flex-1 bg-primary text-white">
        <MessageSquare className="h-5 w-5" aria-hidden="true" /> Text
      </a>
      <a href={`tel:${String(number).replace(/[^\d+]/g, "")}`} className="guy-btn h-12 flex-1 bg-foreground text-background">
        <Phone className="h-5 w-5" aria-hidden="true" /> Call
      </a>
    </div>
  );
}
