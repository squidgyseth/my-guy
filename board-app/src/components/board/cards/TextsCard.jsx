import CardShell from "@/components/board/CardShell";
import Mascot from "@/components/board/Mascot";
import PhoneThread from "@/components/board/PhoneThread";

export default function TextsCard({ thread, call }) {
  return (
    <CardShell tone="white" className="p-0">
      <div className="flex items-start justify-between gap-2 px-4 pb-2 pt-4">
        <div className="min-w-0">
          <p className="eyebrow text-sidewalk">Texts</p>
          <p className="mt-1.5 text-[15px] font-semibold leading-tight tracking-[-0.02em] text-ink">
            He replies in about a minute
          </p>
          {call?.value && (
            <p className="mt-1.5 truncate text-[11px] font-medium text-sidewalk">
              Last call {call.value} · {call.sub}
            </p>
          )}
        </div>
        <Mascot variant="intake" className="-mt-1 h-[92px] w-[92px] shrink-0" />
      </div>

      <PhoneThread {...thread} />
    </CardShell>
  );
}