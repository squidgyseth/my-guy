// The status page reads its steps straight off Business.status — nothing here is
// simulated. Stage 3 plugs scanPresence() + checkVisibility() into startPipeline,
// Stage 4 plugs startCall() in, and the page follows along with no UI changes.

export const PIPELINE_STEPS = [
  { key: "scan", label: "Looking you up online…", after: ["scanned", "calling", "interviewed", "content_ready", "live"] },
  { key: "visibility", label: "Asking ChatGPT about you…", after: ["calling", "interviewed", "content_ready", "live"] },
  { key: "call", label: "Your guy is calling you now 📞", after: ["interviewed", "content_ready", "live"] },
  { key: "pages", label: "Writing your pages…", after: ["content_ready", "live"] },
  { key: "live", label: "You're live ✅", after: ["live"] },
];

export function stepStates(status) {
  let claimed = false;
  return PIPELINE_STEPS.map((step) => {
    if (step.after.includes(status)) return "done";
    if (!claimed) {
      claimed = true;
      return "active";
    }
    return "todo";
  });
}

// The single hook Stages 3-4 plug into.
export async function startPipeline() {
  // Stage 3: await scanPresence(business.id); await checkVisibility(business.id)
  // Stage 4: await startCall(business.id)
  // Neither exists yet, so the business stays at status "new" and the status
  // page says so honestly instead of faking progress.
}