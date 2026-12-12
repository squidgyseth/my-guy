// Maps M&T's live records (board.server.js) onto the owner board's tiles. Every
// number comes from a record, so after a reset the board shows the working
// states instead of a recorded run.

const ENGINE_LABEL = { perplexity: "Perplexity", invoke_llm: "AI search" };

function engineLabel(value) {
  return ENGINE_LABEL[value] || (value ? String(value) : "AI search");
}

// The guy's line. Never the owner's number: board.server.js supplies it from
// TWILIO_FROM_NUMBER, and the hero dials it.
const GUY_PHONE = "+19146771421";

function phoneDigits(value) {
  return String(value || "").replace(/[^\d]/g, "");
}

function phoneLabel(value) {
  const digits = phoneDigits(value);
  if (digits.length === 11 && digits.startsWith("1")) {
    return `+1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
  }
  return value || "";
}

function phoneE164(value) {
  const digits = phoneDigits(value);
  return digits ? `+${digits}` : "";
}

function when(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Europe/London" });
}

export function buildOwnerBoard(live) {
  const source = live?.business || {};
  const tested = live?.visibility?.tested || 0;
  const namedIn = live?.visibility?.named_in || 0;
  const answers = live?.visibility?.answers || [];
  const rivals = live?.visibility?.competitors || [];
  const questions = live?.questions || [];
  const pages = live?.pages || [];
  const published = live?.published || 0;
  const listings = live?.presence?.listings || [];
  const messages = live?.messages || [];
  const lastCall = live?.last_call || null;

  const place = [source.neighborhood, source.city].filter(Boolean).join(", ");
  const domain = source.website ? source.website.replace(/^https?:\/\//, "").replace(/\/$/, "") : "";

  // One chip per engine that actually answered.
  const engines = [...new Set(answers.map((answer) => engineLabel(answer.engine)))].map((name) => ({
    name,
    named: answers.some((answer) => engineLabel(answer.engine) === name && answer.named === true),
  }));

  const unanswered = questions.find(
    (question) => !answers.some((answer) => answer.question === question && answer.named === true),
  );

  return {
    business: {
      id: source.id || "",
      name: source.name || "M&T Plumbing & Heating",
      meta: place || "Union Square / East Village, New York",
      domain,
      site_url: source.site_url || "",
      status_token: source.status_token || "",
      site_mode: source.site_mode || "",
      guy_phone: phoneLabel(source.guy_phone || GUY_PHONE),
      guy_e164: phoneE164(source.guy_phone || GUY_PHONE),
    },
    published,
    pages: pages.map((page) => ({
      id: page.id || "",
      title: page.title || "Untitled page",
      slug: page.slug || "",
      status: page.status || "draft",
      critic_score: typeof page.critic_score === "number" ? page.critic_score : null,
    })),
    liveCall: live?.live_call?.started_at ? { startedAt: live.live_call.started_at } : null,
    activity: (live?.activity || []).map((line) => ({ at: line.at, text: line.text })),
    settings: { channel: (source.preferred_channel || "sms").toUpperCase() },
    score: { now: namedIn, total: tested },
    engines,
    aiAnswers: answers.slice(0, 4).map((answer) => ({
      engine: engineLabel(answer.engine),
      question: answer.question,
      named: answer.named === true,
    })),
    competitors:
      tested > 0
        ? [
            ...rivals.map((rival) => ({ name: rival.name, mentions: rival.answers, you: false })),
            { name: source.name || "You", mentions: namedIn, you: true },
          ]
        : [],
    questions: questions.map((question) => ({
      q: question,
      named: answers.find((answer) => answer.question === question)?.named === true,
      pos: null,
    })),
    modules: [
      {
        name: "Website on Base44",
        status: published > 0 ? "live" : "pending",
        detail:
          published > 0
            ? `${published} page${published === 1 ? "" : "s"} live`
            : source.site_mode === "blog"
              ? "Blog beside your own site · needs your words"
              : "Full site · needs your words",
      },
      {
        name: "AI answer pages",
        status: pages.length ? (published > 0 ? "live" : "working") : "pending",
        detail: pages.length ? `${pages.length} drafted · ${published} live` : "Written after your call",
      },
      {
        name: "AI files (schema, llms.txt)",
        status: published > 0 ? "live" : "pending",
        detail: published > 0 ? "Published with your pages" : "Goes live with your first page",
      },
      {
        name: "AI visibility checks",
        status: tested > 0 ? "live" : "working",
        detail: tested > 0 ? `${namedIn} of ${tested} answers name you` : "Runs after the scan",
      },
      { name: "Local press", status: "pending", detail: "Pitches wait for your OK" },
      { name: "Video clip", status: "pending", detail: "Send him a clip of a job" },
    ],
    room: live?.room || [],
    agents: [
      { name: "Visibility Monitor", role: "Asks AI what customers ask", state: tested > 0 ? "done" : "working" },
      { name: "Strategist", role: "Decides what to say", state: questions.length ? "done" : "working" },
      { name: "Copywriter", role: "Writes pages AI can quote", state: pages.length ? "done" : "working" },
      { name: "Critic", role: "Blocks anything unproven", state: pages.length ? "done" : "working" },
      { name: "Site Builder", role: "Builds the site on Base44", state: published > 0 ? "done" : "working" },
      { name: "GEO Engineer", role: "Makes AI find and cite you", state: published > 0 ? "done" : "working" },
      { name: "Press Agent", role: "Gets local press to call", state: "working" },
      { name: "Video Editor", role: "Cuts your clips", state: "working" },
    ],
    siteChecks: pages.map((page) => ({
      label: page.title,
      detail: page.status,
      ok: page.status === "published",
    })),
    thread: messages
      .slice()
      .reverse()
      .map((message, index) => ({
        id: `m-${message.at || index}-${index}`,
        from: message.direction === "in" ? "owner" : "guy",
        body: message.body,
        at: when(message.at),
      })),
    stats: {
      local: {
        value: String(listings.length),
        sub: listings.length ? listings[0].site : "The scan finds Maps, Yelp, Facebook",
      },
      reviews: { value: "Soon", sub: "Not tracked yet" },
      citations: { value: String(listings.length), sub: "places AI should find you" },
      call: lastCall ? { value: when(lastCall.at), sub: lastCall.status || "call logged" } : null,
      pick: {
        value: unanswered || "Your first page",
        sub: "The page he'd ship next, in your voice",
      },
      pages: {
        value: String(published),
        sub: pages.length ? `${pages.length} drafted` : "None yet",
      },
    },
  };
}