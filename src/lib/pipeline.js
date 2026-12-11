// The status page reads its steps straight off Business.status — nothing here is
// simulated. The scan + baseline run in src/lib/scan.server.js; Stage 4 plugs the
// call in there, and the page follows along with no UI changes.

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