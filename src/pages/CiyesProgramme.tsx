import { PrizePool } from "@/components/registration/PrizePool";
import { useState, useEffect } from "react";
import { detectCiyesLang } from "@/lib/ciyes-home-content";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ProgrammeGuide } from "./ProgrammeGuide";
import visitor from "@/assets/ciyes/visitor.webp";
import artist from "@/assets/ciyes/artist.webp";
import exhibitor from "@/assets/ciyes/exhibitor.webp";
import produce from "@/assets/ciyes/produce.webp";
import conversation from "@/assets/ciyes/conversation.webp";
import { ProgrammeHero } from "@/components/registration/ProgrammeHero";
import { Link } from "react-router-dom";
import businessCompBg from "@/assets/businesscomp.jpeg";
import cyesEvent from "@/assets/CYES.jpeg";
import speaker2 from "@/assets/speaker2.jpeg";
import speaker5 from "@/assets/speaker5.jpeg";
import workshop from "@/assets/BraidingWorkshop.jpeg";
import { forms, visible, valid } from "../../shared/programmes.js";
const galleries = {
  workshop: [artist, workshop, "/ciyes/tailor.webp", exhibitor],
  ambassadors: [visitor, speaker2, conversation, cyesEvent],
  pitch: [businessCompBg, produce, speaker5, artist],
};

const api = "/api/ciyes-programmes";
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
    ambassadors: [
      t("Volunteer as an ambassador", "Devenez ambassadeur bénévole"),
      t(
        "Represent CIYES on campus or in your region. Help students and entrepreneurs join the Summit in Douala in April 2027.",
        "Représentez le CIYES sur votre campus ou dans votre région. Aidez les étudiants et entrepreneurs à participer au sommet à Douala en avril 2027.",
      ),
      t(
        "Tell us which communities you can reach, how you will share the programme and what support you need to attend.",
        "Indiquez les communautés que vous pouvez mobiliser, votre plan de communication et vos besoins pour participer.",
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
              </div>
            </ProgrammeHero>
            <ProgrammeGuide kind={kind} t={t} />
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
                  {kind === "ambassadors"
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
                      {k === "channels" ? (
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
