import { useState } from "react";
import { Pause, Play } from "lucide-react";
import sponsor1 from "@/assets/sponsors/sponsor1.jpeg";
import sponsor2 from "@/assets/sponsors/sponsor2.jpeg";
import sponsor3 from "@/assets/sponsors/sponsor3.jpeg";
import sponsor4 from "@/assets/sponsors/sponsor4.jpeg";
import sponsor5 from "@/assets/sponsors/sponsor5.jpeg";
import sponsor6 from "@/assets/sponsors/sponsor6.jpeg";
import sponsor7 from "@/assets/sponsors/sponsor7.jpeg";
import sponsor8 from "@/assets/sponsors/sponsor8.jpeg";
import sponsor9 from "@/assets/sponsors/sponsor9.jpeg";
import sponsor10 from "@/assets/sponsors/sponsor10.jpeg";
import sponsor11 from "@/assets/sponsors/sponsor11.jpeg";
import sponsor12 from "@/assets/sponsors/sponsor12.jpeg";
import sponsor13 from "@/assets/sponsors/sponsor13.jpeg";
import sponsor14 from "@/assets/sponsors/sponsor14.jpeg";
import sponsor15 from "@/assets/sponsors/sponsor15.jpeg";
import aaFoundation from "@/assets/sponsors/aa-foundation.jpeg";
import kemLogo from "@/assets/sponsors/kem-logo-blanc.png";
import kovrLogo from "@/assets/sponsors/kovr-cosmetics.svg";
import primeVenturesLogo from "@/assets/sponsors/prime-ventures-holdings.png";

const sponsors = [
  { name: "Sponsor 1", logo: sponsor1 },
  { name: "Sponsor 2", logo: sponsor2 },
  { name: "Sponsor 3", logo: sponsor3 },
  { name: "Sponsor 4", logo: sponsor4 },
  { name: "Sponsor 5", logo: sponsor5 },
  { name: "Sponsor 6", logo: sponsor6 },
  { name: "Sponsor 7", logo: sponsor7 },
  { name: "Sponsor 8", logo: sponsor8 },
  { name: "Sponsor 9", logo: sponsor9 },
  { name: "Sponsor 10", logo: sponsor10 },
  { name: "Sponsor 11", logo: sponsor11 },
  { name: "Sponsor 12", logo: sponsor12 },
  { name: "Sponsor 13", logo: sponsor13 },
  { name: "Sponsor 14", logo: sponsor14 },
  { name: "Sponsor 15", logo: sponsor15 },
];

const panacheOfficialSponsors = [
  {
    name: "KOVR Cosmetics",
    logo: kovrLogo,
    role: "Official beauty partner",
    className: "bg-black",
    imageClassName: "",
  },
  {
    name: "KEM",
    logo: kemLogo,
    role: "Official hair and body partner",
    className: "bg-[#1a1511]",
    imageClassName: "",
  },
];

const panacheSponsors = [...sponsors];

const cyesOfficialSponsors = [
  {
    name: "Prime Ventures Holdings Ltd",
    logo: primeVenturesLogo,
    role: "Official CYES sponsor",
    className: "bg-canvas",
    imageClassName: "max-h-[9rem] px-5",
  },
];

const cyesSponsors = [
  ...cyesOfficialSponsors.map(({ name, logo }) => ({ name, logo })),
  ...sponsors,
  { name: "AA Foundation", logo: aaFoundation },
];

type SponsorsMarqueeVariant = "panache" | "cyes";

type SponsorsMarqueeProps = {
  variant?: SponsorsMarqueeVariant;
};

export const SponsorsMarquee = ({
  variant = "panache",
}: SponsorsMarqueeProps) => {
  const [paused, setPaused] = useState(false);
  const isCyesVariant = variant === "cyes";
  const activeSponsors = isCyesVariant ? cyesSponsors : panacheSponsors;
  const sectionBackgroundClassName = isCyesVariant ? "bg-canvas" : "bg-accent";
  const sponsorCardClassName = isCyesVariant
    ? "bg-white/88 shadow-soft"
    : "bg-white";

  return (
    <section
      className={`relative overflow-hidden py-16 ${sectionBackgroundClassName}`}
    >
      {/* {isCyesVariant ? (
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_18%,rgba(21,109,59,0.1),transparent_24%),radial-gradient(circle_at_83%_22%,rgba(24,117,210,0.12),transparent_26%),radial-gradient(circle_at_48%_88%,rgba(255,178,0,0.1),transparent_22%),linear-gradient(180deg,rgba(247,248,243,0.92)_0%,rgba(247,248,243,1)_100%)]" />
      ) : null} */}
      <div className="mx-auto mb-14 flex max-w-7xl flex-col gap-8 px-6 md:mb-16 md:flex-row md:items-start md:justify-between md:gap-16">
        <div className="max-w-[34rem]">
          <h2 data-rise="" className="text-ink">
            <span className="block font-sans text-[clamp(3rem,7vw,4.75rem)] font-semibold leading-[1.06] tracking-[-0.025em]">
              Sponsors
            </span>
            <span className="block font-display text-[clamp(3.1rem,7.2vw,5rem)] font-bold leading-[1.06] tracking-[-0.045em]">
              &amp; Partners
            </span>
          </h2>
        </div>

        <p className="max-w-[34rem] font-sans text-[clamp(1.35rem,2.8vw,2rem)] font-medium leading-[1.2] tracking-[-0.03em] text-ink md:pt-2">
          {isCyesVariant
            ? "Proudly supported by organizations championing youth entrepreneurship, civic leadership, and event visibility."
            : "Proudly supported by leading organizations championing beauty, fashion, and youth empowerment."}
        </p>
      </div>

      {isCyesVariant ? (
        <div className="mx-auto mb-12 max-w-7xl px-6">
          <div className="rounded-[2.2rem] border border-black/8 bg-white/78 px-5 py-6 shadow-soft backdrop-blur-sm md:px-7 md:py-7">
            <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
              <div className="max-w-[28rem]">
                <p className="font-sans text-[0.74rem] font-semibold uppercase tracking-[0.22em] text-cyes-green">
                  Official CYES Sponsor
                </p>
                <h3 className="mt-3 font-sans text-[clamp(1.9rem,3vw,2.8rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-ink">
                  Prime Ventures Holdings Ltd is backing the CYES 2026
                  experience.
                </h3>
                <p className="mt-3 font-sans text-sm leading-relaxed text-ink/68 md:text-base">
                  Their support helps strengthen the summit, awards visibility,
                  and youth entrepreneurship platform.
                </p>
              </div>

              <div className="grid gap-4">
                {cyesOfficialSponsors.map((sponsor) => (
                  <div
                    key={sponsor.name}
                    className="overflow-hidden rounded-[20px] border border-black/8 bg-[#f8f5ef] shadow-soft"
                  >
                    <div
                      className={`flex min-h-[15rem] items-center justify-center ${sponsor.className}`}
                    >
                      <img
                        src={sponsor.logo}
                        alt={sponsor.name}
                        className={`max-w-full object-contain ${sponsor.imageClassName}`}
                      />
                    </div>

                    <div className="border-t border-black/6 bg-white/88 px-4 py-4">
                      <p className="font-sans text-sm font-semibold tracking-[-0.03em] text-ink">
                        {sponsor.name}
                      </p>
                      <p className="mt-1 font-sans text-sm leading-relaxed text-ink/62">
                        {sponsor.role}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {!isCyesVariant ? (
        <div className="mx-auto mb-12 max-w-7xl px-6">
          <div className="rounded-[2.2rem] border border-black/8 bg-white/78 px-5 py-6 shadow-soft backdrop-blur-sm md:px-7 md:py-7">
            <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
              <div className="max-w-[28rem]">
                <p className="font-sans text-[0.74rem] font-semibold uppercase tracking-[0.22em] text-primary">
                  Official Panache Expo Sponsors
                </p>
                <h3 className="mt-3 font-sans text-[clamp(1.9rem,3vw,2.8rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-ink">
                  The brands directly backing the Panache Expo 2026 experience.
                </h3>
                <p className="mt-3 font-sans text-sm leading-relaxed text-ink/68 md:text-base">
                  These are the official sponsor brands helping fund visibility,
                  presentation quality, and the wider experience around Panache
                  Expo.
                </p>
                <p className="mt-3 max-w-[24rem] font-sans text-sm leading-relaxed text-ink/58">
                  Their support stretches across audience experience, brand
                  presence, and the kind of polish the event wants to be known
                  for.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {panacheOfficialSponsors.map((sponsor) => (
                  <div
                    key={sponsor.name}
                    className="overflow-hidden rounded-[20px] border border-black/8 bg-[#f8f5ef] shadow-soft"
                  >
                    <div
                      className={`flex min-h-[15rem] items-center justify-center  ${sponsor.className}`}
                    >
                      <img
                        src={sponsor.logo}
                        alt={sponsor.name}
                        className={` max-h-[17rem] object-cover ${sponsor.imageClassName}`}
                      />
                    </div>

                    <div className="border-t border-black/6 bg-white/88 px-4 py-4">
                      <p className="font-sans text-sm font-semibold tracking-[-0.03em] text-ink">
                        {sponsor.name}
                      </p>
                      <p className="mt-1 font-sans text-sm leading-relaxed text-ink/62">
                        {sponsor.role}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <div className="sponsor-reel" data-paused={paused}>
        <div className="sponsor-track">
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={copy === 1}>
              {activeSponsors.map((sponsor) => (
                <div
                  key={sponsor.name}
                  className={`flex h-24 items-center justify-center rounded-xl p-2 ${sponsorCardClassName}`}
                >
                  <img
                    src={sponsor.logo}
                    alt={sponsor.name}
                    loading="lazy"
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          className="mx-auto mt-5 items-center gap-2 px-4 py-3 text-sm"
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}
          {paused ? "Play" : "Pause"} sponsor logos
        </button>
      </div>
    </section>
  );
};
