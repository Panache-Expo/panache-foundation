import { useState } from "react";
import { detectCiyesLang } from "@/lib/ciyes-home-content";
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
  const [lang, set] = useState(detectCiyesLang);
  const fr = lang === "fr";
  return (
    <>
      <Header onChange={set} />
      <main>
        <ProgrammeHero
          images={[businessCompBg, speaker2, speaker5, cyesEvent]}
          title={
            <>
              {fr ? "Concours de pitch" : "Business pitch competition"}{" "}
              <em>2027</em>
            </>
          }
          description={
            fr
              ? "Le concours revient au CIYES 2027. Les inscriptions ouvriront après la publication du règlement."
              : "The business pitch competition returns to CIYES in 2027. Applications will open once the rules are published."
          }
        >
          <Link to="/cyes/contact" className="programme-cta">
            {fr ? "Contacter l’équipe" : "Contact the Summit team"}{" "}
            <ArrowRight size={20} />
          </Link>
        </ProgrammeHero>
      </main>
      <Footer variant="cyes" />
    </>
  );
}
export default CYESPitchCompetitionPage;
