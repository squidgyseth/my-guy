import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { MT } from "@/lib/mt";
import { cn } from "@/lib/utils";

const NAV = [
  { key: "mnt", to: "/mt", label: "M&T Plumbing", short: "M&T" },
  { key: "myguy", to: "/", label: "My Guy", short: "My Guy" },
  { key: "workspace", to: "/workspace", label: "Demo workspace", short: "Workspace" },
];

export default function SwitchBar({ current = "mnt" }) {
  const [logoOk, setLogoOk] = useState(true);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-ink/10 bg-bone/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1680px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
        <Link
          to="/mt"
          className="flex min-w-0 items-center gap-3"
          aria-label="M&T Plumbing & Heating, back to the M&T page"
        >
          {logoOk ? (
            <img
              src={MT.logo}
              alt="M&T Plumbing & Heating"
              className="h-9 w-auto shrink-0"
              onError={() => setLogoOk(false)}
            />
          ) : (
            <span className="flex items-baseline gap-2">
              <span className="font-display text-[26px] leading-none tracking-tight">M&amp;T</span>
              <span className="hidden text-[11px] leading-tight text-ink/60 sm:block">
                Plumbing
                <br />
                &amp; Heating
              </span>
            </span>
          )}
          <span className="hidden truncate text-xs text-ink/55 lg:block">Since 1946 · New York</span>
        </Link>

        <nav aria-label="Prototype sections" className="flex items-center gap-1">
          {NAV.map((item) => {
            const active = current === item.key;
            return (
              <Link
                key={item.key}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-full px-3 py-2 text-[13px] transition-colors sm:px-4",
                  active ? "bg-ink text-paper" : "text-ink/70 hover:bg-ink/5 hover:text-ink"
                )}
              >
                <span className="hidden sm:inline">{item.label}</span>
                <span className="sm:hidden">{item.short}</span>
                {item.key === "workspace" && (
                  <span
                    className={cn(
                      "ml-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle",
                      active ? "bg-acid" : "bg-heritage"
                    )}
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
