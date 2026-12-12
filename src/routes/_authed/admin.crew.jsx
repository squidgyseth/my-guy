// Crew (owner: Mars). The nine agents that run the room, with their instructions
// and an on/off switch. Admin-only page; the runner skips a switched-off agent.
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import Mascot, { plushFor } from "@/components/owner-board/Mascot";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_authed/admin/crew")({
  head: () => ({ meta: [{ title: "Crew — My Guy Team" }] }),
  component: CrewPage,
});

async function loadAgents() {
  const page = await base44.entities.Agent.list({ sort: "created_date", limit: 50 });
  return Array.isArray(page) ? page : page.items || [];
}

function CrewPage() {
  const queryClient = useQueryClient();
  const { data: agents = [], isLoading } = useQuery({ queryKey: ["agents"], queryFn: loadAgents });

  return (
    <div className="space-y-6">
      <Link to="/admin" className="text-sm font-semibold text-muted-foreground hover:text-foreground">
        ← All businesses
      </Link>

      <div>
        <p className="eyebrow">The crew</p>
        <h1 className="display mt-2 text-4xl sm:text-5xl">
          Nine agents<span className="dot">.</span>
        </h1>
        <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-muted-foreground">
          They work in each business's room. Their instructions are what they're told before every turn.
        </p>
      </div>

      {isLoading && <div className="h-40 animate-pulse rounded-[24px] border border-border bg-card/60" />}

      <div className="grid gap-4 lg:grid-cols-2">
        {agents.map((agent) => (
          <AgentCard key={agent.id} agent={agent} onSaved={() => queryClient.invalidateQueries({ queryKey: ["agents"] })} />
        ))}
      </div>
    </div>
  );
}

function AgentCard({ agent, onSaved }) {
  const [prompt, setPrompt] = useState(agent.system_prompt || "");
  const [active, setActive] = useState(agent.active !== false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setPrompt(agent.system_prompt || "");
    setActive(agent.active !== false);
  }, [agent.id, agent.system_prompt, agent.active]);

  const dirty = prompt !== (agent.system_prompt || "") || active !== (agent.active !== false);

  const save = async () => {
    setBusy(true);
    try {
      await base44.entities.Agent.update(agent.id, { system_prompt: prompt, active });
      toast.success(`${agent.name} saved`);
      onSaved();
    } catch (error) {
      toast.error(error?.message || "Couldn't save that.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-[24px] border border-border bg-card p-4">
      <div className="flex items-start gap-3">
        <Mascot variant={plushFor(agent.name, agent.role)} className="h-14 w-14 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="font-heading text-lg font-bold leading-tight text-foreground">{agent.name}</p>
          <p className="text-[12.5px] text-muted-foreground">{agent.role || agent.description}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="eyebrow-sm text-sidewalk">{active ? "on" : "off"}</span>
          <Switch checked={active} onCheckedChange={setActive} aria-label={`${agent.name} active`} />
        </div>
      </div>

      <textarea
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        rows={7}
        className="mt-3 w-full resize-y rounded-2xl border border-border bg-background px-3 py-2 font-mono text-[11.5px] leading-relaxed outline-none focus:border-foreground"
      />

      <div className="mt-2 flex items-center justify-end">
        <button
          type="button"
          onClick={save}
          disabled={busy || !dirty}
          className="guy-btn bg-foreground px-4 py-2 text-xs text-background disabled:opacity-40"
        >
          {busy ? "Saving…" : "Save"}
        </button>
      </div>
    </div>
  );
}