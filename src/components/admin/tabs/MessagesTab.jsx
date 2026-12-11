import { Panel } from "@/components/admin/Panel";

// One thread per business. SMS, voice and WhatsApp land in the same place, each
// message tagged with the channel it came from or went out on.

const CHANNELS = {
  sms: { label: "SMS", className: "bg-chart-3/15 text-chart-3" },
  voice: { label: "Voice", className: "bg-chart-4/25 text-foreground" },
  whatsapp: { label: "WhatsApp", className: "bg-primary/15 text-primary" },
  web: { label: "Web", className: "bg-muted text-muted-foreground" },
};

const STATUS = {
  not_sent: { label: "not sent", className: "bg-muted text-muted-foreground" },
  failed: { label: "failed", className: "bg-destructive/10 text-destructive" },
};

function stamp(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/London",
  });
}

function Tag({ children, className }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${className}`}>
      {children}
    </span>
  );
}

function Bubble({ message }) {
  const channel = CHANNELS[message.channel] || CHANNELS.web;
  const status = STATUS[message.status];
  const outbound = message.direction === "out";

  return (
    <div className={`flex ${outbound ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-[1.1rem] px-4 py-3 sm:max-w-[75%] ${
          outbound ? "bg-primary/10" : "bg-muted"
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <Tag className={channel.className}>{channel.label}</Tag>
          {status && <Tag className={status.className}>{status.label}</Tag>}
          <span className="text-[11px] text-muted-foreground">{stamp(message.created_date)}</span>
        </div>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground">{message.body}</p>
      </div>
    </div>
  );
}

export function MessagesTab({ messages }) {
  if (!messages?.length) {
    return (
      <Panel title="Messages">
        <p className="text-sm text-muted-foreground">
          Nothing yet. Every text, call summary and WhatsApp message lands here in one thread.
        </p>
      </Panel>
    );
  }

  return (
    <Panel title="Messages" subtitle="One thread — texts, call summaries and WhatsApp together.">
      <div className="space-y-3">
        {messages.map((message) => (
          <Bubble key={message.id} message={message} />
        ))}
      </div>
      <p className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">
        Texts send through Twilio or sms-gate.app once the provider is set. Until then every reply is saved here as not
        sent.
      </p>
    </Panel>
  );
}