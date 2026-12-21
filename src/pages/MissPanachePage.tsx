import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { InkText } from "@/components/InkText";
import { competitionRegistrationLinks } from "@/lib/registration-links";
import miss from "@/assets/MissPanache.jpeg";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function MissPanachePage() {
  return (
    <>
      <Header />
      <main>
        <section className="programme-hero">
          <div>
            <h1
              data-rise=""
              className="review-title"
              style={{ fontSize: "clamp(2.1rem,5.25vw,4.75rem)" }}
            >
              Mademoiselle <em>Panache</em>
            </h1>
            <InkText intro className="programme-copy">
              The winner represents Panache at events and in the media.
              Contestants introduce themselves, walk the runway and answer
              questions on stage.
            </InkText>
            <div className="flex flex-wrap items-center gap-x-7">
              <Link
                className="programme-cta"
                to="/panache-expo/miss-panache/vote"
              >
                Meet the contestants <ArrowRight size={20} />
              </Link>
              <Link
                className="programme-link"
                to="/panache-expo/miss-panache/leaderboard"
              >
                View standings <ArrowRight size={20} />
              </Link>
            </div>
            <Link
              className="programme-row mt-8"
              to={competitionRegistrationLinks.missPanache.path}
            >
              <span>
                Thinking of entering?
                <small>
                  Applicants should be 18 to 28 and available for interviews,
                  rehearsals and the finale. See the application form.
                </small>
              </span>
              <ArrowRight />
            </Link>
          </div>
          <img
            className="programme-photo object-top"
            src={miss}
            alt="Mademoiselle Panache in her crown and sash"
            data-rise=""
          />
        </section>
        <section className="programme programme-split border-t">
          <h2 className="web-heading">
            From application <em>to finale</em>
          </h2>
          <ol>
            {[
              [
                "Application",
                "Tell the team about your work and why you want to represent Panache.",
              ],
              [
                "Preparation",
                "Selected contestants attend orientation, prepare for interviews and take part in community activities.",
              ],
              [
                "Finale",
                "After the introduction, runway and Q&A rounds, the winner receives the crown and sash and becomes an ambassador for the year.",
              ],
            ].map(([name, text]) => (
              <li className="programme-row" key={name}>
                <span>
                  {name}
                  <small>{text}</small>
                </span>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <Footer />
    </>
  );
}
