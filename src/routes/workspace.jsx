import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import PrototypeFooter from "@/components/site/PrototypeFooter";
import SwitchBar from "@/components/site/SwitchBar";
import { cn } from "@/lib/utils";

const TABS = [
  { to: "/workspace", label: "Content" },
  { to: "/workspace/leads", label: "Leads" },
  { to: "/workspace/visibility", label: "Visibility" },
  { to: "/workspace/press", label: "Press" },
  { to: "/workspace/handoff", label: "Handoff" },
];

export const Route = createFileRoute("/workspace")({
  head: () => ({
    meta: [
      { title: "Demo owner workspace — M&T Plumbing & Heating" },
      {
        name: "description",
        content:
          "A separately labeled demo workspace for the M&T Plumbing & Heating microsite: review a draft answer, approve it to the public page, and read the honest empty states for leads and visibility.",
      },
    ],
  }),
  component: WorkspaceLayout,
});

function WorkspaceLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <div className="mt-example-theme min-h-[100svh] bg-bone">
      <SwitchBar current="workspace" />
      <main className="pt-16">
        <div className="border-b border-ink/12 bg-paper/70">
          <div className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-6 lg:px-10">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="text-xs text-ink/55">Demo owner workspace · sample data only</p>
                <h1 className="mt-2 font-display text-[clamp(2rem,4.2vw,3.4rem)] leading-none">
                  M&amp;T Plumbing &amp; Heating
                </h1>
              </div>
              <Link
                to="/mt"
                className="inline-flex min-h-[44px] items-center text-[13px] text-ink/70 underline decoration-ink/25 underline-offset-4 transition-colors hover:text-ink"
              >
                Open the public page
              </Link>
            </div>

            <nav aria-label="Workspace sections" className="no-scrollbar mt-7 flex gap-1 overflow-x-auto">
              {TABS.map((tab) => {
                const active =
                  tab.to === "/workspace" ? pathname === "/workspace" : pathname.startsWith(tab.to);
                return (
                  <Link
                    key={tab.to}
                    to={tab.to}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "min-h-[44px] whitespace-nowrap rounded-t-sm px-4 py-3 text-[13px] transition-colors",
                      active
                        ? "bg-bone text-ink shadow-[inset_0_-2px_0_0_#1A1A1B]"
                        : "text-ink/55 hover:bg-bone/60 hover:text-ink"
                    )}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
          <Outlet />
        </div>
      </main>
      <PrototypeFooter />
    </div>
  );
}
