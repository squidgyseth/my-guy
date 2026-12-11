import { createFileRoute } from "@tanstack/react-router";
import { LegalSection, LegalShell } from "@/components/public/LegalShell";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms — My Guy" },
      { name: "description", content: "The terms for My Guy: what we send, how often, and how to stop." },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalShell title="Terms" updated="11 December 2026">
      <LegalSection title="Program name">
        <p>My Guy.</p>
      </LegalSection>

      <LegalSection title="What messages we send">
        <p>
          Updates about the owner's web pages, AI visibility results, replies to their texts, and call-back
          confirmations.
        </p>
      </LegalSection>

      <LegalSection title="How often, and what it costs">
        <p>Message frequency varies. Msg & data rates may apply.</p>
      </LegalSection>

      <LegalSection title="Stopping, and getting help">
        <p>Reply STOP to cancel, HELP for help. Reply START to start again.</p>
        <p>
          You can also email us any time at{" "}
          <span className="font-semibold text-foreground">SUPPORT_EMAIL</span>.
        </p>
      </LegalSection>

      <LegalSection title="Consent is optional">
        <p>
          Ticking the text consent box is your choice. You can sign up and use My Guy without it, and you can change
          your mind whenever you like.
        </p>
      </LegalSection>

      <LegalSection title="Carriers">
        <p>
          Mobile carriers are not liable for delayed or undelivered messages. Delivery depends on your network and your
          phone.
        </p>
      </LegalSection>

      <LegalSection title="What we promise, and what we don't">
        <p>
          We write honest pages from what you tell us, and we never invent a fact, a review or a licence. We cannot
          promise a ranking, a position in an AI answer, or a number of customers.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Anything unclear: <span className="font-semibold text-foreground">SUPPORT_EMAIL</span>.
        </p>
      </LegalSection>
    </LegalShell>
  );
}