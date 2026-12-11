import { useState } from "react";
import { ArrowRight, X } from "lucide-react";
import Mascot from "@/components/owner-board/Mascot";

export default function FloatingMascot({ suggestion, onAsk, celebrate = false }) {
  const [open, setOpen] = useState(true);
  if (!open) return null;

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex items-end gap-1 sm:bottom-6 sm:right-6">
      <div className="pointer-events-auto relative mb-4 max-w-[210px] rounded-[20px] rounded-br-md border border-line bg-card px-3.5 py-3 sm:max-w-[240px]">
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Hide your guy"
          className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border border-line bg-card text-sidewalk transition hover:text-ink"
        >
          <X className="h-3 w-3" strokeWidth={3} />
        </button>
        <p className="text-[12.5px] font-semibold leading-snug tracking-[-0.01em] text-ink">{suggestion}</p>
        <button
          type="button"
          onClick={onAsk}
          className="mt-2 inline-flex min-h-[36px] items-center gap-1 rounded-full bg-brand px-3.5 text-[11.5px] font-semibold text-white transition hover:bg-[#F03F13]"
        >
          Text him this <ArrowRight className="h-3 w-3" strokeWidth={3} />
        </button>
      </div>

      <Mascot
        variant="guy"
        alt="Your guy"
        className={`bob pointer-events-auto h-24 w-24 shrink-0 transition-transform duration-500 sm:h-28 sm:w-28 ${
          celebrate ? "scale-105" : ""
        }`}
      />
    </div>
  );
}