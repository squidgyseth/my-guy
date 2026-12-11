import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export function PhoneEditor({ business }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(business.phone || "");
  const [saving, setSaving] = useState(false);
  const queryClient = useQueryClient();

  const save = async () => {
    setSaving(true);
    try {
      await base44.entities.Business.update(business.id, { phone: value.trim() });
      await queryClient.invalidateQueries({ queryKey: ["business", business.id] });
      await queryClient.invalidateQueries({ queryKey: ["businesses"] });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  if (!editing) {
    return (
      <div className="flex items-center gap-3">
        <span>{business.phone || <span className="text-muted-foreground">Not set</span>}</span>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="text-xs font-semibold text-primary underline-offset-2 hover:underline"
        >
          {business.phone ? "Change" : "Set phone"}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="tel"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="+1 917 555 0123"
        className="w-44 rounded-lg border border-input bg-background px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
      />
      <button
        type="button"
        onClick={save}
        disabled={saving}
        className="rounded-lg bg-foreground px-3 py-1.5 text-xs font-semibold text-background disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save"}
      </button>
      <button
        type="button"
        onClick={() => {
          setValue(business.phone || "");
          setEditing(false);
        }}
        className="text-xs font-semibold text-muted-foreground"
      >
        Cancel
      </button>
    </div>
  );
}