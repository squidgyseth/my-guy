export const TRADES = [
  { value: "plumber", label: "Plumber" },
  { value: "electrician", label: "Electrician" },
  { value: "roofer", label: "Roofer" },
  { value: "hvac", label: "HVAC" },
  { value: "general_contractor", label: "General contractor" },
  { value: "painter", label: "Painter" },
  { value: "locksmith", label: "Locksmith" },
  { value: "other", label: "Other" },
];

export function tradeLabel(trade) {
  if (!trade) return "Trade";
  const found = TRADES.find((t) => t.value === trade);
  if (found) return found.label;
  return trade.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
}

export function slugify(name) {
  const slug = (name || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || "business";
}

export function normalisePhone(value) {
  return (value || "").replace(/[^\d+]/g, "");
}