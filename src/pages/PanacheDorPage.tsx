import AwardMomentImage from "@/assets/Award1.jpeg";
import PanacheAwards from "@/assets/PanacheAwards.jpeg";
import BusinessFeatureImage from "@/assets/businesscomp.jpeg";
import MissPanacheImage from "@/assets/misspanache-subject-mask.png";
import WinnersListImage from "@/assets/PanacheDorWinners.jpeg";
import MediaTourImage from "@/assets/panache-award-night/panache-award-night-2025-01.jpg";
import VideoAdvertImage from "@/assets/panache-award-night/panache-award-night-2025-04.jpg";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ProgrammeHero } from "@/components/registration/ProgrammeHero";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const peoplesChoiceHighlights = [
  {
    title: "Free business website",
    image: BusinessFeatureImage,
    alt: "Panache business summit and brand visibility moment",
    imageClassName: "object-[center_42%]",
  },
  {
    title: "Professional video advert",
    image: VideoAdvertImage,
    alt: "Panache award presentation moment captured for promotion",
    imageClassName: "object-[center_36%]",
  },
  {
    title: "Media tours",
    image: MediaTourImage,
    alt: "Panache red carpet media backdrop",
    imageClassName: "object-[center_45%]",
  },
  {
    title: "Feature on our official website",
    image: WinnersListImage,
    alt: "Panache D'or winners archive collage",
    imageClassName: "object-[center_30%]",
  },
  {
    title: "Official Panache D'or ambassador status",
    image: MissPanacheImage,
    alt: "Miss Panache D'or titleholder portrait",
    imageClassName: "object-contain object-bottom",
  },
  {
    title: "DJI Pocket 3 vlogging camera",
    image: AwardMomentImage,
    alt: "Panache stage recognition moment for creator visibility",
    imageClassName: "object-[center_38%]",
  },
];

export default function PanacheDorPage() {
  return (
    <>
      <Header />
      <main>
        <ProgrammeHero
          title={
            <>
              Panache D’or <em>awards</em>
            </>
          }
          description="Meet the designers, entrepreneurs and beauty professionals recognised at Panache Expo."
          images={[
            PanacheAwards,
            AwardMomentImage,
            MediaTourImage,
            VideoAdvertImage,
          ]}
        >
          <Link
            className="programme-cta"
            to="/panache-expo/panache-dor/leaderboard"
          >
            View the 2026 public vote <ArrowRight size={20} />
          </Link>
          <a className="programme-row mt-9" href="#titleholder">
            <span>
              Miss Panache D’or 2025
              <small>Djoulhida Soule, CEO of Charisma Beauty Skincare</small>
            </span>
            <ArrowRight />
          </a>
          <Link
            className="programme-row"
            to="/panache-expo/panache-dor/tickets"
          >
            <span>
              2026 Awards Night<small>Get help with an existing ticket.</small>
            </span>
            <ArrowRight />
          </Link>
        </ProgrammeHero>
        <section
          id="titleholder"
          className="programme programme-split scroll-mt-16 border-t"
        >
          <div>
            <h2 className="web-heading">
              Miss Panache D’or <em>2025</em>
            </h2>
            <img
              loading="lazy"
              src={MissPanacheImage}
              alt="Djoulhida Soule"
              className="h-80 mx-auto mt-7 object-contain"
            />
            <p className="programme-copy">
              Djoulhida Soule leads Charisma Beauty Skincare. As Miss Panache
              D’or 2025, she represented Panache at public events and in the
              media.
            </p>
          </div>
          <a href={WinnersListImage}>
            <img
              src={WinnersListImage}
              alt="Open the Panache D’or winners list at full size"
              className="max-h-[38rem] mx-auto w-auto"
              loading="lazy"
            />
          </a>
        </section>
        <section className="programme border-t">
          <h2 className="web-heading">
            How the awards <em>work</em>
          </h2>
          <div className="programme-split">
            <p className="programme-copy">
              In each category, paid public votes counted for 70% of the score.
              Each vote cost 100 FCFA and supporters could vote more than once.
              The jury awarded the other 30% for professionalism, impact,
              creativity, consistency, achievements and service to the industry
              or community.
            </p>
            <div>
              <h3 className="text-3xl">People’s Choice</h3>
              <p className="mt-3 text-lg">
                The nominee with the most online votes wins this separate award.
                The jury’s score does not affect it.
              </p>
              <Link
                to="/panache-expo/panache-dor/vote"
                className="programme-link"
              >
                View nominees <ArrowRight />
              </Link>
            </div>
          </div>
          <div
            className="grid grid-cols-2 sm:grid-cols-3 gap-6 mt-7"
            data-sequence=""
          >
            {peoplesChoiceHighlights.map((item) => (
              <figure key={item.title}>
                <img
                  loading="lazy"
                  className={
                    "aspect-video object-cover w-full rounded-xl " +
                    item.imageClassName
                  }
                  src={item.image}
                  alt={item.alt}
                />
                <figcaption className="mt-2 text-lg">{item.title}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
