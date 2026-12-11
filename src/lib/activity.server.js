// The owner board's live ticker. Every pipeline step appends one short line to
// the business, newest first, so /owner can show what the guy is doing right now.
const MAX_LINES = 40;

export async function logActivity(base44, businessId, text) {
  if (!businessId || !text) return null;

  const business = await base44.entities.Business.get(businessId).catch(() => null);
  if (!business) return null;

  const line = { at: new Date().toISOString(), text: String(text).trim().slice(0, 180) };
  const list = [line, ...(Array.isArray(business.activity) ? business.activity : [])].slice(0, MAX_LINES);

  return base44.entities.Business.update(businessId, { activity: list }).catch(() => null);
}