import CardShell from "@/components/board/CardShell";
import Mascot from "@/components/board/Mascot";
import PhoneThread from "@/components/board/PhoneThread";

export default function TextsCard({ thread, call }) {
  return (
    <CardShell tone="caller" className="p-0">
      <div className="flex items-start justify-between gap-2 px-5">
        <div className="min-w-0">
          <p className="eyebrow text-ink/45">Texts</p>
          <h3 className="headline mt-1.5 text-[20px] text-ink">He replies in a minute</h3>
          {call?.value && (
            <p className="mt-1.5 truncate text-[11.5px] font-medium text-ink/55">
              Last call {call.value} · {call.sub}
            </p>
          )}
        </div>
        <Mascot variant="intake" className="-mt-1 h-[76px] w-[76px] shrink-0" />
      </div>

      <PhoneThread {...thread} />
    </CardShell>
  );
}