function clock(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/London",
  });
}

// What the guy did in the last few minutes, newest first. One line per step the
// pipeline logs on the business record.
export default function ActivityTicker({ items }) {
  if (!items?.length) return null;

  return (
    <section className="mt-3 rounded-[20px] border border-line bg-card p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow text-sidewalk">What he's doing</p>
        <span className="eyebrow-sm inline-flex items-center gap-1.5 text-brand">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" aria-hidden="true" />
          Live
        </span>
      </div>
      <ul className="mt-3 space-y-2">
        {items.slice(0, 6).map((item, index) => (
          <li key={`${item.at}-${index}`} className="flex items-baseline gap-3">
            <span className="eyebrow-sm w-[42px] shrink-0 text-sidewalk">{clock(item.at)}</span>
            <span
              className={
                index === 0
                  ? "text-[14px] font-semibold leading-snug text-ink"
                  : "text-[13px] leading-snug text-sidewalk"
              }
            >
              {item.text}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}