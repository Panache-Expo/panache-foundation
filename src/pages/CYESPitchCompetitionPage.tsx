import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ProgrammeHero } from "@/components/registration/ProgrammeHero";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import businessCompBg from "@/assets/businesscomp.jpeg";
import cyesEvent from "@/assets/CYES.jpeg";
import speaker2 from "@/assets/speaker2.jpeg";
import speaker5 from "@/assets/speaker5.jpeg";

export function CYESPitchCompetitionPage() {
  return (
    <>
      <Header />
      <main>
        <ProgrammeHero
          images={[businessCompBg, speaker2, speaker5, cyesEvent]}
          title={
            <>
              Business pitch <em>competition</em>
            </>
          }
          description="Founders pitched in person in Buea during the July 2026 edition. The winner’s package included a website, a video advert and promotion across the organisers’ channels."
        >
          <dl className="mb-5">
            <div className="programme-row">
              <dt>Finalist places</dt>
              <dd>20</dd>
            </div>
            <div className="programme-row">
              <dt>Entry fee</dt>
              <dd>20,000 FCFA</dd>
            </div>
            <div className="programme-row">
              <dt>Cash prize</dt>
              <dd>300,000 FCFA</dd>
            </div>
          </dl>
          <Link to="/cyes/contact" className="programme-cta">
            Ask about the next round <ArrowRight size={20} />
          </Link>
        </ProgrammeHero>
      </main>
      <Footer variant="cyes" />
    </>
  );
}
export default CYESPitchCompetitionPage;
