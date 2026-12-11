import { MessageSquare, Phone, MessageCircle } from "lucide-react";

const CHANNELS = [
  { value: "sms", label: "Text me", Icon: MessageSquare },
  { value: "voice", label: "Call me", Icon: Phone },
  { value: "whatsapp", label: "WhatsApp", Icon: MessageCircle },
];

export function ChannelPicker({ value, onChange }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {CHANNELS.map(({ value: channel, label, Icon }) => {
        const active = value === channel;
        return (
          <button
            key={channel}
            type="button"
            onClick={() => onChange(channel)}
            aria-pressed={active}
            className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-sm font-semibold transition-colors ${
              active
                ? "border-primary bg-accent text-foreground"
                : "border-border bg-background text-muted-foreground hover:bg-muted"
            }`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            {label}
          </button>
        );
      })}
    </div>
  );
}