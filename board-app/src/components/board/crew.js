/** The five crew members. One pastel tile each, colour-coded by agent. */
export const CREW = {
  intake: { tone: "caller", label: "The caller", note: "Answers the phone, texts you the job" },
  auditor: { tone: "auditor", label: "The auditor", note: "Checks what AI says about you" },
  strategist: { tone: "strategist", label: "The strategist", note: "Picks the questions worth winning" },
  copywriter: { tone: "copywriter", label: "The copywriter", note: "Writes the pages that get you named" },
  critic: { tone: "critic", label: "The critic", note: "Reads the reviews, scores the work" },
};

export const CREW_ORDER = ["intake", "auditor", "strategist", "copywriter", "critic"];

export const TONE_CLASS = {
  caller: "bg-caller",
  auditor: "bg-auditor",
  strategist: "bg-strategist",
  copywriter: "bg-copywriter",
  critic: "bg-critic",
  white: "bg-card",
};