import { Settings } from "lucide-react";
import Logo from "@/components/owner-board/Logo";

export default function BoardHeader({ business, onOpenSettings }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Logo />
          <div className="leading-none">
            <span className="block text-[19px] font-bold leading-none tracking-[-0.03em] text-ink">My Guy</span>
            <span className="eyebrow-sm mt-1 block text-sidewalk">Owner board</span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="min-w-0 max-w-[52vw] text-right sm:max-w-none">
            <p className="truncate text-[13px] font-semibold leading-tight tracking-[-0.01em] text-ink sm:text-sm">
              {business.name}
            </p>
            <p className="eyebrow-sm mt-1 hidden truncate text-sidewalk sm:block">
              {business.neighborhood} · since {business.since}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open your guy's settings"
            className="grid h-11 w-11 place-items-center rounded-full border border-line bg-card text-ink transition duration-200 hover:-translate-y-0.5 hover:border-ink/25 active:translate-y-0"
          >
            <Settings className="h-[19px] w-[19px]" strokeWidth={2} />
          </button>
        </div>
      </div>
    </header>
  );
}