// The red-capped guy head logo + heavy "My Guy" wordmark, used in every header.
export function BrandMark({ subtitle = "AI marketing for local trades", size = "md" }) {
  const mark = size === "sm" ? "h-7 w-7" : "h-8 w-8";
  const word = size === "sm" ? "text-base" : "text-[19px]";

  return (
    <span className="flex items-center gap-2.5">
      <img src="/brand/logo.png" alt="" className={mark} />
      <span className="flex flex-col leading-none">
        <span className={`font-heading font-extrabold tracking-[-0.04em] text-foreground ${word}`}>My Guy</span>
        {subtitle && (
          <span className="mt-1 font-mono text-[9.5px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}