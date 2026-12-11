import { cn } from "@/lib/utils";
import Mascot from "@/components/board/Mascot";
import { TONE_CLASS } from "@/components/board/crew";

const PLUSH_SIZE = {
  sm: "h-16 w-16",
  md: "h-20 w-20",
  lg: "h-24 w-24",
  xl: "h-28 w-28",
};

/**
 * A crew tile: 24px pastel block, no border, no shadow. The plush sits big on
 * top, then the bold title and one line underneath, then the tile's own data.
 */
export default function CardShell({
  children,
  className,
  tone = "white",
  mascot,
  plushSize = "lg",
  eyebrow,
  title,
  note,
  action,
}) {
  return (
    <div
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-[24px] p-5 sm:p-6",
        TONE_CLASS[tone],
        className,
      )}
    >
      {(mascot || action) && (
        <div className="flex items-start justify-between gap-3">
          {mascot ? (
            <Mascot variant={mascot} className={cn("shrink-0", PLUSH_SIZE[plushSize])} />
          ) : (
            <span />
          )}
          {action}
        </div>
      )}

      {eyebrow && <p className="eyebrow mt-3 text-ink/45">{eyebrow}</p>}
      {title && <h3 className="headline mt-1.5 text-[20px] text-ink sm:text-[22px]">{title}</h3>}
      {note && <p className="mt-1.5 text-[12px] font-medium leading-snug text-ink/55">{note}</p>}

      <div className="mt-3 flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}