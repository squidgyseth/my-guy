import { createFileRoute } from "@tanstack/react-router";
import { AskProvider } from "@/components/mt/AskProvider";
import AnswersLedger from "@/components/mt/AnswersLedger";
import ChapterStage from "@/components/mt/ChapterStage";
import ServiceLedger from "@/components/mt/ServiceLedger";
import SiteFooter from "@/components/mt/SiteFooter";
import SourceColumns from "@/components/mt/SourceColumns";
import SwitchBar from "@/components/site/SwitchBar";

export const Route = createFileRoute("/mt")({
  head: () => ({
    meta: [
      { title: "M&T Plumbing & Heating, since 1946" },
      {
        name: "description",
        content:
          "M&T Plumbing & Heating on East 13th Street: commercial, residential and 24-hour emergency plumbing across the New York Metropolitan area. A prototype for My Guy.",
      },
    ],
  }),
  component: MtHome,
});

function MtHome() {
  return (
    <div className="mt-example-theme"><AskProvider>
      <SwitchBar current="mnt" />
      <main>
        <ChapterStage />
        <SourceColumns />
        <ServiceLedger />
        <AnswersLedger />
      </main>
      <SiteFooter />
    </AskProvider></div>
  );
}
