import CardShell from "@/components/owner-board/CardShell";

export default function ComingSoonCard({ pick }) {
  return (
    <CardShell tone="moss" mascot="copywriter" plushSize="sm">
      <div className="flex items-center gap-2">
        <span className="eyebrow text-white/65">Fresh content</span>
        <span className="eyebrow-sm rounded-full border border-white/25 px-2 py-1 text-white/70">next</span>
      </div>

      <p className="mt-3 max-w-[72%] text-[17px] font-semibold leading-tight tracking-[-0.03em] text-white">
        {pick?.value || "Boiler page"}
      </p>
      <p className="mt-1.5 max-w-[64%] text-[11px] font-medium leading-tight text-white/70">
        {pick?.sub || "The page he'd ship next, in your voice"}
      </p>
    </CardShell>
  );
}