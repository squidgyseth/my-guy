import { MT } from "@/lib/mt";

/**
 * Answers in this prototype are retrieval, not generation: each one is drawn
 * from a page M&T publishes, and carries the link it came from. Nothing here
 * is a quote from a person, a review, or a metric.
 */
export const KNOWLEDGE = [
  {
    id: "emergency",
    question: "Is anyone there at night?",
    keywords: ["night", "emergency", "24", "after", "hours", "weekend", "urgent", "available", "closed", "late", "flood"],
    answer:
      "Yes. M&T states that it provides service 24 hours a day, 7 days a week, with an emergency response team and preventive maintenance programs. For an emergency, call (212) 673-6700.",
    source: MT.sources.services,
  },
  {
    id: "areas",
    question: "Do you work in Westchester or New Jersey?",
    keywords: ["area", "westchester", "jersey", "nj", "brooklyn", "queens", "bronx", "manhattan", "serve", "cover", "region", "location", "travel", "outside"],
    answer:
      "The company works throughout the New York Metropolitan area, including Westchester County and New Jersey. That is the service area described on M&T's own about page.",
    source: MT.sources.about,
  },
  {
    id: "commercial",
    question: "Do you take on commercial buildings?",
    keywords: ["commercial", "building", "office", "hotel", "restaurant", "management", "manager", "property", "violation", "suppression", "fire", "contractor", "architect", "school", "hospital"],
    answer:
      "Yes. M&T's commercial work covers tailored plumbing solutions for businesses, violation removal and remediation, and fire suppression systems. The company describes servicing everything from million-square-foot commercial buildings to single-family apartments and homes.",
    source: MT.sources.services,
  },
  {
    id: "residential",
    question: "What residential work do you do?",
    keywords: ["residential", "apartment", "kitchen", "bath", "bathroom", "home", "house", "heating", "pipe", "repipe", "install", "renovation", "renovate"],
    answer:
      "Residential work includes re-piping complete buildings, installing heating systems, and installing or renovating kitchens and bathrooms. M&T also lists renovations of hospitals, houses of worship, retail stores, schools and hotels.",
    source: MT.sources.services,
  },
  {
    id: "since",
    question: "How long have you been in business?",
    keywords: ["long", "since", "1946", "history", "years", "established", "family", "owner", "founded", "old"],
    answer:
      "M&T Plumbing & Heating has been in business since 1946. Mark D. Teich is the owner and David Teich is vice president; the about page describes the company as a family business continuing the commitment to honesty and integrity that Mark's father established.",
    source: MT.sources.about,
  },
  {
    id: "contact",
    question: "Where is the office?",
    keywords: ["address", "located", "office", "where", "13th", "email", "contact", "phone", "number", "call", "reach"],
    answer:
      "The office is at 120 East 13th St. NY, NY 10003. Phone (212) 673-6700, email office@mtplumbing.com.",
    source: MT.sources.about,
  },
  {
    id: "licensed",
    question: "Are the plumbers licensed?",
    keywords: ["licensed", "certified", "trained", "license", "qualified", "insurance", "union"],
    answer:
      "M&T's about page describes the company as a licensed plumbing company and states that all of its plumbers are certified and trained in more than just the basics.",
    source: MT.sources.about,
  },
  {
    id: "clients",
    question: "Who do you work with?",
    keywords: ["clients", "brands", "disney", "tiffany", "marriott", "university", "morgan", "partners", "nonprofit", "who"],
    answer:
      "M&T describes working with general contractors, architects, large and small owners and managers of income-producing properties, and public and private non-profit organizations. Its clients section shows logos including Courtyard by Marriott, Tiffany, J.P. Morgan, Capital Grille, Columbia University and Disney.",
    source: MT.sources.about,
  },
  {
    id: "estimate",
    question: "How do I get an estimate?",
    keywords: ["estimate", "quote", "price", "cost", "pricing", "bid", "proposal", "appointment", "schedule", "book", "form"],
    answer:
      "M&T's site does not publish pricing or a booking form. The direct route is the office: (212) 673-6700 or office@mtplumbing.com.",
    source: MT.sources.home,
  },
  {
    id: "services",
    question: "What services do you offer?",
    keywords: ["services", "offer", "plumbing", "heating", "sprinkler", "alterations", "repairs", "maintenance", "suppression", "do"],
    answer:
      "The site groups the work as alterations, repairs and maintenance, and emergency service. Commercial services include violation removal and remediation and fire suppression systems; residential services cover re-pipes, heating systems, kitchen and bathroom renovation; emergency maintenance runs 24 hours a day.",
    source: MT.sources.services,
  },
];

export const FALLBACK_ANSWER =
  "This prototype answers only from M&T's published pages, and I do not have a sourced answer for that. Call (212) 673-6700 or email office@mtplumbing.com.";

const STOP = new Set([
  "the", "a", "an", "is", "are", "do", "does", "you", "your", "we", "i", "my", "to", "for", "of",
  "and", "or", "at", "in", "on", "it", "this", "that", "with", "can", "could", "would", "how",
  "what", "where", "when", "who", "any", "there", "have", "has", "be", "me", "please", "about",
]);

export function matchAnswer(input, extra = []) {
  const text = String(input || "").toLowerCase();
  const words = text.split(/[^a-z0-9&]+/).filter((w) => w.length > 1 && !STOP.has(w));
  const corpus = [...extra, ...KNOWLEDGE];

  let best = null;
  let bestScore = 0;

  for (const entry of corpus) {
    let score = 0;
    for (const word of words) {
      if (entry.keywords.includes(word)) score += 2;
      else if (entry.keywords.some((k) => k.length > 4 && word.includes(k))) score += 1;
      if (entry.question.toLowerCase().includes(word)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }

  if (!best || bestScore < 2) return null;
  return best;
}
