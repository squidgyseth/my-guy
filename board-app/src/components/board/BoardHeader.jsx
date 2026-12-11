import { Settings } from "lucide-react";
import Logo from "@/components/board/Logo";

export default function BoardHeader({ business, onOpenSettings }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-[1240px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5 text-ink">
          <Logo />
          <span className="headline text-[21px] leading-none">My Guy</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <div className="min-w-0 max-w-[52vw] text-right sm:max-w-none">
            <p className="truncate text-[13px] font-bold leading-tight tracking-[-0.02em] text-ink">
              {business.name}
            </p>
            <p className="eyebrow-sm mt-1 hidden truncate text-ink/40 sm:block">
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