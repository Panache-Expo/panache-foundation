import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { InkText } from "@/components/InkText";
import { competitionRegistrationLinks as entries } from "@/lib/registration-links";

const options = [
  [
    "Panache 360",
    "Explore all eight beauty disciplines",
    "/panache-expo/panache-360",
  ],
  [
    "Runway Show",
    "Explore the designer showcase",
    "/panache-expo/panache-fashion-night",
  ],
  [
    "Mademoiselle Panache",
    "Meet the contestants",
    "/panache-expo/miss-panache",
  ],
  [
    "Exhibition stands",
    "Compare 2026 stand prices",
    entries.exhibitionStands.path,
  ],
];

export const RegisterPage = () => (
  <>
    <Header />
    <main className="programme-hero">
      <div>
        <h1 className="review-title" data-rise="">
          Find your <em>event.</em>
        </h1>
        <InkText intro className="programme-copy">
          Choose a Summit pass, look back at the 2026 Expo or ask about a
          workshop.
        </InkText>
        <section className="bg-primary/5 rounded-2xl p-6 sm:p-9">
          <h2 className="text-3xl tracking-tight">CIYES Summit 2027</h2>
          <p className="my-4 text-lg">
            Regular and VIP passes for the workshops and Summit.
          </p>
          <Link className="programme-cta" to="/cyes/tickets">
            Compare Summit passes <ArrowRight size={20} />
          </Link>
        </section>
      </div>
      <section>
        <h2 className="text-4xl tracking-tight mb-3">Panache Expo 2026</h2>
        <p className="mb-6 text-lg">
          Explore the July programme and ask about the next edition.
        </p>
        {options.map(([name, desc, path]) => (
          <Link className="programme-row" to={path} key={path}>
            <span>
              {name}
              <small>{desc}</small>
            </span>
            <ArrowRight />
          </Link>
        ))}
        <Link className="programme-row" to="/panache-expo/workshops">
          <span>
            Beauty workshops
            <small>Find a skill and ask about the next session</small>
          </span>
          <ArrowRight />
        </Link>
        <Link className="programme-link" to="/panache-expo/contact">
          Ask about the next edition
        </Link>
      </section>
    </main>
    <Footer />
  </>
);
