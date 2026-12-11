import ChannelBadges from "@/components/board/ChannelBadges";
import Mascot from "@/components/board/Mascot";
import Pill from "@/components/board/Pill";

export default function GuyHero({ business, score, preferredChannel, onText }) {
  const phone = business.guy_phone || "";
  const tel = phone.replace(/[^\d+]/g, "");

  return (
    <section className="mt-4 overflow-hidden rounded-[28px] border border-line bg-card sm:mt-6">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-2.5 sm:px-8">
        <span className="eyebrow text-ink">My Guy</span>
        <span className="eyebrow text-ink/45">Intake &amp; field notes</span>
      </div>

      <div className="relative p-5 sm:p-8 lg:p-10">
        <Mascot
          variant="guy"
          className="pointer-events-none absolute right-1 top-1/2 hidden h-[236px] w-[236px] -translate-y-1/2 md:block lg:right-5 lg:h-[318px] lg:w-[318px]"
        />

        <div className="relative md:pr-[240px] lg:pr-[346px]">
          <p className="eyebrow text-ink/45">
            {business.neighborhood} · since {business.since}
          </p>

          <h1 className="headline mt-4 text-[34px] text-ink sm:text-[46px] lg:text-[58px]">
            Your guy got you named in {score.now} of {score.total} AI answers
            <span className="text-brand">.</span>
          </h1>

          <p className="mt-4 max-w-[400px] text-[14px] leading-relaxed text-ink/60">
            One number for everything. Text him what needs doing. He does it, then texts you the
            outcome.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Pill onClick={onText}>Text your guy</Pill>
            {phone && (
              <Pill as="a" href={`tel:${tel}`} variant="link">
                Call {phone}
              </Pill>
            )}
          </div>

          <div className="mt-6">
            <ChannelBadges preferred={preferredChannel} />
          </div>

          <Mascot variant="guy" className="mt-5 h-40 w-40 md:hidden" />
        </div>
      </div>
    </section>
  );
}