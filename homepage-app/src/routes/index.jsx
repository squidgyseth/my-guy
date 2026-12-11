import { createFileRoute } from "@tanstack/react-router";
import { GuyFront } from "@/components/crew/GuyFront";

export const Route = createFileRoute("/")({
  component: CrewHome,
  head: () => ({ meta: [{ title: "My Guy · Crew Call" }] }),
});

// Set these in the assembled app when the other teams' destinations are available.
const workspace = import.meta.env.VITE_WORKSPACE_URL;
const example = import.meta.env.VITE_EXAMPLE_URL;

function CrewHome() {
  return (
    <GuyFront
      primaryHref={workspace || "#guy-start"}
      primaryLabel={workspace ? "Explore the workspace" : "Get started"}
      exampleHref={example}
      ownerHref={workspace}
    >
      <p>
        See how a call becomes a draft, an approved local answer, and a page
        ready for your own domain.
      </p>
      <div className="gf-actions">
        {workspace ? (
          <a className="gf-pill" href={workspace}>
            Open demo workspace ↗
          </a>
        ) : (
          <a className="gf-pill" href="#guy-crew">
            Meet the crew ↑
          </a>
        )}
        {example && (
          <a className="gf-text" href={example}>
            View M&amp;T example ↗
          </a>
        )}
      </div>
    </GuyFront>
  );
}
