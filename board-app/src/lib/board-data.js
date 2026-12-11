import { base44 } from "@/api/base44Client";

export const timeLabel = (iso) =>
  iso
    ? new Date(iso).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: "America/New_York",
      })
    : "";

const page = (entity, sort = "order", limit = 50) => entity.list({ sort, limit });

export async function loadBoardData() {
  const [business, settings, messages, answers, competitors, modules, questions, agents, checks, stats] =
    await Promise.all([
      page(base44.entities.Business, "-created_date", 1),
      page(base44.entities.AgentSettings, "-created_date", 1),
      page(base44.entities.ThreadMessage, "sent_at", 50),
      page(base44.entities.AiAnswer, "order", 20),
      page(base44.entities.Competitor, "order", 20),
      page(base44.entities.ModuleProgress, "order", 20),
      page(base44.entities.TrackedQuestion, "order", 20),
      page(base44.entities.AgentStatus, "order", 20),
      page(base44.entities.SiteCheck, "order", 20),
      page(base44.entities.BoardStat, "order", 20),
    ]);

  const biz = business.items[0] || {};
  const answerList = answers.items;

  const engines = [];
  answerList.forEach((answer) => {
    if (!engines.some((engine) => engine.name === answer.engine)) {
      engines.push({ name: answer.engine, named: Boolean(answer.named) });
    }
  });

  const statMap = {};
  stats.items.forEach((stat) => {
    statMap[stat.key] = { label: stat.label, value: stat.value, sub: stat.sub };
  });

  const settingsRecord = settings.items[0] || {};

  return {
    business: biz,
    settings: {
      persona: "",
      tone: "Warm & plain-spoken",
      voice: "Texts like a person",
      channel: "SMS",
      check_ins: "Every morning at 7",
      quiet_from: "20:00",
      quiet_to: "07:00",
      auto_publish: true,
      auto_review_replies: false,
      web_home: biz.domain || "",
      ...settingsRecord,
    },
    thread: messages.items.map((message) => ({
      id: message.id,
      from: message.direction,
      body: message.body,
      at: timeLabel(message.sent_at),
    })),
    score: {
      now: biz.named_now ?? 0,
      before: biz.named_before ?? 0,
      total: biz.answers_total || 5,
    },
    engines,
    aiAnswers: answerList.map((answer) => ({
      engine: answer.engine,
      question: answer.question,
      quote: answer.quote,
      named: Boolean(answer.named),
      was: Boolean(answer.was_named),
    })),
    competitors: competitors.items.map((item) => ({
      name: item.name,
      mentions: item.mentions,
      you: Boolean(item.is_you),
    })),
    modules: modules.items.map((item) => ({
      name: item.name,
      status: item.status,
      detail: item.detail,
    })),
    questions: questions.items.map((item) => ({
      q: item.question,
      named: Boolean(item.named),
      pos: item.position,
    })),
    agents: agents.items.map((item) => ({ name: item.name, role: item.role, state: item.state })),
    siteChecks: checks.items.map((item) => ({ label: item.label, detail: item.detail })),
    stats: {
      local: statMap.local || { value: "n/a", sub: "" },
      reviews: statMap.reviews || { value: "n/a", sub: "" },
      citations: statMap.citations || { value: "n/a", sub: "" },
      call: statMap.call || { value: "n/a", sub: "" },
      pick: statMap.pick || { value: "n/a", sub: "" },
      pages: statMap.pages || { value: "n/a", sub: "" },
    },
  };
}