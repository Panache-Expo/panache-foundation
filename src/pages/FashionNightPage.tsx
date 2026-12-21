import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { InkText } from "@/components/InkText";
import yulemLogo from "@/assets/sponsors/yulem-logo.png";
import fashionNight from "@/assets/mediliv/FashionNight.webp";
import { competitionRegistrationLinks } from "@/lib/registration-links";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function FashionNightPage() {
  return (
    <>
      <Header />
      <main>
        <section className="programme-hero">
          <div>
            <h1 data-rise="" className="review-title">
              Panache <em>Runway Show</em>
            </h1>
            <InkText intro className="programme-copy">
              Designers presented their collections at Chariot Hotel in Buea
              during Panache Expo, 9–11 July 2026.
            </InkText>
            <Link to="/panache-expo/contact" className="programme-link">
              Ask about the next show <ArrowRight />
            </Link>
            <p className="programme-row mt-6">
              <span>
                What the judges look for
                <small>
                  How each look fits the collection and how the designer
                  presents it on the runway.
                </small>
              </span>
            </p>
            <Link
              className="programme-row"
              to={competitionRegistrationLinks.fashionNight.path}
            >
              <span>
                Designer application
                <small>
                  Prepare a collection title, the number of looks and a link to
                  your lookbook. The team reviews entries before selection.
                </small>
              </span>
              <ArrowRight />
            </Link>
          </div>
          <img
            className="programme-photo"
            src={fashionNight}
            alt="Panache Runway Show audience"
            data-rise=""
          />
        </section>
        <section className="programme programme-split border-t">
          <div>
            <h2 className="web-heading">
              Runway partner <em>Yulem</em>
            </h2>
            <p className="programme-copy">
              Yulem supports the finalists and provides an industrial sewing
              machine for a top winner.
            </p>
          </div>
          <img
            src={yulemLogo}
            alt="Yulem"
            loading="lazy"
            className="max-h-36 mx-auto"
          />
        </section>
      </main>
      <Footer />
    </>
  );
}
