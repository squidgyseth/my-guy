// Owner board data (owner: Mars). The board's tiles read the real M&T records so
// they fill in live during a call. Read-only, service-role: the board is public.
import { SITE_HOST } from "@/lib/site-url";
import { DEMO_SLUG } from "@/lib/demo";

export const BOARD_SLUG = DEMO_SLUG;

function first(value) {
  return (Array.isArray(value) ? value : value?.items || [])[0] || null;
}

function all(value) {
  return Array.isArray(value) ? value : value?.items || [];
}

function hostLabel(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export async function readBoardData(base44) {
  const business = first(await base44.entities.Business.filter({ slug: BOARD_SLUG }, { limit: 1 }));
  if (!business) return null;

  const [checks, pieces, messages, interviews] = await Promise.all([
    base44.entities.VisibilityCheck.filter(
      { business_id: business.id, phase: "baseline" },
      { sort: "-created_date", limit: 10 },
    ),
    base44.entities.ContentPiece.filter({ business_id: business.id }, { sort: "-created_date", limit: 10 }),
    base44.entities.Message.filter({ business_id: business.id }, { sort: "-created_date", limit: 5 }),
    base44.entities.Interview.filter({ business_id: business.id }, { sort: "-created_date", limit: 1 }),
  ]);

  // A reset wipes the records and stamps reset_at. Anything older than the stamp
  // is ignored, so the board can never fall back to an earlier run.
  const since = business.reset_at || "";
  const fresh = (list) =>
    since ? list.filter((record) => String(record.created_date || "") >= since) : list;

  const baseline = fresh(all(checks));
  const pages = fresh(all(pieces));

  // Who AI names instead: the sources its answers actually cite.
  const cited = new Map();
  for (const check of baseline) {
    for (const url of check.citations || []) {
      const host = hostLabel(url);
      if (!host || host.includes(SITE_HOST)) continue;
      cited.set(host, (cited.get(host) || 0) + 1);
    }
  }
  const competitors = [...cited.entries()]
    .map(([name, answers]) => ({ name, answers }))
    .sort((a, b) => b.answers - a.answers)
    .slice(0, 3);

  const interview = first(fresh(all(interviews)));

  return {
    business: {
      reset_at: since,
      name: business.business_name || "",
      website: business.website || "",
      site_mode: business.site_mode || "",
      status: business.status || "",
      scan_summary: business.scan_summary || "",
      neighborhood: business.neighborhood || "",
      city: business.city || "",
      phone: business.phone || "",
      owner_name: business.owner_name || "",
      preferred_channel: business.preferred_channel || "sms",
    },
    visibility: {
      tested: baseline.length,
      named_in: baseline.filter((check) => check.mentioned === true).length,
      answers: baseline.map((check) => ({
        question: check.prompt || "",
        named: check.mentioned === true,
        engine: check.engine || "",
      })),
      competitors,
    },
    questions: (business.target_questions || []).map((q) => String(q)),
    presence: {
      listings: (business.presence?.listings || []).slice(0, 4),
      gaps: (business.gaps || []).slice(0, 3),
    },
    pages: pages.map((page) => ({
      title: page.title || page.question || "Untitled page",
      status: page.status || "draft",
      critic_score: typeof page.critic_score === "number" ? page.critic_score : null,
    })),
    published: pages.filter((page) => page.status === "published").length,
    messages: fresh(all(messages)).map((message) => ({
      direction: message.direction,
      channel: message.channel,
      body: message.body,
      at: message.created_date,
    })),
    last_call: interview ? { status: interview.status, summary: interview.summary || "", at: interview.created_date } : null,
  };
}