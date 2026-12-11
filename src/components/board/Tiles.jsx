import { Check, ExternalLink, X } from "lucide-react";
import { AskChip, Plush, StatusChip, Tile, useCountUp } from "@/components/board/parts";

// Every tile on the board, as data: its filter group and the element. The
// order here is the order on "All"; grid-flow-dense fills the gaps.

function Tick({ on }) {
  return on ? (
    <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-label="done" />
  ) : (
    <X className="h-4 w-4 shrink-0 text-muted-foreground/50" aria-label="not yet" />
  );
}

function Big({ children }) {
  return <p className="font-heading text-[40px] font-extrabold leading-none tracking-tight text-foreground">{children}</p>;
}

function Title({ children, size = "M" }) {
  return (
    <p className={`font-heading font-extrabold leading-tight tracking-tight text-foreground ${size === "S" ? "text-lg" : "text-xl md:text-2xl"}`}>
      {children}
    </p>
  );
}

function ScoreTile({ board, onOpen }) {
  const { baseline, after } = board.score;
  const now = after || baseline;
  const shown = useCountUp(now?.named || 0);
  const gain = after && baseline ? after.named - baseline.named : 0;
  const total = now?.total || 5;
  const pct = (n) => `${Math.max(4, ((n || 0) / total) * 100)}%`;

  return (
    <Tile size="L" tag="AI visibility · GEO" status={now ? "live" : "working"} plush="auditor" plushMotion={now ? "" : "plush-wiggle"} onOpen={onOpen}>
      {now ? (
        <>
          <p className="text-sm font-semibold text-muted-foreground">Named in</p>
          <p className="font-heading text-[72px] font-extrabold leading-none tracking-tight text-foreground">
            <span className="tabular-nums text-primary">{shown}</span>
            <span className="text-4xl text-muted-foreground"> of {total}</span>
          </p>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">AI answers (Perplexity)</p>
          <div className="mt-5 space-y-2.5">
            <div>
              <p className="mb-1 text-xs font-semibold text-muted-foreground">Before · {baseline?.named ?? "–"}</p>
              <div className="h-3 rounded-full bg-muted">
                <div className="h-3 rounded-full bg-muted-foreground/40" style={{ width: pct(baseline?.named) }} />
              </div>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold text-muted-foreground">After · {after ? after.named : "checking soon"}</p>
              <div className="h-3 rounded-full bg-muted">
                <div className="h-3 rounded-full bg-primary transition-all duration-1000" style={{ width: after ? pct(shown) : "4%" }} />
              </div>
            </div>
          </div>
          {gain > 0 && <p className="mt-3 text-sm font-bold text-primary">+{gain} since your guy started</p>}
          {after?.cited > 0 && <p className="mt-1 text-sm text-muted-foreground">Your pages cited {after.cited}×</p>}
        </>
      ) : (
        <>
          <Title>Asking ChatGPT about you…</Title>
          <p className="mt-2 text-sm text-muted-foreground">We check the 5 questions your customers ask AI, before and after.</p>
        </>
      )}
    </Tile>
  );
}

function ShareTile({ board, onOpen }) {
  const sov = board.share_of_voice;
  const total = sov.total || 5;
  return (
    <Tile size="M" tag="Who AI names instead" status={sov.total ? "live" : "working"} plush="scout" onOpen={onOpen}>
      {sov.total ? (
        <div className="space-y-1.5">
          {[{ domain: "You", count: sov.you, you: true }, ...sov.top].map((row) => (
            <div key={row.domain} className="flex items-center gap-2 text-sm">
              <span className={`w-28 truncate md:w-36 ${row.you ? "font-bold text-primary" : "text-foreground"}`}>{row.domain}</span>
              <div className="h-2.5 flex-1 rounded-full bg-muted">
                <div className={`h-2.5 rounded-full ${row.you ? "bg-primary" : "bg-foreground/70"}`} style={{ width: `${Math.max(4, (row.count / total) * 100)}%` }} />
              </div>
              <span className="w-8 text-right tabular-nums text-muted-foreground">{row.count}/{total}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Finding out who AI recommends instead of you.</p>
      )}
    </Tile>
  );
}

function PackageTile({ board, onOpen }) {
  const pkg = board.package;
  const pct = Math.round((pkg.live / pkg.total) * 100);
  return (
    <Tile size="M" tag="Your SEO + AI package" status="live" plush="strategist" onOpen={onOpen}>
      <div className="flex items-center gap-4">
        <div
          className="grid h-20 w-20 shrink-0 place-items-center rounded-full"
          style={{ background: `conic-gradient(hsl(var(--primary)) ${pct}%, hsl(var(--muted)) 0)` }}
        >
          <div className="grid h-14 w-14 place-items-center rounded-full bg-card font-heading text-lg font-extrabold">{pkg.live}/{pkg.total}</div>
        </div>
        <div className="min-w-0">
          <Title>{pkg.live} of {pkg.total} modules live</Title>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
            {pkg.modules.filter((m) => m.status === "next_up").map((m) => m.label).join(", ") || "Everything's running"}
            {pkg.modules.some((m) => m.status === "next_up") && " next"}
          </p>
        </div>
      </div>
    </Tile>
  );
}

function PageTile({ page, number, onOpen, delay }) {
  const live = page.status === "published";
  return (
    <Tile size="M" tag={live ? "Answer page · live" : "Answer page · draft"} status={live ? "live" : "working"} plush="copywriter" onOpen={onOpen} delay={delay}>
      <p className="truncate rounded-md bg-muted px-2 py-1 font-mono text-[11px] text-muted-foreground">{page.public_url || "drafting…"}</p>
      <p className="mt-2 line-clamp-2 font-heading text-lg font-extrabold leading-tight text-foreground">{page.question}</p>
      <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
        {page.has_schema && <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold">FAQ + LocalBusiness schema</span>}
        {page.critic_score != null && <span className="rounded-full bg-foreground px-2 py-0.5 text-[11px] font-semibold text-background">Critic {page.critic_score}/100</span>}
        {page.cited && <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-white">Cited by AI</span>}
      </div>
    </Tile>
  );
}

function GhostPage({ i }) {
  return (
    <Tile size="M" tag="Answer page · writing" status="working" plush="copywriter" plushMotion="plush-wiggle" dashed delay={i * 60}>
      <div className="h-3 w-3/4 animate-pulse rounded bg-muted" />
      <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-muted" />
      <p className="mt-auto text-sm font-semibold text-primary">Your guy is writing this</p>
    </Tile>
  );
}

function WebsiteTile({ board, onOpen }) {
  const live = board.seo.find((s) => s.key === "pages")?.done;
  const title = { full_site: "Your website", blog: "Your blog", pages_only: "Your pages" }[board.business.site_mode] || "Your website";
  return (
    <Tile size="L" tag="Website + technical SEO" status={live ? "live" : "next_up"} plush="builder" onOpen={onOpen}>
      <Title>{title}</Title>
      <p className="truncate text-xs text-muted-foreground">{board.site_url}</p>
      {live && board.site_url ? (
        <div className="pointer-events-none mt-3 h-28 overflow-hidden rounded-lg border border-border bg-muted md:h-32">
          <iframe title="Site preview" src={board.site_url} className="h-[400%] w-[400%] origin-top-left" style={{ transform: "scale(0.25)" }} loading="lazy" tabIndex={-1} />
        </div>
      ) : null}
      <ul className="mt-3 space-y-1">
        {board.seo.slice(0, live ? 5 : 8).map((item) => (
          <li key={item.key} className="flex items-center gap-2 text-sm">
            <Tick on={item.done} />
            <span className="truncate">{item.label}</span>
          </li>
        ))}
      </ul>
    </Tile>
  );
}

function QuestionsTile({ board, onOpen }) {
  return (
    <Tile size="M" tag="Tracked questions" status={board.questions.length ? "live" : "working"} plush="auditor" onOpen={onOpen}>
      <ul className="space-y-1">
        {board.questions.slice(0, 4).map((q) => (
          <li key={q.question} className="flex items-center gap-1.5 text-sm">
            <Tick on={q.cited || q.named} />
            <span className="truncate">{q.question}</span>
          </li>
        ))}
      </ul>
    </Tile>
  );
}

export function buildTiles(board, open) {
  const n = board.guy_number_raw;
  const tiles = [];
  const add = (key, group, el) => tiles.push({ key, group, el });

  add("score", "geo", <ScoreTile board={board} onOpen={() => open("score")} />);
  add("share", "geo", <ShareTile board={board} onOpen={() => open("share")} />);
  add("website", "seo", <WebsiteTile board={board} onOpen={() => open("website")} />);

  if (board.pages.length) {
    board.pages.slice(0, 6).forEach((p, i) =>
      add(`page-${p.id}`, "content", <PageTile page={p} number={n} delay={i * 60} onOpen={() => open("page", p)} />)
    );
  } else if (["interviewed", "content_ready", "calling"].includes(board.business.status)) {
    [0, 1, 2].forEach((i) => add(`ghost-${i}`, "content", <GhostPage i={i} />));
  }

  add("package", "all", <PackageTile board={board} onOpen={() => open("package")} />);

  const listed = board.listings.filter((l) => l.live).length;
  add(
    "local",
    "local",
    <Tile size="S" tag="Local SEO" status={listed >= 3 ? "live" : "next_up"} plush="local" onOpen={() => open("local")}>
      <Big>{listed}/{board.listings.length}</Big>
      <p className="mt-1 text-sm text-muted-foreground">directories</p>
    </Tile>
  );
  add(
    "reviews",
    "local",
    <Tile size="S" tag="Reviews" status={board.reviews.count ? "live" : "next_up"} plush="reviews" onOpen={() => open("reviews")}>
      {board.reviews.count ? (
        <>
          <Big>{board.reviews.rating ? `${board.reviews.rating}★` : board.reviews.count}</Big>
          <p className="mt-1 text-sm text-muted-foreground">{board.reviews.count} reviews</p>
        </>
      ) : (
        <>
          <Title size="S">No reviews yet</Title>
          <div className="mt-auto">
            <AskChip number={n} body="Ask my last customers for reviews">Ask</AskChip>
          </div>
        </>
      )}
    </Tile>
  );
  const cited = board.score.after?.cited || 0;
  add(
    "citations",
    "geo",
    <Tile size="S" tag="AI citations" status={board.score.after ? "live" : "next_up"} plush="linker" onOpen={() => open("score")}>
      <Big>{cited}</Big>
      <p className="mt-1 text-sm text-muted-foreground">answers link to you</p>
    </Tile>
  );

  if (board.questions.length) add("questions", "geo", <QuestionsTile board={board} onOpen={() => open("questions")} />);

  const critic = board.pages.find((p) => p.critic_score != null);
  if (critic) {
    add(
      "agents",
      "content",
      <Tile size="M" tag="Agent room" status="live" plush="critic" onOpen={() => open("agents")}>
        <div className="flex -space-x-2">
          {["auditor", "strategist", "copywriter", "critic"].map((p) => (
            <span key={p} className="grid h-11 w-11 place-items-center rounded-full border-2 border-card bg-background">
              <Plush name={p} className="h-10 w-10" />
            </span>
          ))}
        </div>
        <p className="mt-2 text-sm font-semibold">Critic: {critic.critic_score}/100, {critic.critic_score >= 70 ? "approved" : "sent back"}</p>
        <p className="text-xs text-muted-foreground">Visibility Monitor → Strategist → Copywriter → Critic</p>
      </Tile>
    );
  }

  if (board.interview) {
    add(
      "call",
      "calls",
      <Tile size="S" tag="Latest call" status={board.interview.status === "calling" ? "working" : "live"} plush="intake" onOpen={() => open("call")}>
        <Title size="S">{board.interview.status === "calling" ? "On the phone" : "Your chat"}</Title>
        {board.interview.recording_url && <p className="mt-1 text-xs font-semibold text-primary">● Recorded</p>}
      </Tile>
    );
  }

  ["video", "press"].forEach((key) => {
    const m = board.package.modules.find((x) => x.key === key);
    add(
      key,
      "all",
      <Tile size="S" tag={m.label} status="coming_soon" plush={key} className="opacity-80">
        <StatusChip status="coming_soon" />
        <p className="mt-2 text-xs text-muted-foreground">{m.line}</p>
      </Tile>
    );
  });

  return tiles;
}

export const FILTERS = [
  { key: "all", label: "All" },
  { key: "geo", label: "AI visibility" },
  { key: "seo", label: "SEO" },
  { key: "content", label: "Content" },
  { key: "local", label: "Local" },
  { key: "calls", label: "Calls & texts" },
];

// The Sheet body for whichever tile was opened.
export function Detail({ board, kind, item }) {
  if (kind === "score" || kind === "questions") {
    return (
      <div className="space-y-3">
        {board.score.rows.map((r) => (
          <div key={r.prompt} className="rounded-xl border border-border p-3">
            <p className="font-semibold">{r.prompt}</p>
            <div className="mt-2 flex flex-wrap gap-3 text-xs">
              <span className="flex items-center gap-1">Before <Tick on={r.before} /></span>
              <span className="flex items-center gap-1">After {r.after == null ? "–" : <Tick on={r.after} />}</span>
              <span className="flex items-center gap-1">Your page cited <Tick on={r.cited} /></span>
            </div>
            {r.excerpt && <p className="mt-2 text-sm text-muted-foreground">“{r.excerpt}”</p>}
          </div>
        ))}
        {!board.score.rows.length && <p className="text-sm text-muted-foreground">The first check is running.</p>}
      </div>
    );
  }
  if (kind === "share") {
    return (
      <div className="space-y-2 text-sm">
        <p className="text-muted-foreground">Sites the AI answers cite for your 5 questions, counted once per answer.</p>
        {board.share_of_voice.top.map((t) => (
          <p key={t.domain} className="flex justify-between rounded-lg bg-muted px-3 py-2"><span>{t.domain}</span><span>{t.count} answers</span></p>
        ))}
        <p className="flex justify-between rounded-lg bg-accent px-3 py-2 font-semibold text-primary"><span>You</span><span>{board.share_of_voice.you} answers</span></p>
      </div>
    );
  }
  if (kind === "website") {
    return (
      <div className="space-y-4">
        {board.site_url && (
          <a href={board.site_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-primary">
            {board.site_url} <ExternalLink className="h-4 w-4" />
          </a>
        )}
        <ul className="space-y-2">
          {board.seo.map((s) => (
            <li key={s.key} className="flex items-center gap-2 text-sm">
              <Tick on={s.done} />
              {s.url ? <a href={s.url} target="_blank" rel="noreferrer" className="underline">{s.label}</a> : s.label}
              {s.detail && <span className="text-muted-foreground">· {s.detail}</span>}
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (kind === "page" && item) {
    const facts = board.business.facts.slice(0, 3);
    const quote = board.business.owner_quotes[0];
    return (
      <div className="space-y-4">
        {item.public_url && (
          <iframe title={item.title} src={item.public_url} className="h-80 w-full rounded-xl border border-border" loading="lazy" />
        )}
        <p className="text-sm text-muted-foreground">{item.answer_snippet}</p>
        {(facts.length > 0 || quote) && (
          <div className="rounded-xl bg-muted p-3 text-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Proof on this page</p>
            {facts.map((f) => (
              <p key={f.fact} className="mt-1">• {f.fact}{f.source_url && <a href={f.source_url} target="_blank" rel="noreferrer" className="ml-1 text-primary">source</a>}</p>
            ))}
            {quote && <p className="mt-2 italic">“{quote}”</p>}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {item.public_url && <a href={item.public_url} target="_blank" rel="noreferrer" className="guy-btn h-11 bg-primary text-white">Open page</a>}
          <AskChip number={board.guy_number_raw} body={`Change on "${item.title}": `}>Text your guy a change</AskChip>
        </div>
      </div>
    );
  }
  if (kind === "package") {
    return (
      <ul className="space-y-2">
        {board.package.modules.map((m) => (
          <li key={m.key} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
            <div>
              <p className="font-semibold">{m.label}</p>
              <p className="text-xs text-muted-foreground">{m.line}</p>
            </div>
            <StatusChip status={m.status} />
          </li>
        ))}
      </ul>
    );
  }
  if (kind === "local") {
    return (
      <ul className="space-y-2">
        {board.listings.map((l) => (
          <li key={l.key} className="flex items-center justify-between rounded-xl border border-border p-3 text-sm">
            <span>{l.label}</span>
            {l.live ? <a href={l.url} target="_blank" rel="noreferrer" className="font-semibold text-emerald-700">Live</a> : <StatusChip status="next_up" />}
          </li>
        ))}
        <AskChip number={board.guy_number_raw} body="Get me listed on the directories">Get me listed</AskChip>
      </ul>
    );
  }
  if (kind === "reviews") {
    return (
      <div className="space-y-3 text-sm">
        <p>Your guy texts your recent customers a short review request and drafts replies in your voice.</p>
        <AskChip number={board.guy_number_raw} body="Ask my last customers for reviews" />
      </div>
    );
  }
  if (kind === "call" && board.interview) {
    return (
      <div className="space-y-3 text-sm">
        {board.interview.recording_url && <audio controls src={board.interview.recording_url} className="w-full" />}
        <p className="font-semibold">{board.interview.summary || "Summary coming once the call ends."}</p>
        {board.interview.transcript && (
          <pre className="max-h-96 overflow-y-auto whitespace-pre-wrap rounded-xl bg-muted p-3 font-sans text-xs">{board.interview.transcript}</pre>
        )}
      </div>
    );
  }
  if (kind === "agents") {
    return <p className="text-sm text-muted-foreground">Four agents work your account: the Visibility Monitor checks AI, the Strategist plans the message, the Copywriter writes, and the Critic only lets pages through at 70/100 or better.</p>;
  }
  return null;
}

export const DETAIL_TITLE = {
  score: "AI visibility, before and after",
  questions: "What customers ask AI",
  share: "Who AI names instead",
  website: "Website + technical SEO",
  page: "Answer page",
  package: "Your SEO + AI package",
  local: "Local listings",
  reviews: "Reviews",
  call: "Your latest call",
  agents: "Agent room",
};
