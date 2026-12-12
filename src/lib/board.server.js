// Owner board data (owner: Mars). The board's tiles read the real M&T records so
// they fill in live during a call. Read-only, service-role: the board is public.
import { secrets } from "base44:runtime";
import { SITE_HOST, siteUrl } from "@/lib/site-url";
import { DEMO_SLUG } from "@/lib/demo";

export const BOARD_SLUG = DEMO_SLUG;

// The guy's own number, never the owner's: it is the one Twilio/Vapi line we run.
const FALLBACK_GUY_PHONE = "+19146771421";

// A call that never sent its "ended" event stops being live after this long.
const CALL_LIVE_MS = 30 * 60 * 1000;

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

  const [roomMessages, checks, pieces, messages, interviews] = await Promise.all([
    base44.entities.RoomMessage.filter({ business_id: business.id }, { sort: "-created_date", limit: 10 }),
    base44.entities.VisibilityCheck.filter(
      { business_id: business.id, phase: "baseline" },
      { sort: "-created_date", limit: 10 },
    ),
    base44.entities.ContentPiece.filter({ business_id: business.id }, { sort: "-created_date", limit: 10 }),
    base44.entities.Message.filter({ business_id: business.id }, { sort: "-created_date", limit: 5 }),
    base44.entities.Interview.filter({ business_id: business.id }, { sort: "-created_date", limit: 5 }),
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

  const interviewList = fresh(all(interviews));
  const interview = first(interviewList);

  // A call is live while its interview says in_call and started recently.
  const live =
    interviewList.find(
      (item) =>
        item.status === "in_call" &&
        Date.now() - new Date(item.started_at || item.created_date).getTime() < CALL_LIVE_MS,
    ) || null;

  const activity = (Array.isArray(business.activity) ? business.activity : [])
    .filter((line) => line?.text && (!since || String(line.at || "") >= since))
    .slice(0, 6)
    .map((line) => ({ at: line.at || "", text: String(line.text) }));

  return {
    business: {
      reset_at: since,
      id: business.id,
      name: business.business_name || "",
      website: business.website || "",
      slug: business.slug || "",
      site_url: siteUrl(business),
      status_token: business.status_token || "",
      site_mode: business.site_mode || "",
      status: business.status || "",
      scan_summary: business.scan_summary || "",
      neighborhood: business.neighborhood || "",
      city: business.city || "",
      guy_phone: secrets.get("TWILIO_FROM_NUMBER") || FALLBACK_GUY_PHONE,
      owner_name: business.owner_name || "",
      preferred_channel: business.preferred_channel || "sms",
    },
    live_call: live ? { started_at: live.started_at || live.created_date } : null,
    activity,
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
      id: page.id,
      slug: page.slug || "",
      title: page.title || page.question || "Untitled page",
      status: page.status || "draft",
      critic_score: typeof page.critic_score === "number" ? page.critic_score : null,
    })),
    published: pages.filter((page) => page.status === "published").length,
    // The crew's room, newest first, cut down to what a tile can show.
    room: fresh(all(roomMessages))
      .map((message) => ({
        id: message.id,
        name: message.sender_name || "",
        text: String(message.content || "")
          .replace(/```[\s\S]*?```/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 180),
        at: message.created_date,
      }))
      .filter((message) => message.text),
    messages: fresh(all(messages)).map((message) => ({
      direction: message.direction,
      channel: message.channel,
      body: message.body,
      at: message.created_date,
    })),
    last_call: interview ? { status: interview.status, summary: interview.summary || "", at: interview.created_date } : null,
  };
}