import { MessageSquare, Phone } from "lucide-react";
import ChannelBadges from "@/components/owner-board/ChannelBadges";
import Mascot from "@/components/owner-board/Mascot";

// The hero always dials the guy's own line (TWILIO_FROM_NUMBER), never the
// owner's number on the business record.
export default function GuyHero({ business, score, preferredChannel }) {
  const phone = business.guy_phone || "";
  const tel = business.guy_e164 || phone.replace(/[^\d+]/g, "");

  return (
    <section className="relative mt-4 overflow-hidden rounded-[20px] border border-line bg-card p-5 sm:mt-6 sm:p-8 lg:p-10">
      <Mascot
        variant="guy"
        className="absolute right-0 top-1/2 hidden h-[212px] w-[212px] -translate-y-1/2 md:block md:right-3 lg:h-[320px] lg:w-[320px] lg:right-[18px]"
      />

      <div className="relative max-w-[620px] md:max-w-none md:pr-[236px] lg:pr-[356px]">
        <p className="eyebrow inline-flex items-center gap-2 text-sidewalk">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" />
          {business.meta}
        </p>

        <h1 className="headline mt-4 text-[29px] leading-[1.06] text-ink sm:text-[40px] lg:text-[48px]">
          {score.total > 0 ? (
            <>
              Your guy got you named in{" "}
              <span className="whitespace-nowrap text-brand">
                {score.now} of {score.total}
              </span>{" "}
              AI answers
            </>
          ) : (
            <>Your guy is just getting started.</>
          )}
        </h1>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2.5">
          {phone && (
            <a
              href={`tel:${tel}`}
              className="numeral text-[28px] text-ink transition duration-200 hover:text-brand sm:text-[34px]"
            >
              {phone}
            </a>
          )}
          <ChannelBadges preferred={preferredChannel} />
        </div>

        <p className="mt-3 max-w-[400px] text-[14px] leading-relaxed text-sidewalk">
          One number for everything. Text him what needs doing. He does it, then texts you the
          outcome.
        </p>

        <div className="mt-6 flex flex-wrap gap-2.5">
          {phone && (
            <a
              href={`sms:${tel}`}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-brand px-6 text-[15px] font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#F03F13] active:translate-y-0"
            >
              <MessageSquare className="h-[18px] w-[18px]" strokeWidth={2.2} />
              Text your guy
            </a>
          )}
          {phone && (
            <a
              href={`tel:${tel}`}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-line bg-card px-6 text-[15px] font-semibold text-ink transition duration-200 hover:-translate-y-0.5 hover:border-ink/25 active:translate-y-0"
            >
              <Phone className="h-[18px] w-[18px]" strokeWidth={2.2} />
              Call your guy
            </a>
          )}
        </div>
      </div>
    </section>
  );
}