import { cn } from "@/lib/utils";

/**
 * An orb made of dots: a golden-angle disc of small dots that each breathe on
 * their own delay, so the whole thing drifts slowly like an AI orb.
 */
const COUNT = 46;
const GOLDEN = 2.399963;

const DOTS = Array.from({ length: COUNT }, (_, index) => {
  const angle = index * GOLDEN;
  const radius = 44 * Math.sqrt((index + 0.6) / COUNT);
  return {
    x: 50 + radius * Math.cos(angle),
    y: 50 + radius * Math.sin(angle),
    size: index % 4 === 0 ? 4 : index % 2 === 0 ? 3 : 2,
    delay: ((index * 7) % 23) * 0.19,
  };
});

export default function DotOrb({ className }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute", className)}>
      {DOTS.map((dot, index) => (
        <span
          key={index}
          className="dot-orb-dot absolute rounded-full bg-white"
          style={{
            left: `${dot.x}%`,
            top: `${dot.y}%`,
            width: dot.size,
            height: dot.size,
            animationDelay: `${dot.delay}s`,
          }}
        />
      ))}
    </div>
  );
}