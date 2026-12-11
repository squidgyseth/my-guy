import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Settings } from "lucide-react";
import { getOwnerBoard } from "@/lib/server-fns";
import { guyLine, guyMood } from "@/lib/guyLines";
import { PublicShell } from "@/components/public/PublicShell";
import { GuyLine, StickyGuyBar } from "@/components/board/GuyLine";
import { GuyMascot } from "@/components/board/GuyMascot";
import { SettingsSheet } from "@/components/board/SettingsSheet";
import { buildTiles, Detail, DETAIL_TITLE, FILTERS } from "@/components/board/Tiles";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

// The owner board: a no-login page the guy texts to the owner. It shows the
// SEO + AI visibility package as a bento board, with the Guy Line on top.
// Every action on it opens a text or a call to the guy.
export const Route = createFileRoute("/board/$businessId")({
  ssr: false,
  validateSearch: (search) => ({ k: typeof search.k === "string" ? search.k : undefined }),
  head: () => ({
    meta: [
      { title: "Your board — My Guy" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: BoardPage,
});

function Missing({ title, body }) {
  return (
    <PublicShell>
      <h1 className="font-heading text-2xl font-extrabold text-foreground">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
      <Link to="/" className="mt-6 inline-block text-sm font-semibold text-primary">
        Sign up a business
      </Link>
    </PublicShell>
  );
}

// The Guy celebrates when the after-score rises or a new page goes live.
function useCelebration(board) {
  const named = board?.score?.after?.named ?? null;
  const pages = board?.pages?.filter((p) => p.status === "published").length ?? 0;
  const prev = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!board) return undefined;
    const last = prev.current;
    prev.current = { named, pages };
    if (last && ((named ?? 0) > (last.named ?? 0) || pages > last.pages)) {
      setOn(true);
      const id = setTimeout(() => setOn(false), 6000);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [board, named, pages]);
  return on;
}

function BoardPage() {
  const { businessId } = Route.useParams();
  const { k } = Route.useSearch();
  const fetchBoard = useServerFn(getOwnerBoard);
  const [filter, setFilter] = useState("all");
  const [detail, setDetail] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const { data: board, isLoading } = useQuery({
    queryKey: ["owner-board", businessId, k],
    queryFn: () => fetchBoard({ data: { id: businessId, key: k } }),
    enabled: Boolean(k),
    refetchInterval: (query) => (query.state.data?.business?.status === "live" ? 10000 : 3000),
  });

  const celebrating = useCelebration(board);
  const mood = guyMood(board, celebrating);
  const line = board ? guyLine(board, mood) : { text: "" };
  const history = useRef([]);
  if (line.text && history.current[0] !== line.text) history.current = [line.text, ...history.current].slice(0, 3);

  const tiles = useMemo(() => (board ? buildTiles(board, (kind, item) => setDetail({ kind, item })) : []), [board]);
  const shown = filter === "all" ? tiles : tiles.filter((t) => t.group === filter);

  if (!k) return <Missing title="This link is missing its key" body="Text your guy and he'll send you your board link." />;
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-5">
        <div className="mx-auto h-64 max-w-7xl animate-pulse rounded-[1.75rem] bg-muted" />
      </div>
    );
  }
  if (!board) return <Missing title="We can't find that board" body="The link may have been mistyped or replaced by a newer one." />;

  const b = board.business;

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-16">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 md:px-6">
          <span className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-foreground text-xs font-bold text-background">MG</span>
            <span className="hidden whitespace-nowrap font-heading text-lg font-bold sm:inline">
              My Guy<span className="text-primary">.</span>
            </span>
          </span>
          <span className="flex min-w-0 items-center gap-3">
            <span className="min-w-0 text-right leading-tight">
              <span className="block truncate font-heading font-bold">{b.business_name}</span>
              <span className="block truncate text-xs capitalize text-muted-foreground">
                {[b.trade, b.neighborhood].filter(Boolean).join(" · ")}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border hover:border-primary"
              aria-label="Your guy's settings"
            >
              <Settings className="h-5 w-5" />
            </button>
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-5 md:px-6 md:pt-8">
        <GuyLine board={board} />

        <div className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                filter === f.key ? "bg-primary text-white" : "border border-border bg-card text-foreground hover:border-primary"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="grid grid-flow-row-dense auto-rows-[160px] grid-cols-2 gap-4 md:auto-rows-[200px] md:grid-cols-4 xl:grid-cols-6">
          {shown.map((t) => (
            <Fragment key={t.key}>{t.el}</Fragment>
          ))}
        </div>
      </main>

      <Sheet open={Boolean(detail)} onOpenChange={(o) => !o && setDetail(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle className="font-heading text-2xl font-extrabold">
              {detail?.kind === "page" ? detail.item?.question : DETAIL_TITLE[detail?.kind]}
            </SheetTitle>
          </SheetHeader>
          <div className="mt-4">{detail && <Detail board={board} kind={detail.kind} item={detail.item} />}</div>
        </SheetContent>
      </Sheet>

      <SettingsSheet open={settingsOpen} onOpenChange={setSettingsOpen} board={board} />
      <GuyMascot number={board.guy_number_raw} mood={mood} line={line} history={history.current} />
      <StickyGuyBar number={board.guy_number_raw} />
    </div>
  );
}
