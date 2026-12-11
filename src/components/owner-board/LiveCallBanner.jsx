import { useEffect, useState } from "react";
import Mascot from "@/components/owner-board/Mascot";

function elapsed(startedAt) {
  const start = new Date(startedAt || 0).getTime();
  if (!start) return 0;
  return Math.max(0, Math.floor((Date.now() - start) / 1000));
}

// While a Vapi call is live, the board says so in the owner's face: a pulsing
// orange ring around the caller plush and a timer that runs.
export default function LiveCallBanner({ startedAt }) {
  const [seconds, setSeconds] = useState(() => elapsed(startedAt));

  useEffect(() => {
    setSeconds(elapsed(startedAt));
    const timer = setInterval(() => setSeconds(elapsed(startedAt)), 1000);
    return () => clearInterval(timer);
  }, [startedAt]);

  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <section className="card-in mt-4 overflow-hidden rounded-[20px] bg-ink p-5 text-paper sm:mt-6 sm:p-7">
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <div className="relative h-[96px] w-[96px] shrink-0">
          <span className="absolute inset-0 animate-ping rounded-full border-2 border-brand" aria-hidden="true" />
          <span className="absolute inset-0 rounded-full border-2 border-brand" aria-hidden="true" />
          <Mascot variant="intake" className="absolute inset-0 h-full w-full p-1" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="eyebrow text-brand">Live call</p>
          <h2 className="headline mt-2 text-[24px] leading-[1.05] text-paper sm:text-[30px]">
            Your guy is on the phone with you
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-paper/60">
            He's listening now. Your board fills in as he goes.
          </p>
        </div>

        <div className="shrink-0 sm:text-right">
          <p className="numeral text-[38px] text-brand sm:text-[44px]">{clock}</p>
          <p className="eyebrow-sm mt-1 text-paper/50">On the call</p>
        </div>
      </div>
    </section>
  );
}