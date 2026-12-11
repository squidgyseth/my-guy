const STYLES = {
  new: "bg-slate-100 text-slate-700 ring-slate-200",
  scanning: "bg-blue-50 text-blue-700 ring-blue-200",
  scanned: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  calling: "bg-amber-50 text-amber-800 ring-amber-200",
  interviewed: "bg-cyan-50 text-cyan-800 ring-cyan-200",
  content_ready: "bg-purple-50 text-purple-700 ring-purple-200",
  live: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

const LABELS = {
  new: "New",
  scanning: "Scanning",
  scanned: "Scanned",
  calling: "Calling",
  interviewed: "Interviewed",
  content_ready: "Content ready",
  live: "Live",
};

export function StatusBadge({ status }) {
  const style = STYLES[status] || STYLES.new;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {LABELS[status] || status || "New"}
    </span>
  );
}

export const STATUS_OPTIONS = Object.keys(LABELS).map((value) => ({ value, label: LABELS[value] }));