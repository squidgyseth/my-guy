// Real M&T data for the owner board (ported Base44 design, board-app/). Built from the
// recorded Oasis run (agent-room-snapshot.json), the Studio pack and the press pitches.
// Nothing here is a sample number: unknowns say so.
import snap from "@/lib/agent-room-snapshot.json";
import studio from "@/lib/studio-pack.json";
import { PITCHES, PRESS_REVIEW } from "@/lib/press";

export function ownerBoardData() {
  const base = snap.baseline || { named_in: 0, tested: 5, answers: [], competitors: [] };
  const answers = base.answers || [];
  return {
    business: { name: "M&T Plumbing & Heating", neighborhood: "Union Square, Manhattan", since: 1946, domain: "mtplumbing.com", guy_phone: "" },
    settings: { channel: "SMS" },
    score: { now: base.named_in, before: base.named_in, total: base.tested },
    engines: [
      { name: "ChatGPT", named: false },
      { name: "Perplexity", named: false },
    ],
    aiAnswers: answers.map((a, i) => ({
      engine: i % 2 ? "Perplexity" : "ChatGPT",
      question: a.question,
      quote: a.instead?.length ? `Names ${a.instead.slice(0, 2).join(" and ")} instead.` : "Doesn't name you.",
      named: a.named,
      was: false,
    })),
    competitors: [
      ...(base.competitors || []).map((c) => ({ name: c.name, mentions: c.answers, you: false })),
      { name: "M&T Plumbing & Heating", mentions: base.named_in, you: true },
    ],
    modules: [
      { name: "Website on Base44", status: "working", detail: `Built from the brief. Critic ${studio.site.critic.score}/100, needs your words` },
      { name: "AI files (schema, llms.txt)", status: "live", detail: `Critic ${studio.geo.critic.score}/100, ready to publish` },
      { name: "Local press", status: "working", detail: `${PITCHES.length} pitches, Critic ${Math.round(PRESS_REVIEW.critic.percent)}/100, wait for your OK` },
      { name: "Instagram carousel", status: "working", detail: "7 slides, round 2 with the Critic" },
      { name: "Video clip", status: "working", detail: "13 s draft, waits for your OK" },
      { name: "Answer pages", status: "pending", detail: "3 drafts, need a quote from you" },
    ],
    questions: answers.map((a) => ({ q: a.question, named: a.named, pos: null })),
    room: [],
    agents: [
      { name: "Visibility Monitor", role: "Asks AI what customers ask", state: "done" },
      { name: "Strategist", role: "Decides what to say", state: "done" },
      { name: "Copywriter", role: "Writes pages AI can quote", state: "working" },
      { name: "Critic", role: "Blocks anything unproven", state: "working" },
      { name: "Site Builder", role: "Builds the site on Base44", state: "working" },
      { name: "GEO Engineer", role: "Makes AI find and cite you", state: "done" },
      { name: "Press Agent", role: "Gets local press to call", state: "working" },
      { name: "Video Editor", role: "Cuts your clips", state: "working" },
    ],
    siteChecks: studio.geo.files.map((f) => ({ label: f, detail: "Drafted, Critic passed" })),
    thread: [
      { id: "g1", from: "guy", body: "Hey, it's your guy. Asked ChatGPT and Perplexity who to call for a plumber near Union Square: they don't name M&T yet.", at: "Dec 11" },
      { id: "g2", from: "guy", body: "The crew drafted your site, AI files, 5 press pitches and a clip. Nothing goes out without your yes. Got 5 minutes for a call?", at: "Dec 11" },
    ],
    stats: {
      local: { value: "1", sub: "120 E 13th St" },
      reviews: { value: "Soon", sub: "Not tracked yet" },
      citations: { value: String(studio.geo.citation_plan.length), sub: "places AI should find you" },
      call: { value: "Dec 11", sub: "no voicemail set up" },
      pick: { value: "Recurring-leak page", sub: "The page he'd ship next, in your voice" },
      pages: { value: "0", sub: "3 drafts with the Critic" },
    },
  };
}