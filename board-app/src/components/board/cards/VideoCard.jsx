import CardShell from "@/components/board/CardShell";

// Video made by the Video Editor from the business's real facts. Draft until the owner says yes.
export default function VideoCard({ src = "/video/mt-promo.mp4", poster = "/video/mt-promo.jpg" }) {
  return (
    <CardShell tone="white" className="p-3">
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="eyebrow">Video · Video Editor</span>
        <span className="eyebrow-sm rounded-full border border-line px-2 py-1">draft</span>
      </div>
      <div className="relative mt-2 min-h-0 flex-1 overflow-hidden rounded-[14px] bg-black">
        <video
          src={src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          controls
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <p className="mt-2 px-1 text-[11px] font-medium leading-tight opacity-70">
        Waiting for your OK before it goes anywhere.
      </p>
    </CardShell>
  );
}
