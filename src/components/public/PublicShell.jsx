import { Link } from "@tanstack/react-router";
import { BrandMark } from "@/components/brand/BrandMark";

export function PublicShell({ children }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-4 px-5 py-4">
          <Link to="/" aria-label="My Guy home">
            <BrandMark />
          </Link>
          <Link to="/workspace" className="pill-dark px-4 py-2 text-xs">
            Explore the workspace ↗
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-2xl px-5 pb-20 pt-10">{children}</main>
    </div>
  );
}