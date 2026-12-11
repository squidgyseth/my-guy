import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

const VARIANTS = {
  orange: "bg-brand text-ink hover:brightness-95",
  black: "bg-ink text-white hover:bg-ink/90",
  link: "text-ink hover:text-brand",
};

/** Marketing-site buttons: orange pill with black text, black pill with white
 *  text, or a bold text link. Every one carries the ↗. */
export default function Pill({
  as: Tag = "button",
  variant = "orange",
  arrow = true,
  className,
  children,
  ...props
}) {
  const isLink = variant === "link";

  return (
    <Tag
      {...(Tag === "button" ? { type: "button" } : {})}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full transition duration-200",
        isLink
          ? "min-h-11 text-[14px] font-bold tracking-[-0.02em]"
          : "min-h-11 px-5 text-[14px] font-semibold tracking-[-0.01em] hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-50",
        VARIANTS[variant],
        className,
      )}
      {...props}
    >
      {children}
      {arrow && <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={2.6} />}
    </Tag>
  );
}