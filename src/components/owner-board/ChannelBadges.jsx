import { Check, MessageCircle, MessageSquare, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

const CHANNELS = [
  { key: "SMS", label: "SMS", Icon: MessageSquare },
  { key: "Call", label: "Call", Icon: Phone },
  { key: "WhatsApp", label: "WhatsApp", Icon: MessageCircle },
];

export default function ChannelBadges({ preferred = "SMS" }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {CHANNELS.map(({ key, label, Icon }) => {
        const active = key === preferred;
        return (
          <span
            key={key}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-[12px] font-semibold transition",
              active
                ? "border-mint/60 bg-mint/25 text-ink"
                : "border-line bg-card text-sidewalk",
            )}
          >
            <Icon className="h-3.5 w-3.5" strokeWidth={2.2} />
            {label}
            {active && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
          </span>
        );
      })}
    </div>
  );
}