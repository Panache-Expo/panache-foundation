import { PrizePool } from "@/components/registration/PrizePool";
import { useState, useEffect } from "react";
import { detectCiyesLang } from "@/lib/ciyes-home-content";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ProgrammeGuide } from "./ProgrammeGuide";
import artist from "@/assets/ciyes/artist.webp";
import gallery from "@/assets/ciyes/gallery.webp";
import exchange from "@/assets/ciyes/exchange.webp";
import founder from "@/assets/ciyes/founder.webp";
import { ProgrammeHero } from "@/components/registration/ProgrammeHero";
import { Link, useSearchParams } from "react-router-dom";
import {
  forms,
  visible,
  valid,
  isTeamRole,
  recruitmentClosed,
  multiChoice,
} from "../../shared/programmes.js";
const galleries = {
  workshop: [artist, "/ciyes/team/34.webp", "/ciyes/team/33.webp", gallery],
  ambassadors: [
    "/ciyes/team/8.webp",
    "/ciyes/team/30.webp",
    "/ciyes/team/26.webp",
    "/ciyes/team/25.webp",
  ],
  volunteers: [
    "/ciyes/team/11.webp",
    "/ciyes/team/23.webp",
    "/ciyes/team/21.webp",
    "/ciyes/team/24.webp",
  ],
  pitch: [exchange, "/ciyes/team/15.webp", "/ciyes/team/31.webp", founder],
};

const api = "/api/ciyes-programmes";
export function TeamApplications() {
  const [params] = useSearchParams();
  const [lang, set] = useState(detectCiyesLang);
  const t = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const role = params.get("role");
  useEffect(() => {
    set(detectCiyesLang());
  }, [role]);
  const closed = recruitmentClosed();
  if (!closed && (role === "ambassadors" || role === "volunteers"))
    return <Programme key={role} kind={role} />;
  return (
    <>
      <Header onChange={set} />
      <main>
        <section className="programme">
          <h1 className="review-title text-balance">
            {t("Join the", "Rejoignez l’équipe")} <em>CIYES 2027</em>{" "}
            {t("team", "")}
          </h1>
          <p className="programme-copy">
            {t(
              "Douala, Cameroon · 13–17 April 2027",
              "Douala, Cameroun · Du 13 au 17 avril 2027",
            )}
          </p>
          <p className="font-semibold text-cyes-green">
            {closed
              ? t(
                  "Applications closed on 15 January 2027.",
                  "Les candidatures sont closes depuis le 15 janvier 2027.",
                )
              : t(
                  "Choose a role and apply by 15 January 2027.",
                  "Choisissez un rôle et postulez au plus tard le 15 janvier 2027.",
                )}
          </p>
          <div className="mt-6 grid gap-6 md:grid-cols-2 md:gap-10">
            {[
              [
                "ambassadors",
                t("Ambassador", "Ambassadeur"),
                t(
                  "Share CIYES on campus or in your region and help delegates register.",
                  "Présentez le CIYES sur votre campus ou dans votre région et aidez les délégués à s’inscrire.",
                ),
                t(
                  "Lead a local campaign and earn a certificate of recognition.",
                  "Développez votre réseau, mobilisez votre communauté et recevez un certificat de reconnaissance.",
                ),
              ],
              [
                "volunteers",
                t("Volunteer", "Bénévole"),
                t(
                  "Welcome delegates or help with media and logistics. You must be 21+ and available for training and all five days.",
                  "Aidez à l’accueil, à la communication ou à la logistique. Ayez au moins 21 ans et soyez disponible pour la formation et les cinq jours.",
                ),
                t(
                  "Get event experience and a certificate of participation.",
                  "Formez-vous à l’événementiel et recevez un certificat de participation.",
                ),
              ],
            ].map(([kind, title, details, benefits]) => (
              <article
                key={kind}
                className="flex flex-col items-start border-t border-stone-300 pt-5"
              >
                <h2 className="web-heading">{title}</h2>
                <p className="my-3 max-w-lg text-base md:text-lg">{details}</p>
                <p className="mb-4 max-w-lg text-sm text-ink/75 md:text-base">{benefits}</p>
                {!closed && (
                  <Link
                    className="programme-cta mt-auto"
                    to={"?role=" + kind + "&lang=" + lang}
                  >
                    {kind === "ambassadors"
                      ? t("Apply as an ambassador", "Devenir ambassadeur")
                      : t("Apply as a volunteer", "Devenir bénévole")}{" "}
                    <span aria-hidden="true">→</span>
                  </Link>
                )}
              </article>
            ))}
          </div>
        </section>
      </main>
      <Footer variant="cyes" />
    </>
  );
}

export default function Programme({
  kind = "pitch",
}: {
  kind?: keyof typeof forms;
}) {
  const [lang, set] = useState(detectCiyesLang);
  const t = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const pitch = kind === "pitch";
  const sections = forms[kind];
  const [step, next] = useState(0),
    [a, update] = useState<Record<string, any>>({}),
    [invalid, flag] = useState(false),
    [busy, lock] = useState(false),
    [done, finish] = useState(false),
    [error, fail] = useState(false);
  const [id, newId] = useState(() => crypto.randomUUID());
  const [amount, price] = useState<number | null>(null);
  const ref = pitch && new URLSearchParams(location.search).get("registration");
  const post = async (body: object) => {
    const response = await fetch(api, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) throw Error();
    return response.json();
  };
  useEffect(() => {
    if (ref) {
      post({ action: "verify", id: ref })
        .then((r) => (r.paid ? finish(true) : fail(true)))
        .catch(() => fail(true));
    } else if (pitch)
      fetch(api)
        .then((r) => r.json())
        .then((r) => price(r.amount))
        .catch(() => fail(true));
  }, [ref, pitch]);
  const [title, desc, info] = {
    pitch: [
      t("Business pitch competition", "Concours de pitch"),
      t(
        "Pitch your idea or growing business in Douala. Apply on your own or as a team.",
        "Présentez votre idée ou votre entreprise à Douala. Participez seul ou en équipe.",
      ),
      t(
        "Early entry costs 20,000 FCFA. Late entry costs 35,000 FCFA. Payment covers the application review and does not guarantee a place in the final.",
        "Inscription anticipée à 20 000 FCFA, puis 35 000 FCFA. Ces frais couvrent l’examen du dossier et ne garantissent pas de place en finale.",
      ),
    ],
    workshop: [
      t("Lead a workshop", "Animez un atelier"),
      t(
        "Show young entrepreneurs how you work. Apply to demonstrate a skill and guide a small group through their first attempt.",
        "Montrez votre métier aux jeunes entrepreneurs. Proposez une démonstration et accompagnez un petit groupe dans ses premiers essais.",
      ),
      t(
        "Facilitators and exhibitors can propose a live demonstration, a practical activity and a way for participants to keep learning after the Summit.",
        "Les formateurs et exposants peuvent proposer une démonstration, un exercice pratique et un accompagnement après le sommet.",
      ),
    ],
    volunteers: [
      t("Volunteer with CIYES", "Devenez bénévole"),
      t(
        "Join the team in Douala from 13 to 17 April. Help with registration, logistics, technical support or media.",
        "Rejoignez l’équipe à Douala du 13 au 17 avril. Aidez aux inscriptions, à la logistique, à la technique ou à la communication.",
      ),
      t(
        "You must be at least 21 and available for the training and all five Summit days. Apply by 15 January 2027.",
        "Vous devez avoir au moins 21 ans et être disponible pour la formation et les cinq jours du sommet. Postulez au plus tard le 15 janvier 2027.",
      ),
    ],
    ambassadors: [
      t("Become an ambassador", "Devenez ambassadeur"),
      t(
        "Represent CIYES on campus or in your region. Help students and entrepreneurs join the Summit in Douala in April 2027.",
        "Représentez le CIYES sur votre campus ou dans votre région. Aidez les étudiants et entrepreneurs à participer au sommet à Douala en avril 2027.",
      ),
      t(
        "Apply by 15 January 2027. Tell us who you can reach and how you’ll help them register.",
        "Postulez au plus tard le 15 janvier 2027. Qui pouvez-vous mobiliser et comment allez-vous faciliter les inscriptions ?",
      ),
    ],
  }[kind];
  const current = sections[step],
    fields = current.fields.filter((f) => visible(f.key, a)),
    last = step === sections.length - 1;
  function move(n: number) {
    flag(false);
    next(n);
    document.getElementById("apply")?.scrollIntoView();
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (fields.some((f) => !valid(f, a[f.key]))) {
      flag(true);
      return;
    }
    if (!last) return move(step + 1);
    lock(true);
    fail(false);
    try {
      const result = await post({ id, kind, answers: a, lang, amount });
      if (pitch && !result.paid) {
        if (!result.link) throw Error();
        location.assign(result.link);
        return;
      }
      finish(true);
      update({});
      move(0);
    } catch {
      fail(true);
      if (pitch) newId(crypto.randomUUID());
    } finally {
      lock(false);
    }
  }
  return (
    <>
      <Header onChange={set} />
      <main className={pitch ? "prize-programme" : undefined}>
        {!ref && !done && (
          <>
            <ProgrammeHero
              images={galleries[kind]}
              title={
                <>
                  {title} <em>2027</em>
                </>
              }
              description={desc}
            >
              {pitch && (
                <>
                  <PrizePool fr={lang === "fr"} />
                  <p className="my-[17px] min-[900px]:my-[22px] min-[900px]:text-[17px]">
                    {amount == null
                      ? t(
                          "Entry fee shown on the form",
                          "Tarif indiqué sur le formulaire",
                        )
                      : amount
                        ? t("Entry fee · ", "Frais d’inscription · ") +
                          amount.toLocaleString(lang) +
                          " FCFA"
                        : t("Applications closed", "Inscriptions closes")}
                  </p>
                </>
              )}
              <div className="flex flex-wrap items-center gap-x-5">
                <a href="#apply" className="programme-cta">
                  {kind === "workshop"
                    ? t("Apply to facilitate", "Proposer un atelier")
                    : t("Apply now", "Postuler")}
                </a>
                {kind === "volunteers" ? (
                  <Link
                    className="programme-link"
                    to={"/cyes/ambassadors?lang=" + lang}
                  >
                    {t("Change role", "Changer de rôle")}
                  </Link>
                ) : (
                  <a
                    href={pitch ? "#criteria" : "#guide"}
                    className="programme-link"
                  >
                    {kind === "pitch"
                      ? t("Judging criteria", "Critères du jury")
                      : kind === "workshop"
                        ? t("How it works", "Déroulement")
                        : t("Compare roles", "Comparer les rôles")}
                  </a>
                )}
                {kind === "ambassadors" && (
                  <Link
                    className="programme-link"
                    to={"/cyes/ambassadors?lang=" + lang}
                  >
                    {t("Change role", "Changer de rôle")}
                  </Link>
                )}
              </div>
            </ProgrammeHero>
            {kind !== "volunteers" && <ProgrammeGuide kind={kind} t={t} />}
          </>
        )}
        <section
          id="apply"
          className="programme border-t scroll-mt-6 grid gap-10 md:grid-cols-[2fr_3fr]"
        >
          <aside>
            <h2 className="text-3xl font-semibold">{title}</h2>
            <p className="mt-4 leading-relaxed">{info}</p>
            {kind === "workshop" && (
              <Link className="inline-block mt-5 underline" to="/cyes/tickets">
                {t(
                  "Attending instead? Get a delegate pass",
                  "Pour participer, prenez votre pass",
                )}
              </Link>
            )}
            {pitch && !ref && !done && amount != null && (
              <strong className="block mt-5 text-emerald-800">
                {amount
                  ? t("Current fee · ", "Tarif actuel · ") +
                    amount.toLocaleString(lang) +
                    " FCFA"
                  : t("Applications closed", "Inscriptions closes")}
              </strong>
            )}
          </aside>
          <div aria-live="polite">
            {done ? (
              <>
                <h2 className="text-2xl font-semibold">
                  {pitch
                    ? t("Payment confirmed", "Paiement confirmé")
                    : t("Application received", "Candidature reçue")}
                </h2>
                <p>
                  {kind === "volunteers"
                    ? t(
                        "We’ll contact shortlisted volunteers on WhatsApp.",
                        "Nous contacterons les bénévoles présélectionnés sur WhatsApp.",
                      )
                    : kind === "ambassadors"
                      ? t(
                          "The team will contact you on WhatsApp within 48 hours.",
                          "L’équipe vous contactera sur WhatsApp sous 48 heures.",
                        )
                      : t(
                          "The team will review your application.",
                          "L’équipe examinera votre candidature.",
                        )}
                </p>
              </>
            ) : ref ? (
              <>
                <p>
                  {error
                    ? t(
                        "Payment not confirmed yet. Check again before making another payment.",
                        "Paiement non confirmé. Vérifiez avant tout nouveau paiement.",
                      )
                    : t("Checking payment…", "Vérification du paiement…")}
                </p>
                <button className="underline" onClick={() => location.reload()}>
                  {t("Check again", "Vérifier")}
                </button>
                <p>{ref}</p>
              </>
            ) : isTeamRole(kind) && recruitmentClosed() ? (
              <p>
                {t(
                  "Applications closed on 15 January 2027.",
                  "Les candidatures sont closes depuis le 15 janvier 2027.",
                )}
              </p>
            ) : (
              <form noValidate onSubmit={submit} className="grid gap-5">
                <h2 className="text-2xl font-semibold">
                  {step + 1} / {sections.length} · {current[lang]}
                </h2>
                {fields.map((f) => {
                  const k = f.key,
                    v = a[k],
                    change = (value: any) => update({ ...a, [k]: value }),
                    bad = invalid && !valid(f, v);
                  const cls =
                    "block mt-2 w-full rounded-xl border border-stone-400 bg-white p-3 text-base";
                  const label =
                    f[lang] +
                    (f.optional ? t(" (optional)", " (facultatif)") : "");
                  return (
                    <div key={k}>
                      {multiChoice(k) ? (
                        <fieldset>
                          <legend>{label}</legend>
                          {f.type.map(([en, fr]) => (
                            <label className="block py-1" key={en}>
                              <input
                                type="checkbox"
                                checked={v?.includes(en) || false}
                                onChange={(e) =>
                                  change(
                                    e.target.checked
                                      ? [...(v || []), en]
                                      : v.filter((x) => x !== en),
                                  )
                                }
                              />{" "}
                              {t(en, fr || en)}
                            </label>
                          ))}
                        </fieldset>
                      ) : f.type === "check" ? (
                        <label>
                          <input
                            type="checkbox"
                            checked={!!v}
                            onChange={(e) => change(e.target.checked)}
                          />{" "}
                          {label}
                        </label>
                      ) : (
                        <label>
                          {label}
                          {Array.isArray(f.type) ? (
                            <select
                              className={cls}
                              value={v || ""}
                              onChange={(e) => change(e.target.value)}
                            >
                              <option value="">{t("Choose", "Choisir")}</option>
                              {f.type.map(([en, fr]) => (
                                <option key={en} value={en}>
                                  {t(en, fr || en)}
                                </option>
                              ))}
                            </select>
                          ) : f.type === "textarea" ? (
                            <textarea
                              className={cls}
                              rows={4}
                              maxLength={2500}
                              value={v || ""}
                              onChange={(e) => change(e.target.value)}
                            />
                          ) : (
                            <input
                              type={f.type}
                              className={cls}
                              maxLength={500}
                              value={v || ""}
                              onChange={(e) => change(e.target.value)}
                            />
                          )}
                        </label>
                      )}
                      {bad && (
                        <p className="text-red-800">
                          {t(
                            "Please check this answer.",
                            "Vérifiez cette réponse.",
                          )}
                        </p>
                      )}
                    </div>
                  );
                })}
                <div className="flex gap-4 flex-wrap">
                  {step > 0 && (
                    <button
                      disabled={busy}
                      type="button"
                      onClick={() => move(step - 1)}
                    >
                      {t("Back", "Retour")}
                    </button>
                  )}
                  <button
                    className="programme-cta disabled:opacity-50"
                    disabled={busy || (pitch && !amount)}
                  >
                    {busy
                      ? "…"
                      : !last
                        ? t("Continue", "Continuer")
                        : pitch
                          ? t("Pay ", "Payer ") +
                            amount?.toLocaleString(lang) +
                            " FCFA"
                          : t("Submit application", "Envoyer ma candidature")}
                  </button>
                </div>
                {error && (
                  <p role="alert">
                    {t(
                      "We couldn’t confirm your request. Please try again or contact the team.",
                      "Échec de la confirmation. Réessayez ou contactez l’équipe.",
                    )}{" "}
                    <Link to="/cyes/contact" className="underline">
                      Contact
                    </Link>
                  </p>
                )}
              </form>
            )}
          </div>
        </section>
      </main>
      <Footer variant="cyes" />
    </>
  );
}
