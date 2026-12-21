import panacheAwardNight01 from "@/assets/panache-award-night/panache-award-night-2025-01.jpg";
import panacheAwardNight02 from "@/assets/panache-award-night/panache-award-night-2025-02.jpg";
import panacheAwardNight03 from "@/assets/panache-award-night/panache-award-night-2025-03.jpg";
import panacheAwardNight04 from "@/assets/panache-award-night/panache-award-night-2025-04.jpg";
import panacheAwardNight05 from "@/assets/panache-award-night/panache-award-night-2025-05.jpg";
import { Link } from "react-router-dom";

const awardHighlights = [
  {
    title: "Award night",
    description: "Guests arrive for Panache Award Night 2025.",
    image: panacheAwardNight01,
  },
  {
    title: "Winning moment",
    description: "A winner poses with her trophy.",
    image: panacheAwardNight02,
  },
  {
    title: "The red carpet",
    description: "Guests pose together before the ceremony.",
    image: panacheAwardNight03,
  },
  {
    title: "Celebration",
    description: "A group portrait from the awards evening.",
    image: panacheAwardNight04,
  },
  {
    title: "Trophies in hand",
    description: "Winners celebrate together at Panache D’or.",
    image: panacheAwardNight05,
  },
];

export const AwardsDropdown = () => (
  <section className="relative bg-canvas py-20 md:py-28">
    <div className="mx-auto max-w-5xl px-6 text-center">
      <h2 className="web-heading">
        Panache D’or <span className="font-display">Awards</span>
      </h2>
      <p className="mt-6 mx-auto max-w-3xl text-xl md:text-3xl leading-tight">
        Celebrating the people behind Cameroon’s beauty, fashion and skincare
        industries.
      </p>
    </div>
    <div className="award-strip mt-14">
      {awardHighlights.map(({ image, title, description }) => (
        <Link
          data-reveal=""
          key={title}
          to="/panache-expo/panache-dor"
          className="group"
        >
          <div className="overflow-hidden">
            <img
              src={image}
              alt=""
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <h3 className="mt-6 text-xl group-hover:underline">{title}</h3>
          <p data-detail="" className="mt-2 text-sm leading-snug text-ink/75">
            {description}
          </p>
        </Link>
      ))}
    </div>
    <div className="mx-auto mt-12 flex max-w-6xl flex-wrap justify-end items-center gap-6 px-6">
      <Link
        to="/panache-expo/panache-dor"
        className="underline underline-offset-4"
      >
        View winners
      </Link>
      <Link to="/panache-expo/nominations" className="web-pill">
        View nominations status
      </Link>
    </div>
  </section>
);
