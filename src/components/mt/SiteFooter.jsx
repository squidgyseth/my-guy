import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { MT, MY_GUY } from "@/lib/mt";

export default function SiteFooter() {
  return (
    <footer className="border-t border-ink/15 bg-bone">
      <div className="mx-auto max-w-[1680px] px-4 pb-36 pt-16 sm:px-6 lg:px-10 lg:pb-28 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <p className="text-balance font-display text-[clamp(2.1rem,3.8vw,3.6rem)] leading-[1.02] tracking-[-0.02em] lg:col-span-5">
            Since 1946, on 13th Street.
          </p>

          <div className="grid gap-10 sm:grid-cols-3 lg:col-span-6 lg:col-start-7">
            <div>
              <p className="text-[13px] text-ink/50">Office</p>
              <address className="mt-3 space-y-1 text-[15px] not-italic leading-relaxed text-ink/85">
                <p>{MT.address}</p>
                <p>
                  <a href={MT.phoneHref} className="underline decoration-ink/25 underline-offset-4 hover:text-ink">
                    {MT.phone}
                  </a>
                </p>
                <p>
                  <a href={MT.emailHref} className="underline decoration-ink/25 underline-offset-4 hover:text-ink">
                    {MT.email}
                  </a>
                </p>
              </address>
            </div>

            <div>
              <p className="text-[13px] text-ink/50">Service area</p>
              <ul className="mt-3 space-y-1 text-[15px] leading-relaxed text-ink/85">
                {MT.regions.map((region) => (
                  <li key={region}>{region}</li>
                ))}
                <li>Emergency service, 24 hours a day</li>
              </ul>
            </div>

            <div>
              <p className="text-[13px] text-ink/50">This prototype</p>
              <ul className="mt-3 space-y-1 text-[15px] leading-relaxed">
                <li>
                  <Link to="/" className="underline decoration-ink/25 underline-offset-4 hover:text-ink">
                    My Guy, the field journal
                  </Link>
                </li>
                <li>
                  <Link to="/workspace" className="underline decoration-ink/25 underline-offset-4 hover:text-ink">
                    Demo owner workspace
                  </Link>
                </li>
                <li>
                  <a
                    href={MT.site}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 underline decoration-ink/25 underline-offset-4 hover:text-ink"
                  >
                    mtplumbing.com
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-ink/15 pt-6 text-xs leading-relaxed text-ink/55 sm:flex-row sm:items-start sm:justify-between">
          <p className="max-w-2xl">
            Prototype for {MY_GUY.name} ({MY_GUY.domain}). Business details and quoted lines come
            from mtplumbing.com/about and /services. No reviews, metrics or projects have been
            added, and this page does not submit contact details anywhere.
          </p>
          <p className="shrink-0">
            {MY_GUY.microsite} · concept only
          </p>
        </div>
      </div>
    </footer>
  );
}
