import VisibilityCard from "@/components/owner-board/cards/VisibilityCard";
import TextsCard from "@/components/owner-board/cards/TextsCard";
import AiAnswersCard from "@/components/owner-board/cards/AiAnswersCard";
import CompetitorCard from "@/components/owner-board/cards/CompetitorCard";
import WebsiteCard from "@/components/owner-board/cards/WebsiteCard";
import ProgressCard from "@/components/owner-board/cards/ProgressCard";
import QuestionsCard from "@/components/owner-board/cards/QuestionsCard";
import AgentRoomCard from "@/components/owner-board/cards/AgentRoomCard";
import StatCard from "@/components/owner-board/cards/StatCard";
import ComingSoonCard from "@/components/owner-board/cards/ComingSoonCard";
import { PressCard, SiteBuiltCard, GeoCard, CarouselCard, ClipCard, AnswerPagesCard } from "@/components/owner-board/cards/StudioCards";
import DraftPageCard from "@/components/owner-board/cards/DraftPageCard";
import snap from "@/lib/agent-room-snapshot.json";

// What the Studio made (owner: Mars): one card per service, real data.
const STUDIO_ITEMS = [
  { key: "press", span: "half", cats: ["press"], node: <PressCard /> },
  { key: "carousel", span: "half", cats: ["content"], node: <CarouselCard /> },
  { key: "clip", span: "half", cats: ["content"], node: <ClipCard /> },
  { key: "pages-content", span: "half", cats: ["content", "ai"], node: <AnswerPagesCard pages={snap.pages || []} /> },
  { key: "geo", span: "half", cats: ["ai"], node: <GeoCard /> },
];

export default function getBoardItems({ data, onRecheck, rechecking, thread }) {
  const { stats } = data;

  // Every draft page the crew wrote, one tile each. Live records only: the
  // recorded offline board has no ids, so it shows no draft tiles.
  const drafts = (data.pages || [])
    .filter((page) => page.status !== "published" && page.id)
    .map((page) => ({
      key: `draft-${page.id}`,
      span: "half",
      cats: ["content"],
      node: (
        <DraftPageCard
          page={page}
          businessId={data.business.id}
          statusToken={data.business.status_token}
          guyPhone={data.business.guy_e164}
        />
      ),
    }));

  return [
    {
      key: "score",
      span: "score",
      cats: ["ai"],
      node: (
        <VisibilityCard
          score={data.score}
          engines={data.engines}
          onRecheck={onRecheck}
          rechecking={rechecking}
        />
      ),
    },
    {
      key: "texts",
      span: "thread",
      cats: ["calls"],
      node: <TextsCard thread={thread} call={stats.call} />,
    },
    {
      key: "answers",
      span: "answers",
      cats: ["ai", "content"],
      node: <AiAnswersCard answers={data.aiAnswers.slice(0, 4)} />,
    },
    {
      key: "competitors",
      span: "rivals",
      cats: ["ai"],
      node: <CompetitorCard competitors={data.competitors} />,
    },
    {
      key: "site-built",
      span: "half",
      cats: ["seo"],
      node: (
        <SiteBuiltCard
          siteUrl={data.business.site_url}
          existingSite={data.business.domain}
          published={data.published}
          name={data.business.name}
        />
      ),
    },
    ...drafts,
    ...STUDIO_ITEMS,
    {
      key: "reviews",
      span: "small",
      cats: ["seo"],
      node: (
        <StatCard
          tone="blossom"
          mascot="critic"
          label="Reviews"
          value={stats.reviews.value}
          sub={stats.reviews.sub}
        />
      ),
    },
    {
      key: "citations",
      span: "small",
      cats: ["ai"],
      node: (
        <StatCard
          tone="lilac"
          mascot="auditor"
          label="AI citations"
          value={stats.citations.value}
          sub={stats.citations.sub}
        />
      ),
    },
    {
      key: "pages",
      span: "small",
      cats: ["content", "ai"],
      node: (
        <StatCard
          tone="butter"
          mascot="copywriter"
          label="Pages live"
          value={stats.pages.value}
          sub={stats.pages.sub}
        />
      ),
    },
    {
      key: "local",
      span: "small",
      cats: ["seo"],
      node: (
        <StatCard
          tone="white"
          mascot="strategist"
          label="Local listings"
          value={stats.local.value}
          sub={stats.local.sub}
        />
      ),
    },
    {
      key: "website",
      span: "site",
      cats: ["seo"],
      node: <WebsiteCard domain={data.business.domain} checks={data.siteChecks} />,
    },
    {
      key: "questions",
      span: "questions",
      cats: ["ai", "seo"],
      node: <QuestionsCard questions={data.questions} />,
    },
    {
      key: "fresh",
      span: "fresh",
      cats: ["content"],
      node: <ComingSoonCard pick={stats.pick} />,
    },
    {
      key: "agents",
      span: "crew",
      cats: ["ai", "content"],
      node: <AgentRoomCard agents={data.agents} room={data.room} />,
    },
    {
      key: "progress",
      span: "full",
      cats: ["seo", "ai"],
      node: <ProgressCard modules={data.modules} />,
    },
  ];
}