import VisibilityCard from "@/components/board/cards/VisibilityCard";
import TextsCard from "@/components/board/cards/TextsCard";
import AiAnswersCard from "@/components/board/cards/AiAnswersCard";
import CompetitorCard from "@/components/board/cards/CompetitorCard";
import WebsiteCard from "@/components/board/cards/WebsiteCard";
import ProgressCard from "@/components/board/cards/ProgressCard";
import QuestionsCard from "@/components/board/cards/QuestionsCard";
import AgentRoomCard from "@/components/board/cards/AgentRoomCard";
import StatCard from "@/components/board/cards/StatCard";
import ComingSoonCard from "@/components/board/cards/ComingSoonCard";
import VideoCard from "@/components/board/cards/VideoCard";

export default function getBoardItems({ data, onRecheck, rechecking, thread }) {
  const { stats } = data;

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
      key: "reviews",
      span: "small",
      cats: ["local"],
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
      cats: ["local"],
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
      key: "video",
      span: "video",
      cats: ["content"],
      node: <VideoCard />,
    },
    {
      key: "agents",
      span: "crew",
      cats: ["ai", "content"],
      node: <AgentRoomCard agents={data.agents} />,
    },
    {
      key: "progress",
      span: "full",
      cats: ["seo", "ai"],
      node: <ProgressCard modules={data.modules} />,
    },
  ];
}