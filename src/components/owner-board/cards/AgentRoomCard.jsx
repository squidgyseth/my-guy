import Mascot, { plushFor } from "@/components/owner-board/Mascot";
import CardShell from "@/components/owner-board/CardShell";

const handle = (name) => `@${name.toLowerCase().replace(/[^a-z0-9]+/g, "")}`;

// The room itself: the crew's latest messages, newest first, live from RoomMessage.
// With nothing in the room yet it falls back to the crew list.
export default function AgentRoomCard({ agents = [], room = [] }) {
  const latest = room.slice(0, 4);

  return (
    <CardShell tone="white">
      <div className="flex items-center gap-2">
        <span className="eyebrow text-sidewalk">Agent room</span>
        <span className="eyebrow-sm inline-flex items-center gap-1.5 rounded-full border border-line px-2 py-1 text-sidewalk">
          <span className="h-1.5 w-1.5 rounded-full bg-mint" /> {latest.length ? "live" : "working"}
        </span>
      </div>

      {latest.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {latest.map((message) => (
            <li key={message.id} className="flex min-w-0 items-start gap-2">
              <Mascot variant={plushFor(message.name)} className="h-8 w-8 shrink-0" />
              <div className="min-w-0">
                <p className="eyebrow-sm truncate text-[10px] text-ink">{handle(message.name)}</p>
                <p className="line-clamp-2 text-[11.5px] leading-snug text-sidewalk">{message.text}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-auto grid grid-cols-2 gap-x-4 gap-y-3 pb-1 pt-4 sm:grid-cols-3">
          {agents.map((agent) => (
            <div key={agent.name} className="flex min-w-0 items-center gap-2">
              <Mascot variant={plushFor(agent.name, agent.role)} className="h-14 w-14 shrink-0" />
              <div className="min-w-0">
                <p className="eyebrow-sm truncate text-[10px] text-ink">{handle(agent.name)}</p>
                <p className="mt-0.5 line-clamp-2 text-[10px] font-medium leading-tight text-sidewalk">
                  {agent.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </CardShell>
  );
}