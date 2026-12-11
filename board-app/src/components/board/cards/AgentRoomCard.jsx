import Mascot, { plushFor } from "@/components/board/Mascot";
import CardShell from "@/components/board/CardShell";
import { CREW, CREW_ORDER, TONE_CLASS } from "@/components/board/crew";
import { cn } from "@/lib/utils";

export default function AgentRoomCard({ agents }) {
  const byCrew = {};
  agents.forEach((agent) => {
    byCrew[plushFor(agent.name, agent.role)] = agent;
  });

  return (
    <CardShell
      tone="white"
      eyebrow="The crew"
      title="One job. Five sets of hands."
      action={
        <span className="eyebrow-sm inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-ink/45">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" /> working
        </span>
      }
    >
      <div className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-3 lg:grid-cols-5">
        {CREW_ORDER.map((key) => {
          const crew = CREW[key];
          const agent = byCrew[key];
          return (
            <div key={key} className={cn("flex flex-col rounded-[18px] p-3", TONE_CLASS[crew.tone])}>
              <Mascot variant={key} className="h-20 w-20" />
              <p className="mt-2 text-[13px] font-bold tracking-[-0.02em] text-ink">{crew.label}</p>
              <p className="mt-0.5 line-clamp-2 text-[10.5px] font-medium leading-tight text-ink/55">
                {agent?.role || crew.note}
              </p>
            </div>
          );
        })}
      </div>
    </CardShell>
  );
}