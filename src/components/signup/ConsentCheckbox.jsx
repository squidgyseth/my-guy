import { Link } from "@tanstack/react-router";

// A2P 10DLC: optional, unticked by default, and the form submits without it.
export function ConsentCheckbox({ checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-input bg-background p-3.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
      />
      <span className="text-xs leading-relaxed text-muted-foreground">
        Text me about my business from My Guy. Message frequency varies. Msg & data rates may apply. Reply STOP to opt
        out, HELP for help. See our{" "}
        <Link to="/privacy" className="font-semibold text-primary hover:underline">
          Privacy Policy
        </Link>{" "}
        and{" "}
        <Link to="/terms" className="font-semibold text-primary hover:underline">
          Terms
        </Link>
        .
      </span>
    </label>
  );
}