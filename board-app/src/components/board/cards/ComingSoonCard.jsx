import CardShell from "@/components/board/CardShell";

export default function ComingSoonCard({ pick }) {
  return (
    <CardShell
      tone="copywriter"
      mascot="copywriter"
      plushSize="lg"
      eyebrow="Fresh content"
      title={pick?.value || "Boiler page"}
      note={pick?.sub || "The page he'd ship next, in your voice"}
    />
  );
}