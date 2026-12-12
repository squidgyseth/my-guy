// One teammate's json block, drawn small: the work itself, not a summary of it.
const short = (value, max = 120) => {
  const text = typeof value === "string" ? value : JSON.stringify(value);
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
};

function read(data) {
  if (!data || typeof data !== "object") return null;

  if (Array.isArray(data.slides) && data.slides.length) {
    return {
      title: `Carousel · ${data.slides.length} slides`,
      rows: data.slides.slice(0, 3).map((slide, i) => ({ label: `${i + 1}`, value: slide?.headline || slide?.body || "" })),
    };
  }
  if (data.base44_prompt) {
    return {
      title: "Site brief",
      rows: [
        { label: "prompt", value: short(data.base44_prompt, 140) },
        ...(data.outline ? [{ label: "outline", value: short(Object.keys(data.outline).join(", "), 90) }] : []),
      ],
    };
  }
  if (data.source && Array.isArray(data.cuts)) {
    return {
      title: `Video edit · ${data.cuts.length} cuts`,
      rows: data.cuts.slice(0, 3).map((cut) => ({ label: `${cut?.in || "?"}–${cut?.out || "?"}`, value: short(cut?.caption || "", 80) })),
    };
  }
  if (typeof data.named === "number") {
    return {
      title: `Visibility · named in ${data.named} of ${data.total ?? 5}`,
      rows: [{ label: "named instead", value: (data.top_competitors || []).slice(0, 3).map((c) => c?.name || c).join(", ") || "—" }],
    };
  }
  if (data.core_message) {
    return { title: "Strategy", rows: [{ label: "core message", value: short(data.core_message, 160) }] };
  }
  if (typeof data.score === "number" || typeof data.score_percent === "number") {
    const score = Math.round(data.score ?? data.score_percent);
    return {
      title: `Critic · ${score}/100 · ${String(data.decision || (score >= 70 ? "pass" : "reject")).toUpperCase()}`,
      rows: (data.fixes || []).slice(0, 2).map((fix) => ({ label: "fix", value: short(fix, 110) })),
    };
  }
  if (Array.isArray(data.citation_plan)) {
    return {
      title: `GEO · ${data.citation_plan.length} places to be cited`,
      rows: data.citation_plan.slice(0, 3).map((item) => ({ label: "target", value: short(item?.target || "", 90) })),
    };
  }
  if (Array.isArray(data.pitches)) {
    return {
      title: `Press · ${data.pitches.length} pitches`,
      rows: data.pitches.slice(0, 3).map((pitch) => ({ label: pitch?.outlet || "outlet", value: short(pitch?.angle || "", 90) })),
    };
  }
  if (Array.isArray(data.pages) && data.pages.length) {
    return {
      title: `Pages · ${data.pages.length}`,
      rows: data.pages.slice(0, 3).map((page) => ({ label: "page", value: short(page?.h1 || page?.title || page?.question || "", 90) })),
    };
  }
  if (Array.isArray(data.faqs) && data.faqs.length) {
    return { title: `Page · ${short(data.title || data.question || "", 70)}`, rows: data.faqs.slice(0, 2).map((faq) => ({ label: "faq", value: short(faq?.question || faq?.q || "", 90) })) };
  }
  return null;
}

export default function JsonCard({ data, className = "" }) {
  const card = read(data);
  if (!card) return null;
  return (
    <div className={`mt-2 rounded-lg border border-line bg-card px-3 py-2 ${className}`}>
      <p className="eyebrow-sm text-sidewalk">{card.title}</p>
      {card.rows.filter((row) => row.value).map((row, i) => (
        <p key={`${row.label}-${i}`} className="mt-1 flex gap-2 text-[11.5px] leading-snug text-ink">
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-sidewalk">{row.label}</span>
          <span className="min-w-0 flex-1">{row.value}</span>
        </p>
      ))}
    </div>
  );
}