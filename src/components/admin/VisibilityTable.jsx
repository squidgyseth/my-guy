function Mark({ value }) {
  return <span aria-label={value ? "yes" : "no"}>{value ? "✅" : "❌"}</span>;
}

export function VisibilityTable({ rows }) {
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
              <th className="py-3 pr-4 font-semibold">Question</th>
              <th className="px-3 py-3 font-semibold">Baseline</th>
              <th className="px-3 py-3 font-semibold">After</th>
              <th className="px-3 py-3 font-semibold">Our page cited</th>
              <th className="py-3 pl-4 font-semibold">Excerpt</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-border/60 align-top">
                <td className="max-w-[260px] py-3 pr-4 font-medium text-foreground">{row.question}</td>
                <td className="px-3 py-3 text-base"><Mark value={row.baseline?.mentioned} /></td>
                <td className="px-3 py-3 text-base"><Mark value={row.after?.mentioned} /></td>
                <td className="px-3 py-3 text-base"><Mark value={row.after?.our_page_cited} /></td>
                <td className="max-w-[320px] py-3 pl-4 text-xs leading-relaxed text-muted-foreground">
                  {row.after?.answer_excerpt || row.baseline?.answer_excerpt || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {rows.map((row, i) => (
          <div key={i} className="rounded-xl border border-border p-4">
            <p className="text-sm font-semibold text-foreground">{row.question}</p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <div>
                <p>Before</p>
                <p className="mt-1 text-base"><Mark value={row.baseline?.mentioned} /></p>
              </div>
              <div>
                <p>After</p>
                <p className="mt-1 text-base"><Mark value={row.after?.mentioned} /></p>
              </div>
              <div>
                <p>Cited</p>
                <p className="mt-1 text-base"><Mark value={row.after?.our_page_cited} /></p>
              </div>
            </div>
            {(row.after?.answer_excerpt || row.baseline?.answer_excerpt) && (
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                {row.after?.answer_excerpt || row.baseline?.answer_excerpt}
              </p>
            )}
          </div>
        ))}
      </div>
    </>
  );
}