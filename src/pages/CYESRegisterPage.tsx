import { useState } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ProgrammeHero } from "@/components/registration/ProgrammeHero";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import cyesEvent from "@/assets/CYES.jpeg";
import visitor from "@/assets/ciyes/visitor.webp";
import speaker from "@/assets/speaker1.jpeg";
import artist from "@/assets/ciyes/artist.webp";
import { CYES_WHATSAPP_CHANNEL_URL } from "@/lib/registration-links";
import { detectCiyesLang } from "@/lib/ciyes-home-content";
export function CYESRegisterPage() {
  const [lang, set] = useState(detectCiyesLang);
  const t = (en: string, fr: string) => (lang === "fr" ? fr : en);
  return (
    <>
      <Header onChange={set} />
      <main>
        <ProgrammeHero
          images={[artist, speaker, cyesEvent, visitor]}
          title={
            <>
              {t("Summit", "Inscriptions")}{" "}
              <em>{t("registration", "au sommet")}</em>
            </>
          }
          description={t(
            "Join us in Douala in April 2027. Both delegate passes include the entrepreneurship workshop and the Summit. Choose VIP for priority seating and the Awards Gala Night.",
            "Rendez-vous à Douala en avril 2027. Les deux pass donnent accès à l’atelier d’entrepreneuriat et au sommet. Le pass VIP inclut les places prioritaires et la soirée de gala.",
          )}
        >
          <Link className="programme-cta" to="/cyes/tickets">
            {t("Compare 2027 passes", "Comparer les pass 2027")}{" "}
            <ArrowRight size={20} />
          </Link>
        </ProgrammeHero>
        <section className="programme programme-split border-t">
          <div>
            <h2 className="web-heading">
              {t("What would you", "Comment souhaitez-vous")}{" "}
              <em>{t("like to do?", "participer ?")}</em>
            </h2>
            <p className="programme-copy">
              {t(
                "Each programme has its own application. If you only want to attend a workshop, choose a delegate pass above.",
                "Chaque programme a son propre formulaire. Pour assister à un atelier, choisissez un pass délégué ci-dessus.",
              )}
            </p>
          </div>
          <div data-sequence="">
            {[
              [
                "hackathon",
                t("Enter AgriHack", "Participer à AgriHack"),
                t(
                  "Build an agricultural solution in a team of four or five.",
                  "Créez une solution agricole en équipe de quatre ou cinq.",
                ),
              ],
              [
                "pitch-competition",
                t("Pitch a business", "Présenter un projet"),
                t(
                  "Apply alone or as a team with an idea or an existing business.",
                  "Présentez une idée ou une entreprise, seul ou en équipe.",
                ),
              ],
              [
                "workshop",
                t("Lead a workshop", "Animer un atelier"),
                t(
                  "Propose a demonstration and a practical activity.",
                  "Proposez une démonstration et un exercice pratique.",
                ),
              ],
              [
                "ambassadors",
                t("Volunteer as an ambassador", "Devenir ambassadeur bénévole"),
                t(
                  "Help people on campus or in your region register.",
                  "Aidez les jeunes de votre campus ou région à s’inscrire.",
                ),
              ],
              [
                "nominations",
                t("Submit an award nomination", "Proposer une candidature"),
                t(
                  "Put yourself or someone else forward for a 2027 award.",
                  "Présentez votre candidature ou celle d’une autre personne.",
                ),
              ],
            ].map(([path, name, desc]) => (
              <Link key={path} className="programme-row" to={"/cyes/" + path}>
                <span>
                  {name}
                  <small>{desc}</small>
                </span>
                <ArrowRight />
              </Link>
            ))}
          </div>
        </section>
        <section className="programme border-t">
          <h2 className="web-heading">
            {t("Summit", "Actualités")} <em>{t("updates", "du sommet")}</em>
          </h2>
          <p className="programme-copy">
            {t(
              "Follow the free WhatsApp channel for announcements. To reserve a seat, you’ll still need a ticket.",
              "Suivez la chaîne WhatsApp gratuite pour recevoir les annonces. Pour réserver une place, il vous faudra un billet.",
            )}
          </p>
          <div className="flex flex-wrap gap-x-6">
            <a className="programme-link" href={CYES_WHATSAPP_CHANNEL_URL}>
              {t("Follow on WhatsApp", "Suivre sur WhatsApp")}{" "}
              <ArrowUpRight size={19} />
            </a>
            <Link className="programme-link" to="/cyes/contact">
              {t("Contact the Summit team", "Contacter l’équipe")}
            </Link>
          </div>
        </section>
      </main>
      <Footer variant="cyes" />
    </>
  );
}
export default CYESRegisterPage;
