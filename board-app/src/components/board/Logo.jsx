import { cn } from "@/lib/utils";

/** Square of dots with two orange dot eyes and a dotted smile. */
const OUTLINE = [];
for (let row = 0; row < 5; row += 1) {
  for (let col = 0; col < 5; col += 1) {
    if (row === 0 || row === 4 || col === 0 || col === 4) OUTLINE.push([4 + col * 6, 4 + row * 6]);
  }
}

const SMILE = [
  [10.5, 19.6],
  [13, 21.8],
  [16, 22.6],
  [19, 21.8],
  [21.5, 19.6],
];

export default function Logo({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8 shrink-0", className)} role="img" aria-label="My Guy">
      {OUTLINE.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.3} fill="currentColor" />
      ))}
      <circle cx={11.4} cy={13.6} r={2.3} fill="#EE5A2C" />
      <circle cx={20.6} cy={13.6} r={2.3} fill="#EE5A2C" />
      {SMILE.map(([x, y]) => (
        <circle key={`s-${x}-${y}`} cx={x} cy={y} r={1.45} fill="#EE5A2C" />
      ))}
    </svg>
  );
}