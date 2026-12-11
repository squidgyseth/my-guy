import CardShell from "@/components/owner-board/CardShell";
import { cn } from "@/lib/utils";

const DARK = ["blue", "moss"];

export default function StatCard({ label, value, sub, tone = "butter", mascot }) {
  const dark = DARK.includes(tone);

  return (
    <CardShell tone={tone} mascot={mascot} plushSize="md" className="p-4 sm:p-5">
      <p className={cn("eyebrow", dark ? "text-white/65" : "text-ink/50")}>{label}</p>
      <p className={cn("numeral mt-2.5 text-[40px] sm:text-[48px]", dark ? "text-white" : "text-ink")}>
        {value}
      </p>
      <p
        className={cn(
          "mt-auto max-w-[58%] pt-3 text-[11px] font-medium leading-tight",
          dark ? "text-white/70" : "text-ink/55",
        )}
      >
        {sub}
      </p>
    </CardShell>
  );
}