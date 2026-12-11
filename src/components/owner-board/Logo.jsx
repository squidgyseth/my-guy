import { cn } from "@/lib/utils";

/** My Guy logo: the red-capped guy's head (same as the home page). */
export default function Logo({ className }) {
  return <img src="/brand/logo.png" alt="My Guy" className={cn("h-9 w-9 shrink-0 object-contain", className)} />;
}
