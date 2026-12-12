// Admin "Agent room": the same live feed the /room screen shows, plus a box to
// post as the team (with @mentions) and one button that sets the whole studio off.
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { getCrew, getRoom, postRoomMessage, runFullStudio } from "@/lib/room-fns";
import LiveRoom from "@/components/room/LiveRoom";
import Mascot, { plushFor } from "@/components/owner-board/Mascot";

export function RoomTab({ business }) {
  const queryClient = useQueryClient();
  const fetchRoom = useServerFn(getRoom);
  const fetchCrew = useServerFn(getCrew);
  const post = useServerFn(postRoomMessage);
  const studio = useServerFn(runFullStudio);

  const { data: room } = useQuery({
    queryKey: ["room", business.id],
    queryFn: () => fetchRoom({ data: { business_id: business.id } }),
    refetchInterval: 3000,
  });
  const { data: crew = [] } = useQuery({ queryKey: ["crew"], queryFn: () => fetchCrew() });

  const [text, setText] = useState("");
  const [mentions, setMentions] = useState([]);
  const [busy, setBusy] = useState(false);

  const toggle = (id) =>
    setMentions((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]));

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["room", business.id] });

  const send = async () => {
    const content = text.trim();
    if (!content || busy) return;
    setBusy(true);
    try {
      const result = await post({ data: { business_id: business.id, content, mentions } });
      if (result?.ok === false) {
        toast.error(result.error || "Couldn't post that.");
      } else {
        setText("");
        setMentions([]);
        refresh();
        toast.success(mentions.length ? "Posted — the crew is on it" : "Posted to the room");
      }
    } catch (error) {
      toast.error(error?.message || "Couldn't post that.");
    } finally {
      setBusy(false);
    }
  };

  const startStudio = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await studio({ data: { business_id: business.id } });
      if (result?.ok === false) toast.error(result.error || "Couldn't start the studio.");
      else {
        refresh();
        toast.success("Full studio briefed — watch the room");
      }
    } catch (error) {
      toast.error(error?.message || "Couldn't start the studio.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-[24px] border border-border bg-card">
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <p className="eyebrow">Agent room</p>
          <p className="mt-1 text-sm text-muted-foreground">
            The crew's own room · live, refreshed every 3s
          </p>
        </div>
        <button
          type="button"
          onClick={startStudio}
          disabled={busy}
          className="guy-btn ml-auto bg-foreground px-4 py-2 text-xs text-background disabled:opacity-60"
        >
          {busy ? "Working…" : "Run full studio"}
        </button>
      </div>

      <div className="h-[420px] bg-[hsl(220_14%_95%)]">
        <LiveRoom data={room} className="[&_p]:text-inherit" />
      </div>

      <div className="space-y-3 border-t border-border p-4">
        <div className="flex flex-wrap gap-1.5">
          {crew.map((agent) => {
            const on = mentions.includes(agent.agent_id);
            return (
              <button
                key={agent.agent_id}
                type="button"
                onClick={() => toggle(agent.agent_id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-semibold transition-colors ${
                  on ? "border-foreground bg-foreground text-background" : "border-border bg-card text-muted-foreground"
                }`}
              >
                <Mascot variant={plushFor(agent.name, agent.role)} className="h-5 w-5" />
                @{agent.name}
              </button>
            );
          })}
        </div>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={3}
          placeholder="Post as the team. @mention whoever should pick it up…"
          className="w-full resize-none rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-foreground"
        />
        <div className="flex items-center justify-between gap-3">
          <p className="text-[12px] text-muted-foreground">
            {mentions.length ? `${mentions.length} mentioned — they'll reply in the room` : "No mentions — nobody wakes up"}
          </p>
          <button
            type="button"
            onClick={send}
            disabled={busy || !text.trim()}
            className="guy-btn bg-primary px-5 py-2 text-xs text-primary-foreground disabled:opacity-60"
          >
            {busy ? "Sending…" : "Post to the room"}
          </button>
        </div>
      </div>
    </div>
  );
}