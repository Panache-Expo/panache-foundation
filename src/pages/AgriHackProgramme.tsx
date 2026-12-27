import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { areas } from "./agrihack-content";
export function Programme({ fr, start }: { fr: boolean; start: () => void }) {
  const t = (a: string, b: string) => (fr ? b : a);
  return (
    <div className="mx-auto w-[90%] max-w-[1200px] pb-20 text-lg leading-relaxed">
      <section id="tracks" className="scroll-mt-32 border-t py-12 md:py-20">
        <h2 className="web-heading">
          {t("Five thematic", "Cinq axes")} <em>{t("areas", "thématiques")}</em>
        </h2>
        <p className="programme-copy">
          {t(
            "Choose one area for your team. You can use artificial intelligence in any of the five.",
            "Choisissez un axe pour votre équipe. L’intelligence artificielle peut servir dans chacun des cinq domaines.",
          )}
        </p>
        <ol>
          {areas.map(([en, f, a, b], i) => (
            <li
              key={en}
              className="grid gap-4 border-t border-black/20 py-7 md:grid-cols-2 md:gap-14 md:py-10"
            >
              <h3 className="flex gap-5 text-2xl font-medium leading-tight tracking-tight md:text-3xl">
                <span className="shrink-0 font-display italic text-primary">
                  0{i + 1}
                </span>
                {t(en, f)}
              </h3>
              <p className="text-ink/80">{t(a, b)}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="grid gap-6 rounded-2xl bg-[#104b34] p-7 text-white md:grid-cols-2 md:gap-14 md:p-14">
        <h2 className="text-4xl font-medium tracking-tight md:text-5xl">
          {t("Who can take part?", "Qui peut participer ?")}
        </h2>
        <div className="space-y-5">
          <p>
            {t(
              "Young farmers, students, researchers, designers, engineers, developers and entrepreneurs can enter as a team of four or five. Combine field experience with business, technical or design skills. You don’t need a programmer.",
              "Jeunes agriculteurs, étudiants, chercheurs, designers, ingénieurs, développeurs et entrepreneurs peuvent former une équipe de quatre ou cinq. Associez expérience de terrain et compétences commerciales, techniques ou créatives. Aucun développeur n’est requis.",
            )}
          </p>
          <p>
            {t(
              "To register, have each member’s full name, the team lead’s email and phone number, and a short description of the problem ready.",
              "Préparez les noms complets des membres, l’e-mail et le téléphone du responsable et une courte description du problème.",
            )}
          </p>
        </div>
      </section>
      <section className="grid gap-8 py-16 md:grid-cols-2 md:gap-14">
        <h2 className="web-heading">
          {t("From the field", "Du terrain")}{" "}
          <em>{t("to the jury", "au jury")}</em>
        </h2>
        <div className="space-y-7">
          {[
            [
              t("Investigate the problem", "Étudiez le problème"),
              t(
                "Identify who faces it, how they cope today and where existing solutions fall short.",
                "Identifiez les personnes concernées, leurs pratiques actuelles et les limites des solutions existantes.",
              ),
            ],
            [
              t("Build and test", "Concevez et testez"),
              t(
                "Develop a prototype, process, service or business model. Use feedback from agriculture, technology and business mentors to refine it.",
                "Développez un prototype, un procédé, un service ou un modèle économique. Affinez-le avec des spécialistes de l’agriculture, des technologies et des affaires.",
              ),
            ],
            [
              t("Present your solution", "Présentez votre solution"),
              t(
                "Show how it works, who would use it, what it costs and how you would put it into practice. Judges will consider originality, feasibility, impact, business viability, your demonstration and how well you present as a team.",
                "Montrez le fonctionnement, les utilisateurs visés, les coûts et la mise en œuvre. Le jury examinera l’originalité, la faisabilité, l’impact, la viabilité économique, la démonstration et la présentation en équipe.",
              ),
            ],
            [
              t("Proposed prizes", "Prix proposés"),
              t(
                "The proposed awards are 500,000 FCFA for first place, 300,000 for second and 200,000 for third. The amounts await confirmation. All teams receive participation certificates. Selected teams may receive further mentoring or support for field trials.",
                "Les montants envisagés restent à confirmer. Le premier prix serait de 500 000 FCFA, le deuxième de 300 000 et le troisième de 200 000. Chaque équipe recevra une attestation de participation. Certaines pourront bénéficier d’un accompagnement ou d’essais sur le terrain.",
              ),
            ],
          ].map(([title, copy]) => (
            <div key={title}>
              <h3 className="mb-2 text-2xl font-semibold tracking-tight">
                {title}
              </h3>
              <p className="text-ink/80">{copy}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="flex flex-wrap items-center gap-6 border-t pt-8">
        <button className="programme-cta" onClick={start}>
          {t("Register your team", "Inscrire votre équipe")}{" "}
          <ArrowRight size={20} />
        </button>
        <Link className="underline underline-offset-4" to="/cyes/contact">
          {t("Contact the organisers", "Contacter les organisateurs")}
        </Link>
      </div>
    </div>
  );
}
