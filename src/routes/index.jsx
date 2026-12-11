import { createFileRoute } from "@tanstack/react-router";
import { GuyFront } from "@/components/crew/GuyFront";
export const Route = createFileRoute("/")({
  component: CrewHome,
  head: () => ({ meta: [{ title: "My Guy · Crew Call" }] }),
});
function CrewHome() {
  return (
    <GuyFront
      primaryHref="/workspace"
      primaryLabel="Explore the workspace"
      exampleHref="/mt"
      ownerHref="/workspace"
      footer={
        <>
          <a href="/signup">Sign up</a>
          <a href="/privacy">Privacy policy</a>
          <a href="/terms">Terms</a>
        </>
      }
    >
      <p>
        See how a call becomes a draft, an approved local answer, and a page
        ready for your own domain.
      </p>
      <div className="gf-actions">
        <a className="gf-pill" href="/workspace">
          Open demo workspace ↗
        </a>
        <a className="gf-text" href="/mt">
          View M&amp;T example ↗
        </a>
      </div>
    </GuyFront>
  );
}
