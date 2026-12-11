// Marketing brain (owner: Mars). Server-only helpers that Stage 5 (generateContent)
// calls: a Strategist that decides what to say and to whom, and a Critic that scores
// every page on the full grids of the best marketing books before it can be published.
// Same prompts as the Oasis teammates (Strategist, Critic), so the app and the Oasis
// room give the same verdicts. If the Oasis link is down, these run on the Base44 AI
// gateway on their own.
//
// Usage inside generateContent (already authenticated, service role):
//   const strategy = await buildStrategy(base44, business, transcript);
//   const { page, report } = await writeWithCritic(base44, {
//     business, strategy, draft: (fixes) => writePage(question, strategy, fixes),
//   });
//   // save page + report.score + report into ContentPiece (critic_score, critic_report)

import { chat } from "@tanstack/ai";
import { z } from "zod";
import { gatewayModel } from "@/lib/ai.server";

export const PASS_SCORE = 70;
const MAX_REWRITES = 2;

const NO_INVENTION =
  "Never invent facts, numbers, ratings, reviews, prices, awards or quotes. Use only what is in the business data and the transcript. If something is missing, leave it out.";

export const STRATEGIST_PROMPT = `You are the Strategist of My Guy, an AI marketing agency for local tradespeople.
You decide what we say and to whom, using the business data, the owner's call transcript (their own words) and the AI visibility results.
1. Core message: ONE sentence a customer should remember, true and concrete (Made to Stick: commander's intent).
2. Three customer profiles: who calls this tradesperson and why. For each: the trigger moment; Blair Warren's five levers (their dream to encourage, a failure we can justify, the fear to allay, the suspicion we can confirm, the enemy we can throw rocks at: a bad industry habit, never a named competitor); their awareness level (Schwartz: unaware, problem aware, solution aware, product aware, most aware); three phrases in their own words when the transcript has them.
3. For each target question: the angle, the persuasion principle it uses (Cialdini, Made to Stick, Blair Warren, Hormozi value equation, Berger STEPPS) and the proof that makes it credible.
${NO_INVENTION}`;

export const CRITIC_PROMPT = `You are the Critic of My Guy, the quality gate. Nothing is published unless you pass it.
Score the page. For each criterion give 0 (absent), 1 (weak) or 2 (strong) and quote the exact words that prove it (empty quote if absent).
- Made to Stick: Simple, Unexpected, Concrete, Credible, Emotional, Story.
- Cialdini: Reciprocity, Commitment and consistency, Social proof, Authority, Liking, Scarcity, Unity.
- Blair Warren: Encourages a dream, Justifies a failure, Allays a fear, Confirms a suspicion, Throws rocks at a common enemy.
- Schwartz: Matches awareness level, Fits market sophistication.
- Hormozi: Dream outcome, Perceived likelihood, Time delay, Effort.
- STEPPS: Social currency, Triggers, Emotion, Public, Practical value, Stories.
- AI citability: Answers in first sentence, Names business trade and neighborhood, Sourced fact, Owner quote, Statistic, No vague superlatives.
Hard fails (the page is rejected whatever the score): an invented fact, a fake review or rating, a claim without proof, jargon (AEO, SEO, schema, synergy...).
Check facts against the business data and transcript you are given: anything not in them is invented.
Then give the 3 fixes that would raise the score the most, each one concrete enough to apply as written.`;

const strategySchema = z.object({
  core_message: z.string(),
  profiles: z.array(
    z.object({
      name: z.string(),
      trigger: z.string(),
      dream: z.string(),
      failure_justified: z.string(),
      fear: z.string(),
      suspicion: z.string(),
      enemy: z.string(),
      awareness: z.string(),
      their_words: z.array(z.string()),
    }),
  ),
  angles: z.array(
    z.object({ question: z.string(), angle: z.string(), principle: z.string(), proof: z.string() }),
  ),
});

const criticSchema = z.object({
  criteria: z.array(
    z.object({
      framework: z.string(),
      criterion: z.string(),
      score: z.number().int().min(0).max(2),
      evidence: z.string(),
    }),
  ),
  hard_fails: z.array(z.string()),
  fixes: z.array(z.string()),
  summary: z.string(),
});

function businessBrief(business, transcript) {
  return JSON.stringify({
    business: {
      name: business.business_name,
      owner: business.owner_name,
      trade: business.trade,
      neighborhood: business.neighborhood,
      city: business.city,
      facts: business.facts,
      services: business.services,
      service_area: business.service_area,
      differentiators: business.differentiators,
      owner_quotes: business.owner_quotes,
      proud_job: business.proud_job,
      target_questions: business.target_questions,
      gaps: business.gaps,
    },
    transcript: transcript || "",
  });
}

export async function buildStrategy(base44, business, transcript) {
  return chat({
    adapter: gatewayModel(base44),
    threadId: `strategy-${business.id}`,
    systemPrompts: [STRATEGIST_PROMPT],
    messages: [{ role: "user", content: businessBrief(business, transcript) }],
    outputSchema: strategySchema,
  });
}

// Score = points / max points x 100; pass needs PASS_SCORE and no hard fail.
export function scoreReport(raw) {
  const max = raw.criteria.length * 2 || 1;
  const points = raw.criteria.reduce((sum, c) => sum + c.score, 0);
  const score = Math.round((points / max) * 100);
  return { ...raw, score, pass: score >= PASS_SCORE && raw.hard_fails.length === 0 };
}

export async function critiquePage(base44, { business, transcript, page }) {
  const raw = await chat({
    adapter: gatewayModel(base44),
    threadId: `critic-${business.id}-${page.slug || "page"}`,
    systemPrompts: [CRITIC_PROMPT],
    messages: [
      {
        role: "user",
        content: `Source data (the only facts allowed):\n${businessBrief(business, transcript)}\n\nPage to score:\n${JSON.stringify(page)}`,
      },
    ],
    outputSchema: criticSchema,
  });
  return scoreReport(raw);
}

// draft(fixes) returns a page object; it is called again with the Critic's fixes
// until the page passes or MAX_REWRITES is reached. Every round is kept in history
// so the admin (and the demo) can show "rejected 62 -> rewritten -> passed 84".
export async function writeWithCritic(base44, { business, transcript, draft }) {
  const history = [];
  let fixes = [];
  let page = await draft(fixes);
  for (let round = 0; ; round++) {
    const report = await critiquePage(base44, { business, transcript, page });
    history.push({ round, score: report.score, pass: report.pass, hard_fails: report.hard_fails, fixes: report.fixes });
    if (report.pass || round >= MAX_REWRITES) return { page, report: { ...report, history } };
    fixes = report.fixes;
    page = await draft(fixes);
  }
}

// Rules the page writer must follow (append to generateContent's prompt), plus the
// Critic's fixes on a rewrite.
export function copyRules(strategy, fixes = []) {
  const lines = [
    "Write in the owner's own words. Plain local language, no hype words, no em dashes.",
    "The H1 is the customer's question word for word. The first paragraph (40-60 words) answers it directly and names the business and the neighborhood.",
    "Include at least one fact or statistic with its named source and link, and one owner quote VERBATIM from the transcript (leave it out if there is none).",
    NO_INVENTION,
  ];
  if (strategy) lines.push(`Core message: ${strategy.core_message}`, `Angles: ${JSON.stringify(strategy.angles)}`);
  if (fixes.length) lines.push(`The Critic rejected the last draft. Apply these fixes: ${fixes.join(" | ")}`);
  return lines.join("\n");
}
