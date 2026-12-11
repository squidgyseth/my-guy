import { createFileRoute } from "@tanstack/react-router";
import { LegalSection, LegalShell } from "@/components/public/LegalShell";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — My Guy" },
      { name: "description", content: "How My Guy collects, uses and protects your information." },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy" updated="11 December 2026">
      <LegalSection title="The short version">
        <p>
          We ask for the details we need to write about your business and to talk to you. We do not sell them, and we
          do not hand your mobile number to anyone for their own marketing.
        </p>
      </LegalSection>

      <LegalSection title="What we collect">
        <p>
          Your name, business name, trade, neighbourhood, city, mobile number and website if you have one. Anything you
          tell us by text or on a call, and anything we can see publicly about your business, such as a listing or a
          review.
        </p>
      </LegalSection>

      <LegalSection title="What we do with it">
        <p>
          We write pages about your business, check whether AI assistants recommend you when locals ask, and text or
          call you about it. That is the whole job.
        </p>
      </LegalSection>

      <LegalSection title="Mobile information">
        <p>
          No mobile information will be shared with third parties or affiliates for marketing or promotional purposes.
          Text messaging originator opt-in data and consent will not be shared with any third parties.
        </p>
      </LegalSection>

      <LegalSection title="Text messages">
        <p>
          We only text you if you ticked the consent box on the sign-up form. Message frequency varies. Msg & data rates
          may apply. Reply STOP to opt out, HELP for help. Reply START to opt back in.
        </p>
      </LegalSection>

      <LegalSection title="Who we share it with">
        <p>
          Only the services that run My Guy for us: the phone and text provider, the AI models that write and search,
          and our hosting. They process your information for us and for nothing else.
        </p>
      </LegalSection>

      <LegalSection title="Keeping it, deleting it">
        <p>
          We keep your information while you are a customer. Ask us to delete it and we will, apart from anything the
          law makes us keep.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Questions about any of this: <span className="font-semibold text-foreground">SUPPORT_EMAIL</span>.
        </p>
      </LegalSection>
    </LegalShell>
  );
}