const STATUS_TEXT = {
  sent: "sent",
  delivered: "delivered",
  failed: "failed",
};

const CHANNEL_TEXT = { sms: "SMS", whatsapp: "WhatsApp", web: "Web", voice: "Call" };

function statusLine(message) {
  if (message.status === "not_sent" && message.status_reason === "no_consent") return "not sent: no text consent";
  return STATUS_TEXT[message.status] || "not sent: carrier registration pending";
}

function timeOf(message) {
  if (!message.created_date) return "";
  return new Date(message.created_date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

// One message on the big screen: owner on the left, the guy on the right, a
// call summary as a phone card. Delivery status sits under the bubble.
export function ChatBubble({ message }) {
  const out = message.direction === "out";
  const call = message.channel === "voice";
  const time = timeOf(message);

  const meta = call
    ? time
    : out
      ? [statusLine(message), time].filter(Boolean).join(" · ")
      : [CHANNEL_TEXT[message.channel] || "SMS", time].filter(Boolean).join(" · ");

  return (
    <div className={`flex ${out ? "justify-end" : "justify-start"}`}>
      <div className={`flex max-w-[85%] flex-col gap-1.5 sm:max-w-[70%] ${out ? "items-end" : "items-start"}`}>
        {call ? (
          <div className="rounded-2xl border border-border bg-card px-5 py-4 text-left shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">📞 Call</p>
            <p className="mt-2 text-lg leading-relaxed text-foreground">{message.body}</p>
          </div>
        ) : (
          <div
            className={`rounded-2xl px-5 py-4 text-lg leading-relaxed ${
              out ? "bg-primary text-primary-foreground" : "border border-border bg-card text-foreground"
            }`}
          >
            {message.body}
          </div>
        )}
        {meta && <p className="px-1 text-xs text-muted-foreground">{meta}</p>}
      </div>
    </div>
  );
}