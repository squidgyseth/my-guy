import { ChevronDown } from "lucide-react";

const BASE =
  "w-full rounded-xl border bg-background px-4 py-3 text-base text-foreground outline-none transition-colors focus:ring-2 focus:ring-ring";

export function SignupInput({ label, error, ...props }) {
  return (
    <label className="block">
      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{label}</span>
      <input {...props} className={`${BASE} mt-1.5 ${error ? "border-destructive" : "border-input"}`} />
      {error && <span className="mt-1 block text-xs font-medium text-destructive">{error}</span>}
    </label>
  );
}

export function SignupSelect({ label, error, children, ...props }) {
  return (
    <label className="block">
      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{label}</span>
      <span className="relative mt-1.5 block">
        <select
          {...props}
          className={`${BASE} appearance-none pr-10 ${error ? "border-destructive" : "border-input"}`}
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
      </span>
      {error && <span className="mt-1 block text-xs font-medium text-destructive">{error}</span>}
    </label>
  );
}