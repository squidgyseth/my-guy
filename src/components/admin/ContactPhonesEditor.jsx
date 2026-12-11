import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { normalisePhone } from "@/lib/signup";

// Stage 7: extra numbers that identify this business when someone texts us.
// Business.phone stays the number we CALL; these are only for matching inbound.
export function ContactPhonesEditor({ business }) {
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);
  const queryClient = useQueryClient();
  const numbers = business.contact_phones || [];

  const save = async (next) => {
    setSaving(true);
    try {
      await base44.entities.Business.update(business.id, { contact_phones: next });
      await queryClient.invalidateQueries({ queryKey: ["business", business.id] });
      setValue("");
    } finally {
      setSaving(false);
    }
  };

  const add = () => {
    const digits = normalisePhone(value);
    if (!digits) return;
    const number = digits.startsWith("+") ? digits : `+${digits}`;
    if (numbers.includes(number)) return;
    save([...numbers, number]);
  };

  return (
    <div className="space-y-2">
      {numbers.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {numbers.map((number) => (
            <li key={number} className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-sm">
              {number}
              <button
                type="button"
                onClick={() => save(numbers.filter((item) => item !== number))}
                disabled={saving}
                aria-label={`Remove ${number}`}
                className="text-muted-foreground hover:text-destructive"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="tel"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="+1 917 555 0199"
          className="w-44 rounded-lg border border-input bg-background px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          type="button"
          onClick={add}
          disabled={saving || !value.trim()}
          className="rounded-lg bg-foreground px-3 py-1.5 text-xs font-semibold text-background disabled:opacity-50"
        >
          {saving ? "Saving…" : "Add"}
        </button>
      </div>
      <p className="text-xs text-muted-foreground">
        Texts from these numbers reach the guy too. We call the number above.
      </p>
    </div>
  );
}