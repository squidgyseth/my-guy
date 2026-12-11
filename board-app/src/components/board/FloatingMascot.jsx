import { useState } from "react";
import { X } from "lucide-react";
import Mascot from "@/components/board/Mascot";
import Pill from "@/components/board/Pill";

export default function FloatingMascot({ suggestion, onAsk, celebrate = false }) {
  const [open, setOpen] = useState(true);
  if (!open) return null;

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex items-end gap-1 sm:bottom-6 sm:right-6">
      <div className="pointer-events-auto relative mb-4 max-w-[210px] rounded-[24px] rounded-br-md border border-line bg-card px-3.5 py-3 sm:max-w-[240px]">
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Hide your guy"
          className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border border-line bg-card text-ink/45 transition hover:text-ink"
        >
          <X className="h-3 w-3" strokeWidth={3} />
        </button>
        <p className="text-[12.5px] font-semibold leading-snug tracking-[-0.01em] text-ink">{suggestion}</p>
        <Pill onClick={onAsk} className="mt-2 min-h-9 px-3.5 text-[11.5px]">
          Text him this
        </Pill>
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