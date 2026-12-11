import { Phone } from "lucide-react";
import { MT } from "@/lib/mt";

export default function PersistentActions({ onAsk }) {
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-30 flex items-center justify-between gap-3 sm:inset-x-6 sm:bottom-6">
      <a
        href={MT.phoneHref}
        className="pointer-events-auto inline-flex min-h-[48px] items-center gap-2 rounded-full bg-acid px-5 text-[13px] font-medium text-ink shadow-[0_18px_40px_-18px_rgba(26,26,27,0.85)] transition-transform duration-300 hover:-translate-y-0.5 sm:text-sm"
      >
        <Phone className="h-4 w-4" aria-hidden="true" />
        Call {MT.phone}
      </a>
      <button
        type="button"
        onClick={onAsk}
        className="pointer-events-auto inline-flex min-h-[48px] items-center gap-2 rounded-full bg-ink px-5 text-[13px] font-medium text-acid shadow-[0_18px_40px_-18px_rgba(26,26,27,0.85)] transition-transform duration-300 hover:-translate-y-0.5 sm:text-sm"
      >
        Ask
        <span
          className="flex h-5 w-5 items-center justify-center rounded-full border border-acid/40 font-mono text-[11px] leading-none"
          aria-hidden="true"
        >
          ?
        </span>
      </button>
    </div>
  );
}
