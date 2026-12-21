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
    description:
      "Clean fades, shape control, finishing discipline, and composure under time pressure.",
  },
  {
    number: "02",
    title: "Beauty Makeup",
    description:
      "Skin finish, balance, color control, and polished execution built for stage visibility.",
  },
  {
    number: "03",
    title: "SFX Makeup",
    description:
      "Transformative thinking, texture play, and bold technical decisions that still read cleanly.",
  },
  {
    number: "04",
    title: "Braiding",
    description:
      "Parting precision, grip consistency, neatness, and speed across a complete live presentation.",
  },
  {
    number: "05",
    title: "Artistic Hairstyling",
    description:
      "Shape, editorial form, finish, and the ability to create a strong visual statement quickly.",
  },
  {
    number: "06",
    title: "Wig Installation",
    description:
      "Melt, placement, blend, and refinement that can withstand close public scrutiny on the day.",
  },
  {
    number: "07",
    title: "Nails Installation",
    description:
      "Structure, shape, detailing, and control from base work through the final beauty finish.",
  },
  {
    number: "08",
    title: "Lash Extensions Installation",
    description:
      "Placement symmetry, lash direction, density balance, and a clean, elegant final result.",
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
        <section className="web-wash pt-14 md:pt-24">
          <div className="mx-[8%] max-w-[34rem]">
            <p className="flex gap-2 items-center font-semibold">
              <span className="h-4 w-4 rounded-full bg-[#ffb200]" />
              Part of Panache Expo
            </p>
            <InkText
              intro
              className="my-5 text-xl md:text-2xl leading-tight font-medium"
            >
              Panache 360 brings eight beauty disciplines to the stage. Choose
              your category and show the judges what you can do against the
              clock.
            </InkText>
            <div className="flex flex-wrap items-center gap-6">
              <Link className="web-pill" to={registration}>
                Register for Competition
              </Link>
              <a className="underline" href="#tracks">
                See categories
              </a>
            </div>
          </div>
          <h1
            data-rise=""
            className="mt-12 text-center font-bold text-[25.4vw] tracking-[-.065em] leading-[.85] text-[#c4dff4]"
          >
            Panache<span className="sr-only"> 360</span>
          </h1>
          <div
            data-sequence=""
            className="relative -mt-[4.5vw] grid grid-cols-2 gap-[2vw] px-[2.5vw]"
          >
            <img
              src={makeup}
              alt="Makeup artistry"
              className="w-full aspect-[1.23] object-cover"
            />
            <img
              src={lashes}
              alt="Eyelash styling"
              className="w-full aspect-[1.23] object-cover"
            />
          </div>
        </section>
        <section className="py-20 md:py-32 text-center">
          <h2 className="web-heading px-5">
            About the <span className="font-display">Competition</span>
          </h2>
          <InkText className="mx-auto my-8 px-5 max-w-3xl text-xl md:text-3xl leading-tight font-medium">
            From the first cut to the final reveal, judges look for precision,
            originality and how well you work under pressure.
          </InkText>
          <Link
            className="underline underline-offset-4"
            to="/panache-expo/panache-360/vote"
          >
            Vote for a contestant ↗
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
        <section className="web-wash px-[6%] py-16">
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
            Master your <span className="font-display">Craft</span>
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
                className="relative bg-[#f4f8fb] p-7"
                key={t.number}
              >
                <span>{t.number}.</span>
                <h3 className="mt-10 text-3xl tracking-tight">{t.title}</h3>
                <p data-detail="" className="mt-4 text-lg leading-tight">
                  {t.description}
                </p>
              </article>
            ))}
            <aside className="bg-[#e4f1fb] p-7">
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
              Register for Competition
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
