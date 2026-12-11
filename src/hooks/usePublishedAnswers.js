import { useSyncExternalStore } from "react";
import { KNOWLEDGE } from "@/lib/knowledge";

// Approval on the public demo is local to its visitor. Demo actions never write business records.
const key = "my-guy.mt-example.approved";
const changed = "mt-example-approval";
const draft = KNOWLEDGE.find((item) => item.id === "residential");
let memoryValue = false;

function snapshot() {
  try {
    return localStorage.getItem(key) === "yes";
  } catch {
    return memoryValue;
  }
}

function subscribe(listener) {
  window.addEventListener("storage", listener);
  window.addEventListener(changed, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(changed, listener);
  };
}

function setPublished(id, published) {
  if (id !== draft.id) return;
  memoryValue = published;
  try {
    localStorage.setItem(key, published ? "yes" : "no");
  } catch {
    // The demo still works for this session when browser storage is disabled.
  }
  window.dispatchEvent(new Event(changed));
}

export function useDemoAnswers() {
  const published = useSyncExternalStore(subscribe, snapshot, () => false);
  const answer = {
    ...draft,
    keywords: draft.keywords.join(", "),
    source_url: draft.source.url,
    source_label: draft.source.label,
    status: published ? "published" : "draft",
  };
  return { answers: [answer], setPublished };
}

export function usePublishedAnswers() {
  return {
    answers: useDemoAnswers().answers.filter((a) => a.status === "published"),
    loading: false,
  };
}
