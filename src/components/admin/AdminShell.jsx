import { Link } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { BrandMark } from "@/components/brand/BrandMark";

export function AdminShell({ children }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/admin" aria-label="My Guy team dashboard">
            <BrandMark subtitle="Team" />
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            {user?.email && (
              <span className="hidden max-w-[220px] truncate font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground sm:block">
                {user.email}
              </span>
            )}
            <button
              type="button"
              onClick={() => logout()}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-sm font-bold text-foreground transition-colors hover:bg-muted"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 sm:px-6 sm:pt-10">{children}</main>
    </div>
  );
}