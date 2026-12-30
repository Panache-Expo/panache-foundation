import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { InkText } from "@/components/InkText";
import type { forms } from "../../shared/programmes";
import discussion from "@/assets/ciyes/conversation.webp";
import demonstration from "@/assets/ciyes/demo.webp";
import produce from "@/assets/ciyes/produce.webp";
import campus from "@/assets/CYESBackground.jpeg";
import team from "@/assets/ciyes/team.webp";

type Translate = (en: string, fr: string) => string;
export function ProgrammeGuide({
  kind,
  t,
}: {
  kind: keyof typeof forms;
  t: Translate;
}) {
  const [regional, choose] = useState(false);
  if (kind === "workshop")
    return (
      <>
        <section id="guide" className="programme border-t">
          <h2 className="web-heading">
            {t("Inside the", "Au cœur de")}{" "}
            <em>{t("workshop", "l’atelier")}</em>
          </h2>
          <InkText className="programme-copy">
            {t(
              "At the CIYES Entrepreneurial Discovery and Skills Experience, young people choose a skill, try it with a practitioner and find out how to earn a living from it.",
              "Lors de l’atelier de découverte des métiers et de l’entrepreneuriat du CIYES, les jeunes choisissent un savoir-faire, l’essaient avec un professionnel et découvrent comment en vivre.",
            )}
          </InkText>
          <ol data-sequence="" className="grid gap-8 md:grid-cols-3 md:gap-5">
            {[
              [
                produce,
                t("Show your work", "Montrez votre travail"),
                t(
                  "Bring a finished piece, your tools or a product sample. Walk visitors through one step they can see up close.",
                  "Apportez une réalisation, vos outils ou un échantillon. Montrez aux visiteurs une étape de votre travail de près.",
                ),
              ],
              [
                demonstration,
                t("Hand over the tools", "Passez à la pratique"),
                t(
                  "Visitors pick a small group. Give each person a task, watch their first attempt and offer one thing to try differently.",
                  "Chaque visiteur rejoint le groupe de son choix. Confiez une tâche à chacun, observez son premier essai et proposez une piste d’amélioration.",
                ),
              ],
              [
                discussion,
                t("Keep in touch", "Gardez le contact"),
                t(
                  "Explain what it costs to get started. Share a way to reach you for training, mentoring or an apprenticeship.",
                  "Expliquez les coûts de départ. Laissez vos coordonnées pour une formation, un accompagnement ou un apprentissage.",
                ),
              ],
            ].map(([image, title, copy], i) => (
              <li key={image}>
                <div
                  data-scene=""
                  className="aspect-[1.32] overflow-hidden rounded-2xl"
                >
                  <img
                    alt=""
                    loading="lazy"
                    src={image}
                    className="h-full w-full object-cover"
                  />
                </div>
                <h3 className="mt-5 mb-2 text-2xl font-medium tracking-tight">
                  <em className="mr-3">0{i + 1}</em>
                  {title}
                </h3>
                <p className="text-ink/80 leading-relaxed">{copy}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="programme programme-split border-t">
          <h2 className="web-heading">
            {t("What could", "Que pouvez-vous")}{" "}
            <em>{t("you teach?", "transmettre ?")}</em>
          </h2>
          <div className="text-lg space-y-4">
            <p>
              {t(
                "A tailor could show how to cut a pattern. A food processor could demonstrate how to preserve a harvest. A marketer could help a group plan the first advert for a new shop.",
                "Un couturier peut montrer comment découper un patron. Un transformateur peut expliquer comment conserver une récolte. Un spécialiste du marketing peut guider le groupe dans la création d’une première publicité.",
              )}
            </p>
            <p>
              {t(
                "We welcome artisans, farmers, creatives, professionals and business owners. Tell us what participants will do and which tools, materials or space you need.",
                "Artisans, agriculteurs, créatifs, professionnels et chefs d’entreprise peuvent postuler. Précisez ce que le groupe fera et vos besoins en outils, matériel ou espace.",
              )}
            </p>
            <Link className="programme-link" to="/cyes/tickets">
              {t("Come as a delegate", "Participer comme délégué")}{" "}
              <ArrowUpRight size={18} />
            </Link>
          </div>
        </section>
      </>
    );
  if (kind === "pitch")
    return (
      <>
        <section id="guide" className="programme border-t">
          <h2 className="web-heading">
            {t("From application", "Du dossier")}{" "}
            <em>{t("to the stage", "à la scène")}</em>
          </h2>
          <ol className="mt-8" data-sequence="">
            {[
              [
                t("Enter alone or as a team", "Participez seul ou en équipe"),
                t(
                  "Students, founders and business owners can enter with an idea, a prototype or a working business. Identify a customer, the problem they face and what they use today.",
                  "Étudiants, fondateurs et chefs d’entreprise peuvent présenter une idée, un prototype ou une activité existante. Décrivez votre client, son problème et sa solution actuelle.",
                ),
              ],
              [
                t("Submit your proposal", "Déposez votre dossier"),
                t(
                  "Explain how you earn money, what you’ve tested and how you would use funding. Add a link to your work if you have one. Pay the registration fee to enter the review.",
                  "Expliquez vos revenus, vos essais et l’usage prévu d’un financement. Ajoutez un lien vers votre travail si vous en avez un. Réglez les frais pour soumettre votre dossier au comité.",
                ),
              ],
              [
                t("Pitch in Douala", "Présentez à Douala"),
                t(
                  "The committee checks eligibility and compares proposals. Only shortlisted applicants pitch in person. Finalists receive the schedule and presentation instructions before meeting the judges.",
                  "Le comité vérifie les conditions de participation et compare les dossiers. Seuls les finalistes présentent leur projet sur place. Ils reçoivent le calendrier et les consignes avant de rencontrer le jury.",
                ),
              ],
            ].map(([heading, body], i) => (
              <li
                className="grid gap-3 border-t py-6 md:grid-cols-2 md:gap-12"
                key={i}
              >
                <h3 className="text-2xl font-medium tracking-tight">
                  <em className="mr-4">0{i + 1}</em>
                  {heading}
                </h3>
                <p className="text-lg text-ink/80">{body}</p>
              </li>
            ))}
          </ol>
        </section>
        <section id="criteria" className="programme">
          <div className="grid gap-8 rounded-2xl bg-[#104b34] p-6 text-white md:grid-cols-[.85fr_1.15fr] md:p-12">
            <div>
              <h2
                data-rise=""
                className="text-4xl font-medium tracking-tight md:text-5xl"
              >
                {t(
                  "How the jury scores a pitch",
                  "Comment le jury évalue un pitch",
                )}
              </h2>
              <p className="mt-5 max-w-sm text-white/85">
                {t(
                  "Proposed scoring for the final. Show how you’ll cover costs, reach customers and keep the business running.",
                  "Barème proposé pour la finale. Montrez comment vous couvrirez vos coûts, trouverez vos clients et assurerez la continuité de votre activité.",
                )}
              </p>
            </div>
            <dl data-sequence="" className="space-y-4">
              {(
                [
                  [t("Business viability", "Viabilité du projet"), 20],
                  [
                    t("Innovation and creativity", "Innovation et créativité"),
                    15,
                  ],
                  [t("Market and customers", "Marché et clientèle"), 15],
                  [
                    t(
                      "Finances and revenue model",
                      "Finances et modèle de revenus",
                    ),
                    15,
                  ],
                  [
                    t(
                      "Social and economic impact",
                      "Impact social et économique",
                    ),
                    15,
                  ],
                  [t("Long-term growth", "Croissance durable"), 10],
                  [
                    t(
                      "Pitch and communication",
                      "Présentation et communication",
                    ),
                    10,
                  ],
                ] as const
              ).map(([label, weight]) => (
                <div
                  key={label}
                  className="grid grid-cols-[1fr_auto] items-end gap-x-4 gap-y-1.5"
                >
                  <dt>{label}</dt>
                  <dd className="tabular-nums">{weight}%</dd>
                  <div
                    aria-hidden
                    className="col-span-2 h-1 rounded bg-white/15"
                  >
                    <div
                      className="h-full rounded bg-[#d5efbc]"
                      style={{ width: weight * 5 + "%" }}
                    />
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </>
    );
  return (
    <>
      <section id="guide" className="programme programme-split border-t">
        <div>
          <h2 className="web-heading">
            {t("Who will you", "Qui allez-vous")}{" "}
            <em>{t("represent?", "représenter ?")}</em>
          </h2>
          <div
            className="my-6 inline-flex rounded-full border p-1"
            role="group"
            aria-label={t("Compare roles", "Comparer les rôles")}
          >
            {["Campus", t("Region", "Région")].map((label, i) => (
              <button
                key={i}
                type="button"
                className="rounded-full px-5 py-3 font-medium transition-colors aria-pressed:bg-primary aria-pressed:text-white"
                aria-pressed={regional === !!i}
                onClick={() => choose(!!i)}
              >
                {label}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="min-h-32">
            <h3 className="text-2xl font-medium">
              {regional
                ? t("Regional ambassador", "Ambassadeur régional")
                : t("Campus ambassador", "Ambassadeur de campus")}
            </h3>
            <p className="mt-3 text-lg text-ink/80">
              {regional
                ? t(
                    "Represent one of Cameroon’s ten regions. Work with youth networks, NGOs and entrepreneur hubs to reach local founders and answer their questions about the Summit.",
                    "Représentez l’une des dix régions du Cameroun. Avec les réseaux de jeunes, les ONG et les structures d’accompagnement, informez les entrepreneurs locaux et répondez à leurs questions sur le sommet.",
                  )
                : t(
                    "Represent your university or higher institute. Use student associations, department groups and campus events to explain the programme and help students register.",
                    "Représentez votre université ou votre institut. Présentez le programme aux associations étudiantes, dans les groupes de filière et lors des événements du campus. Aidez les étudiants à s’inscrire.",
                  )}
            </p>
          </div>
        </div>
        <div
          className="relative aspect-[4/3] overflow-hidden rounded-2xl"
          data-rise=""
        >
          {[campus, team].map((src, i) => (
            <img
              key={src}
              src={src}
              alt=""
              loading="lazy"
              className={
                "absolute inset-0 size-full object-cover motion-safe:transition-opacity motion-safe:duration-500 " +
                (regional === !!i ? "opacity-100" : "opacity-0")
              }
            />
          ))}
        </div>
      </section>
      <section className="programme programme-split border-t">
        <h2 className="web-heading">
          {t("Before you", "Avant de")} <em>{t("apply", "postuler")}</em>
        </h2>
        <div data-sequence="" className="space-y-5 text-lg">
          <p>
            {t(
              "You can volunteer for either role or put yourself forward for both. Name the groups you can reach and estimate how many delegates you could help register.",
              "Vous pouvez proposer vos services pour un rôle ou pour les deux. Indiquez les groupes que vous pouvez mobiliser et estimez le nombre de délégués que vous pouvez aider à s’inscrire.",
            )}
          </p>
          <p>
            {t(
              "Plan for travel, accommodation and personal expenses in Douala. Tell us which costs you can cover. Financial support is not guaranteed.",
              "Prévoyez le transport, l’hébergement et vos dépenses personnelles à Douala. Précisez les frais que vous pouvez couvrir. Une aide financière n’est pas garantie.",
            )}
          </p>
          <p className="border-l-2 border-primary pl-4 font-medium">
            {t(
              "The coordination team will review your application and contact you on WhatsApp within 48 hours.",
              "L’équipe de coordination examinera votre dossier et vous contactera sur WhatsApp sous 48 heures.",
            )}
          </p>
        </div>
      </section>
    </>
  );
}
