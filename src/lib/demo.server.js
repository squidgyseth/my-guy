// Puts the demo business back to the state it was in seconds after sign-up, so the
// board fills in live during the call. Only the fields that identify the business
// survive; everything the pipeline or a call put there is cleared.
import { DEMO_SLUG } from "@/lib/demo";

const BLANK = {
  website: "",
  presence: null,
  gaps: [],
  facts: [],
  target_questions: [],
  scan_summary: "",
  services: [],
  service_area: [],
  differentiators: [],
  owner_quotes: [],
  proud_job: null,
  current_news: "",
  tone_notes: "",
  site_mode: "full_site",
  content_plan: [],
  content_plan_at: "",
  activity: [],
  status: "new",
};

export async function resetDemoBusiness(base44) {
  const page = await base44.entities.Business.filter({ slug: DEMO_SLUG }, { limit: 1 });
  const business = (Array.isArray(page) ? page : page.items || [])[0];
  if (!business) throw Object.assign(new Error("Demo business not found."), { status: 404 });

  // Its pages, AI answers, calls and texts go with it.
  await Promise.all([
    base44.entities.VisibilityCheck.deleteMany({ business_id: business.id }),
    base44.entities.ContentPiece.deleteMany({ business_id: business.id }),
    base44.entities.Interview.deleteMany({ business_id: business.id }),
    base44.entities.Message.deleteMany({ business_id: business.id }),
  ]);

  // The timestamp is the board's line in the sand: anything older is not the
  // owner's current story, even if a delete ever left a straggler behind.
  return base44.entities.Business.update(business.id, {
    ...BLANK,
    reset_at: new Date().toISOString(),
  });
}