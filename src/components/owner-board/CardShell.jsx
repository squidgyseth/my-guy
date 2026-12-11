import { cn } from "@/lib/utils";
import Mascot from "@/components/owner-board/Mascot";

const TONES = {
  white: "border-line bg-card text-ink",
  blue: "border-cobalt bg-cobalt text-white",
  moss: "border-moss bg-moss text-white",
  lilac: "border-lilac bg-lilac text-ink",
  butter: "border-butter bg-butter text-ink",
  blossom: "border-blossom bg-blossom text-ink",
  mist: "border-mist bg-mist text-ink",
};

const PLUSH_SIZE = {
  sm: "h-20 w-20",
  md: "h-[104px] w-[104px]",
  lg: "h-32 w-32",
  xl: "h-[152px] w-[152px]",
};

export default function CardShell({
  children,
  className,
  tone = "white",
  mascot,
  plushSize = "md",
}) {
  return (
    <div
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[20px] border p-4 transition duration-300 ease-out hover:-translate-y-0.5",
        TONES[tone],
        className,
      )}
    >
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">{children}</div>
      {mascot && (
        <Mascot
          variant={mascot}
          className={cn(
            "absolute -bottom-1 -right-1 transition-transform duration-500 ease-out group-hover:scale-[1.04]",
            PLUSH_SIZE[plushSize],
          )}
        />
      )}
    </div>
  );
}