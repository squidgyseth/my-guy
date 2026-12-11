import CardShell from "@/components/board/CardShell";

export default function StatCard({ label, value, sub, tone = "critic", mascot }) {
  return (
    <CardShell tone={tone} mascot={mascot} plushSize="md">
      <p className="numeral text-[42px] text-ink">{value}</p>
      <p className="mt-2 text-[14px] font-bold tracking-[-0.02em] text-ink">{label}</p>
      <p className="mt-auto pt-1.5 text-[11.5px] font-medium leading-snug text-ink/55">{sub}</p>
    </CardShell>
  );
}