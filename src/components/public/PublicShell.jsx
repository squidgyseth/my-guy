export function PublicShell({ children }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex w-full max-w-xl items-center gap-2.5 px-5 pt-6">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-foreground text-sm font-bold text-background">
          MG
        </span>
        <span className="flex flex-col leading-none">
          <span className="font-heading text-lg font-bold text-foreground">My Guy</span>
          <span className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            For local trades
          </span>
        </span>
      </header>
      <main className="mx-auto w-full max-w-xl px-5 pb-20 pt-8">{children}</main>
    </div>
  );
}