import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ProfileTab } from "@/components/admin/tabs/ProfileTab";
import { ScanTab } from "@/components/admin/tabs/ScanTab";
import { CallTab } from "@/components/admin/tabs/CallTab";
import { PagesTab } from "@/components/admin/tabs/PagesTab";
import { MessagesTab } from "@/components/admin/tabs/MessagesTab";
import { VisibilityTab } from "@/components/admin/tabs/VisibilityTab";
import { RoomTab } from "@/components/admin/tabs/RoomTab";
import ResetDemoButton from "@/components/admin/ResetDemoButton";
import { DEMO_SLUG } from "@/lib/demo";

export const Route = createFileRoute("/_authed/admin/$businessId")({
  validateSearch: (search) => ({ tab: typeof search.tab === "string" ? search.tab : undefined }),
  head: () => ({ meta: [{ title: "Business — My Guy Team" }] }),
  component: BusinessDetailPage,
});

const TABS = [
  { value: "profile", label: "Profile" },
  { value: "scan", label: "Scan" },
  { value: "call", label: "Call" },
  { value: "pages", label: "Pages" },
  { value: "messages", label: "Messages" },
  { value: "visibility", label: "AI Visibility" },
  { value: "room", label: "Agent room" },
];

async function items(promise) {
  const page = await promise;
  return Array.isArray(page) ? page : page.items || [];
}

async function loadBusiness(businessId) {
  const [business, interviews, pages, checks, messages] = await Promise.all([
    base44.entities.Business.get(businessId),
    items(base44.entities.Interview.filter({ business_id: businessId }, { sort: "-created_date", limit: 20 })),
    items(base44.entities.ContentPiece.filter({ business_id: businessId }, { sort: "-created_date", limit: 50 })),
    items(base44.entities.VisibilityCheck.filter({ business_id: businessId }, { sort: "-created_date", limit: 100 })),
    items(base44.entities.Message.filter({ business_id: businessId }, { sort: "-created_date", limit: 100 })),
  ]);
  return { business, interviews, pages, checks, messages };
}

function BusinessDetailPage() {
  const { businessId } = Route.useParams();
  const { tab } = Route.useSearch();
  const navigate = useNavigate();
  const active = TABS.some((t) => t.value === tab) ? tab : "profile";

  const { data, isLoading, isError } = useQuery({
    queryKey: ["business", businessId],
    queryFn: () => loadBusiness(businessId),
  });

  if (isLoading) {
    return <div className="h-64 animate-pulse rounded-[24px] border border-border bg-card/60" />;
  }

  if (isError || !data?.business) {
    return (
      <div className="rounded-[1.25rem] border border-border bg-card px-6 py-16 text-center">
        <p className="font-heading text-lg font-bold text-foreground">Couldn't load this business</p>
        <Link to="/admin" className="mt-3 inline-block text-sm font-semibold text-primary">
          Back to all businesses
        </Link>
      </div>
    );
  }

  const { business, interviews, pages, checks, messages } = data;
  const place = [business.neighborhood, business.city].filter(Boolean).join(" · ");

  return (
    <div className="space-y-6">
      <Link
        to="/admin"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All businesses
      </Link>

      <div className="rounded-[24px] border border-border bg-card p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow">Business</p>
            <h1 className="display mt-2 text-3xl sm:text-[2.6rem]">
              {business.business_name}
              <span className="dot">.</span>
            </h1>
            <p className="mt-2 text-sm capitalize text-muted-foreground">
              {[business.trade, place].filter(Boolean).join(" · ")}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Link
              to="/owner"
              className="guy-btn bg-primary px-4 py-2 text-xs text-primary-foreground"
            >
              Owner board ↗
            </Link>
            <Link
              to="/room"
              className="guy-btn border border-border bg-card px-4 py-2 text-xs text-foreground"
            >
              Agent room
            </Link>
            <Link
              to="/admin/live/$businessId"
              params={{ businessId }}
              className="guy-btn bg-foreground px-4 py-2 text-xs text-background"
            >
              Big screen
            </Link>
            {business.slug === DEMO_SLUG && <ResetDemoButton />}
            <StatusBadge status={business.status} />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
          <span>{business.phone || "No phone set yet"}</span>
          {business.address && <span className="truncate">{business.address}</span>}
        </div>
      </div>

      <Tabs value={active} onValueChange={(value) => navigate({ to: "/admin/$businessId", params: { businessId }, search: { tab: value }, replace: true })}>
        <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto rounded-full border border-border bg-card p-1.5">
          {TABS.map((t) => (
            <TabsTrigger
              key={t.value}
              value={t.value}
              className="shrink-0 rounded-full px-4 py-2 text-sm font-semibold data-[state=active]:bg-foreground data-[state=active]:text-background"
            >
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="profile" className="mt-5">
          <ProfileTab business={business} />
        </TabsContent>
        <TabsContent value="scan" className="mt-5">
          <ScanTab business={business} />
        </TabsContent>
        <TabsContent value="call" className="mt-5">
          <CallTab business={business} interviews={interviews} />
        </TabsContent>
        <TabsContent value="pages" className="mt-5">
          <PagesTab pages={pages} businessId={business.id} />
        </TabsContent>
        <TabsContent value="messages" className="mt-5">
          <MessagesTab messages={[...messages].reverse()} />
        </TabsContent>
        <TabsContent value="visibility" className="mt-5">
          <VisibilityTab business={business} checks={checks} pages={pages} />
        </TabsContent>
        <TabsContent value="room" className="mt-5">
          <RoomTab business={business} />
        </TabsContent>
      </Tabs>
    </div>
  );
}