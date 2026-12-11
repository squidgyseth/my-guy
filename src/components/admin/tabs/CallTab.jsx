import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Phone } from "lucide-react";
import { Panel, Pre } from "@/components/admin/Panel";
import { startCallNow, saveTranscriptManual } from "@/lib/call-fns";

export function CallTab({ business, interviews }) {
  const queryClient = useQueryClient();
  const startCall = useServerFn(startCallNow);
  const saveTranscript = useServerFn(saveTranscriptManual);

  const [call, setCall] = useState({ running: "", error: "", note: "" });
  const [paste, setPaste] = useState({ text: "", running: false, error: "", done: false });

  const latest = interviews?.[0];
  const hasPhone = Boolean(business?.phone);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["business", business.id] });

  const callThem = async (mode) => {
    setCall({ running: mode, error: "", note: "" });
    try {
      const result = await startCall({ data: { id: business.id, mode } });
      if (!result?.ok) {
        setCall({ running: "", error: result?.error || "The call didn't start.", note: "" });
        return;
      }
      await refresh();
      setCall({
        running: "",
        error: "",
        note: mode === "checkin" ? "Check-in call placed. Anything new lands here." : "Calling now — the transcript lands here when it ends.",
      });
    } catch (error) {
      setCall({ running: "", error: "The call didn't start. Give it another go.", note: "" });
    }
  };

  const submitTranscript = async () => {
    setPaste((current) => ({ ...current, running: true, error: "", done: false }));
    try {
      const result = await saveTranscript({ data: { id: business.id, transcript: paste.text } });
      if (!result?.ok) {
        setPaste((current) => ({ ...current, running: false, error: result?.error || "That didn't save." }));
        return;
      }
      await refresh();
      setPaste({ text: "", running: false, error: "", done: true });
    } catch (error) {
      setPaste((current) => ({ ...current, running: false, error: "That didn't save. Give it another go." }));
    }
  };

  return (
    <div className="space-y-5">
      <Panel
        title="Call them now"
        subtitle="Our guy rings the owner and learns the business in five minutes."
        action={
          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={() => callThem("interview")}
              disabled={!hasPhone || Boolean(call.running)}
              className="guy-btn bg-primary px-5 py-2.5 text-sm text-primary-foreground disabled:opacity-50"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {call.running === "interview" ? "Dialling…" : "Call them now"}
            </button>
            <button
              type="button"
              onClick={() => callThem("checkin")}
              disabled={!hasPhone || Boolean(call.running)}
              className="guy-btn border border-border bg-card px-4 py-2.5 text-sm text-foreground disabled:opacity-50"
            >
              {call.running === "checkin" ? "Dialling…" : "Check-in call"}
            </button>
          </div>
        }
      >
        <p className={`text-sm ${call.error ? "font-medium text-destructive" : "text-muted-foreground"}`}>
          {call.error ||
            call.note ||
            (hasPhone
              ? "Five-minute interview. The owner talks, our guy listens and fills the profile."
              : "No phone number on this business yet — add one on the Profile tab.")}
        </p>
      </Panel>

      {latest ? (
        <div className="space-y-5">
          <Panel title="Call summary">
            <p className="text-sm leading-relaxed text-foreground">{latest.summary || "No summary yet."}</p>
          </Panel>
          <Panel title="Transcript">
            <div className="max-h-80 overflow-auto whitespace-pre-wrap rounded-xl bg-foreground/[0.04] p-4 text-xs leading-relaxed text-foreground">
              {latest.transcript || "No transcript saved."}
            </div>
          </Panel>
          <Panel title="Extracted JSON">
            <Pre value={latest.extracted} />
          </Panel>
        </div>
      ) : (
        <Panel title="No call yet">
          <p className="text-sm text-muted-foreground">
            Once the call finishes, the transcript, summary and extracted details land here.
          </p>
        </Panel>
      )}

      <Panel title="Paste transcript manually" subtitle="Fallback if the call recording or webhook fails.">
        <textarea
          rows={6}
          value={paste.text}
          onChange={(event) => setPaste((current) => ({ ...current, text: event.target.value, done: false }))}
          placeholder="Paste the call transcript here…"
          className="w-full rounded-xl border border-input bg-background p-4 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={submitTranscript}
            disabled={paste.running || paste.text.trim().length < 20}
            className="guy-btn bg-foreground px-5 py-2.5 text-sm text-background disabled:opacity-50"
          >
            {paste.running ? "Reading it…" : "Save transcript & extract"}
          </button>
          <span className={`text-xs ${paste.error ? "font-medium text-destructive" : "text-muted-foreground"}`}>
            {paste.error || (paste.done ? "Saved — the profile and summary are updated." : "Pulls out services, quotes and the proud job.")}
          </span>
        </div>
      </Panel>
    </div>
  );
}