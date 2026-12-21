import { InkText } from "@/components/InkText";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

import { Link } from "react-router-dom";
import { competitionRegistrationLinks } from "@/lib/registration-links";
import makeup from "@/assets/mediliv/Makeup.webp";
import lashes from "@/assets/mediliv/Lash.webp";
import fashion from "@/assets/mediliv/fashion.png";
import crowd from "@/assets/mediliv/expo.webp";
import miss from "@/assets/mediliv/misspanacheupdate.webp";
const contestTracks = [
  {
    number: "01",
    title: "Barbing",
    description: "Blend a fade and define the hairline within the time limit.",
  },
  {
    number: "02",
    title: "Beauty Makeup",
    description:
      "Choose colours that suit the model and create an even finish.",
  },
  {
    number: "03",
    title: "SFX Makeup",
    description:
      "Use texture and colour to create a special effect that reads clearly on stage.",
  },
  {
    number: "04",
    title: "Braiding",
    description: "Keep sections neat and tension even as you braid.",
  },
  {
    number: "05",
    title: "Artistic Hairstyling",
    description: "Build a hairstyle that holds its shape from every angle.",
  },
  {
    number: "06",
    title: "Wig Installation",
    description: "Fit the wig and blend the lace at the hairline.",
  },
  {
    number: "07",
    title: "Nails Installation",
    description: "Shape each nail consistently and finish the details cleanly.",
  },
  {
    number: "08",
    title: "Lash Extensions Installation",
    description: "Balance lash length, direction and density across both eyes.",
  },
];

const formatSteps = [
  ["Choose your category", "Pick the skill you want to demonstrate live."],
  [
    "Apply online",
    "Share your profile, links to your work and why you’d like to compete.",
  ],
  [
    "Confirm on WhatsApp",
    "After submitting the form, follow the link to confirm your entry.",
  ],
  [
    "Compete live",
    "Complete your look within the time limit and present it to the judges.",
  ],
];
const judgingPillars = [
  "Technical precision and finish",
  "Creative interpretation and originality",
  "Control under time pressure",
  "Presentation quality on the day",
  "Consistency from start to final reveal",
];

const registration = competitionRegistrationLinks.panache360.path;
export default function Panache360Page() {
  return (
    <>
      <Header />
      <main>
        <section className="pt-10 md:pt-16 overflow-hidden">
          <div className="mx-[8%] max-w-[46rem]">
            <h1 data-rise="" className="review-title">
              Panache <em>360</em>
            </h1>
            <InkText intro className="programme-copy">
              Eight beauty disciplines, one timed competition. Judges look for
              precision and originality under pressure.
            </InkText>
            <div className="flex flex-wrap items-center gap-6">
              <Link className="web-pill" to={registration}>
                Apply to compete
              </Link>
              <a className="underline" href="#tracks">
                See categories
              </a>
            </div>
          </div>
          <div className="relative mt-10">
            <div
              aria-hidden="true"
              className="text-center font-bold text-[25vw] tracking-[-.065em] leading-[.85] text-[#c4dff4]"
              data-drift="90"
            >
              Panache
            </div>
            <div className="relative -mt-[4vw] lg:-mt-[9vw] grid grid-cols-2 gap-[2vw] px-[2.5vw]">
              <img
                data-drift="-150"
                src={makeup}
                alt="Makeup artistry"
                className="w-full aspect-[1.23] object-cover"
              />
              <img
                data-drift="-245"
                src={lashes}
                alt="Lash application"
                className="mt-[2vw] w-full aspect-[1.23] object-cover"
              />
            </div>
          </div>
        </section>
        <section className="py-20 md:py-32 text-center">
          <h2 className="web-heading px-5">
            About the <span className="font-display">Competition</span>
          </h2>
          <InkText className="mx-auto my-8 px-5 max-w-3xl text-xl md:text-3xl leading-tight font-medium">
            Contestants complete a look on stage, from the first cut or
            brushstroke to the final presentation. The judges assess both the
            technique and the result.
          </InkText>
          <Link
            className="underline underline-offset-4"
            to="/panache-expo/panache-360/leaderboard"
          >
            View competition results ↗
          </Link>
          <div
            data-sequence=""
            className="grid items-center grid-cols-[1.8fr_1fr_1fr] gap-[2vw] px-[2.5vw] mt-16"
          >
            <img
              loading="lazy"
              src={crowd}
              alt="Panache Expo audience"
              className="w-full aspect-[1.13] object-cover"
            />
            <img
              loading="lazy"
              src={fashion}
              alt="Panache Fashion Night"
              className="w-full"
            />
            <img
              loading="lazy"
              src={miss}
              alt="Miss Panache"
              className="w-full aspect-square object-cover"
            />
          </div>
        </section>
        <section className="bg-[#f7f5f8] px-[6%] py-16">
          <h2 className="web-heading text-center">
            Competition <span className="font-display">Format</span>
          </h2>
          <ol
            data-sequence=""
            className="mx-auto max-w-7xl grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12"
          >
            {formatSteps.map(([title, copy], i) => (
              <li key={title} className="bg-white p-6">
                <span>0{i + 1}.</span>
                <h3 className="text-2xl mt-7 mb-3">{title}</h3>
                {copy}
              </li>
            ))}
          </ol>
        </section>
        <section className="mx-auto max-w-7xl px-6 py-24" id="tracks">
          <h2 className="web-heading text-center">
            Competition <span className="font-display">categories</span>
          </h2>
          <div
            data-sequence=""
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mt-16"
          >
            {contestTracks.map((t) => (
              <article
                data-reveal=""
                tabIndex={0}
                aria-label={t.title}
                className="relative bg-[#f7f5f8] p-7"
                key={t.number}
              >
                <span>{t.number}.</span>
                <h3 className="mt-10 text-3xl tracking-tight">{t.title}</h3>
                <p data-detail="" className="mt-4 text-lg leading-tight">
                  {t.description}
                </p>
              </article>
            ))}
            <aside className="bg-primary/5 p-7">
              <h3 className="text-2xl">Judging criteria</h3>
              <ul className="mt-6 space-y-2">
                {judgingPillars.map((j) => (
                  <li key={j}>{j}</li>
                ))}
              </ul>
            </aside>
          </div>
          <div className="mt-12 flex flex-wrap justify-center gap-6 items-center">
            <Link className="web-pill" to={registration}>
              Apply to compete
            </Link>
            <Link className="underline" to="/panache-expo/contact">
              Contact the team
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
