import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProgrammeHero } from "@/components/registration/ProgrammeHero";
import { detectCiyesLang } from "@/lib/ciyes-home-content";
import { ciyesEmail, standNumber } from "../../shared/support.js";
import stands from "@/assets/ciyes/stands.webp";
import pavilion from "@/assets/ciyes/pavilion.webp";
import exhibitor from "@/assets/ciyes/exhibitor.webp";
import showcase from "@/assets/ciyes/showcase.webp";

export default function CiyesStands() {
  const [lang, set] = useState(detectCiyesLang);
  const t = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const message = encodeURIComponent(
    t(
      "Hello, I’d like to reserve an exhibition stand at CIYES 2027 in Douala. My brand is ",
      "Bonjour, je souhaite réserver un stand au CIYES 2027 à Douala. Ma marque est ",
    ),
  );
  return (
    <>
      <Header onChange={set} />
      <main>
        <ProgrammeHero
          images={[exhibitor, stands, showcase, pavilion]}
          title={
            <>
              {t("Exhibition", "Stands")} <em>{t("stands", "d’exposition")}</em>
            </>
          }
          description={t(
            "Show your products, demonstrate your craft and meet potential customers at CIYES 2027 in Douala, Cameroon.",
            "Présentez vos produits, faites découvrir votre savoir-faire et rencontrez de futurs clients au CIYES 2027 à Douala, au Cameroun.",
          )}
        >
          <div className="flex flex-wrap items-center gap-x-5">
            <a
              className="programme-cta"
              href={
                "https://wa.me/" + standNumber.slice(1) + "?text=" + message
              }
            >
              {t("Reserve your stand", "Réserver mon stand")}{" "}
              <ArrowUpRight size={19} />
            </a>
            <a href="#fees" className="programme-link">
              {t("Stand fees", "Tarifs")}
            </a>
          </div>
        </ProgrammeHero>
        <section id="fees" className="programme programme-split border-t">
          <div>
            <h2 className="web-heading">
              {t("Stand fees", "Tarifs des stands")}
            </h2>
            <p className="programme-copy">
              {t(
                "Early bird pricing ends on 1 March 2027.",
                "Le tarif préférentiel prend fin le 1ᵉʳ mars 2027.",
              )}
            </p>
          </div>
          <dl>
            {[
              t("Early bird", "Tarif préférentiel"),
              t("Late bird", "Tarif tardif"),
            ].map((label, i) => (
              <div
                key={label}
                className="flex flex-wrap items-baseline justify-between gap-2 border-b py-5"
              >
                <dt>{label}</dt>
                <dd className="text-3xl font-semibold text-cyes-green">
                  {(i ? 75000 : 50000).toLocaleString(lang)} FCFA
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="programme programme-split border-t">
          <h2 className="web-heading">
            {t("Book your space", "Réservez votre espace")}
          </h2>
          <div>
            <p className="text-lg">
              {t(
                "Tell the exhibition team your brand name and what you plan to show. They’ll confirm availability and explain how to pay.",
                "Précisez le nom de votre marque et ce que vous souhaitez exposer. L’équipe vous confirmera les disponibilités et les modalités de paiement.",
              )}
            </p>
            <div className="mt-5 flex flex-wrap gap-x-6">
              <a className="programme-link" href={"tel:" + standNumber}>
                +237 670 918 214
              </a>
              <a
                className="programme-link"
                href={
                  "mailto:" +
                  ciyesEmail +
                  "?subject=CIYES%202027%20%2F%20Stand&body=" +
                  message
                }
              >
                {ciyesEmail}
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer variant="cyes" />
    </>
  );
}
