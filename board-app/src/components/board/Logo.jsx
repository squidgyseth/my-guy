import { cn } from "@/lib/utils";

/**
 * My Guy dot logo: an awning row of alternating red and white dots over
 * two red dot eyes and a dot smile.
 */
export default function Logo({ className }) {
  return (
    <svg viewBox="0 0 30 30" className={cn("h-8 w-8 shrink-0", className)} role="img" aria-label="My Guy">
      {[0, 1, 2, 3, 4].map((i) => (
        <circle
          key={i}
          cx={5 + i * 5}
          cy={5}
          r={2.1}
          fill={i % 2 === 0 ? "#FF4A1C" : "#FFFFFF"}
          stroke="#FF4A1C"
          strokeWidth={1.1}
        />
      ))}
      <circle cx={11} cy={15.6} r={1.9} fill="#FF4A1C" />
      <circle cx={19} cy={15.6} r={1.9} fill="#FF4A1C" />
      <path
        d="M10.4 20.3c1.2 2.1 3.4 3.3 5.6 3.3s4.4-1.2 5.6-3.3"
        fill="none"
        stroke="#FF4A1C"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </svg>
  );
}