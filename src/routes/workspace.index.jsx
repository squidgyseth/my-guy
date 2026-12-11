import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useDemoAnswers } from "@/hooks/usePublishedAnswers";
import DraftReview from "@/components/workspace/DraftReview";
import PublicAnswersPreview from "@/components/workspace/PublicAnswersPreview";

export const Route = createFileRoute("/workspace/")({
  head: () => ({ meta: [{ title: "Content — demo owner workspace" }] }),
  component: WorkspaceContent,
});

function WorkspaceContent() {
  const { answers, setPublished } = useDemoAnswers();
  const [notice, setNotice] = useState("");
  function changeStatus(answer, status) {
    setPublished(answer.id, status === "published");
    setNotice(
      status === "published"
        ? "Added to the M&T example in this browser."
        : "Returned to draft.",
    );
  }
  const drafts = answers.filter((item) => item.status === "draft");
  const published = answers.filter((item) => item.status === "published");
  const draft = drafts[0] ?? null;

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-7">
        <p className="max-w-xl text-[15px] leading-[1.7] text-ink/70">
          The owner reads the draft, checks the wording against the
          office&apos;s own page, and approves it. Approving writes the answer
          to the prototype&apos;s answers list, where the public page and the
          Ask panel both read it.
        </p>

        {notice && (
          <p
            role="status"
            className="mt-6 border-l-2 border-acid pl-3 text-sm leading-relaxed text-ink/75"
          >
            {notice}
          </p>
        )}
        <DraftReview
          draft={draft}
          busy={false}
          onPublish={() => changeStatus(draft, "published")}
        />

        <section className="mt-14" aria-labelledby="published-heading">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="published-heading" className="font-display text-2xl">
              On the public page
            </h2>
            <span className="text-xs text-ink/45">
              {published.length} {published.length === 1 ? "answer" : "answers"}
            </span>
          </div>
          <ul className="mt-4 border-b border-ink/15">
            {published.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-start justify-between gap-3 border-t border-ink/15 py-4"
              >
                <div className="max-w-md">
                  <p className="text-[15px] leading-relaxed text-ink/85">
                    {item.question}
                  </p>
                  <p className="mt-1 text-xs text-ink/45">
                    {item.source_label}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => changeStatus(item, "draft")}
                  className="min-h-[44px] text-xs text-ink/50 underline decoration-ink/25 underline-offset-4 transition-colors hover:text-ink disabled:opacity-50"
                >
                  Send back to draft
                </button>
              </li>
            ))}
            {published.length === 0 && (
              <li className="border-t border-ink/15 py-4 text-sm text-ink/55">
                Nothing is published yet. Approve the draft to start the list.
              </li>
            )}
          </ul>
        </section>
      </div>

      <div className="lg:col-span-4 lg:col-start-9">
        <PublicAnswersPreview answers={published} />
      </div>
    </div>
  );
}
