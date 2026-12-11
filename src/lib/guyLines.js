// What the Guy (the plush mascot) says on the board. Rules over the board
// bundle, no AI call. Lines follow the guy_persona rules: short, plain, no
// jargon, never promise rankings. Tune the words here.

export function guyMood(board, celebrating) {
  const status = board?.business?.status;
  if (celebrating) return "celebrating";
  if (board?.interview?.status === "calling") return "phone";
  if (["new", "scanning", "scanned"].includes(status)) return "curious";
  if (["interviewed", "content_ready"].includes(status)) return "working";
  return "nudging";
}

export function guyLine(board, mood) {
  const b = board?.business || {};
  const score = board?.score?.after || board?.score?.baseline;

  if (mood === "celebrating" && score) {
    return { text: `Named in ${score.named} of ${score.total} AI answers now. Not bad for a five-minute chat.` };
  }
  if (mood === "phone") return { text: "I'm on the phone with you. Tell me the good stuff." };
  if (mood === "curious") {
    if (board?.score?.baseline && board.score.baseline.named === 0) {
      return { text: "Nobody's naming you on ChatGPT yet. Let's fix that." };
    }
    return { text: "Looking you up online. Back in a sec." };
  }
  if (mood === "working") return { text: "Turning our chat into pages that AI can quote." };

  // Nudges, in priority order.
  const unanswered = (board?.questions || []).find((q) => !q.page_url);
  if (unanswered) {
    return {
      text: `Customers ask "${unanswered.question}" Want a page on it?`,
      chip: { label: "Text me", body: `Write a page on: ${unanswered.question}` },
    };
  }
  if ((board?.reviews?.count || 0) === 0) {
    return {
      text: "You've got no reviews online. Want me to ask your last 3 customers?",
      chip: { label: "Yes, do it", body: "Ask my last customers for reviews" },
    };
  }
  if (!b.proud_job) {
    return { text: "Tell me about a job you're proud of. It makes a great page.", chip: { label: "Text me", body: "A job I'm proud of: " } };
  }
  const listed = (board?.listings || []).filter((l) => l.live).length;
  if (listed < 3) {
    return { text: "You're missing from most directories. Want me on it?", chip: { label: "Get me listed", body: "Get me listed on the directories" } };
  }
  return { text: "Finished a job today? Text me one line and I'll make it a page.", chip: { label: "Text me", body: "Just finished a job: " } };
}
