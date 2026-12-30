import { Programme } from "./AgriHackProgramme";
import { areaTitle, theme } from "./agrihack-content";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { detectCiyesLang } from "@/lib/ciyes-home-content";
import { tracks, fee } from "../../shared/agrihack";
import { ArrowRight, Check } from "lucide-react";
import { ProgrammeHero } from "@/components/registration/ProgrammeHero";
import produce from "@/assets/ciyes/produce.webp";
import speaker from "@/assets/speaker2.jpeg";
import display from "@/assets/ciyes/display.webp";
import "./nominations.css";
import summit from "@/assets/CYES.jpeg";

async function payment(body: object) {
  const r = await fetch("/api/agrihack", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw Error(String(r.status));
  return r.json();
}
export default function AgriHack() {
  const [lang, set] = useState(detectCiyesLang);
  const t = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const reg = new URLSearchParams(location.search).get("registration");
  const [status, change] = useState(reg ? "checking" : "");
  const [retry, check] = useState(0);
  const [link, resume] = useState("");
  const price = fee.toLocaleString(lang === "fr" ? "fr-FR" : "en-US") + " FCFA";
  useEffect(() => {
    if (!reg) return;
    let live = true;
    payment({ action: "verify", id: reg })
      .then((r) => {
        if (live) {
          change(r.status);
          resume(r.link || "");
        }
      })
      .catch(() => {
        if (live) change("unknown");
      });
    return () => {
      live = false;
    };
  }, [reg, retry]);
  const [step, go] = useState(0);
  const [review, save] = useState<string[][]>([]);
  const titles = [
    t("Team lead", "Responsable"),
    t("Team members", "Membres"),
    t("Challenge", "Défi"),
    t("Review and pay", "Vérification et paiement"),
  ];
  const instructions = [
    t(
      "Who should the organisers contact about your team?",
      "Qui les organisateurs peuvent-ils contacter pour votre équipe ?",
    ),
    t(
      "You’re the first member. Add three or four teammates by full name.",
      "Vous comptez déjà dans l’équipe. Ajoutez les noms complets de trois ou quatre personnes.",
    ),
    t(
      "Choose the track that best fits the problem you want to solve.",
      "Choisissez le thème qui correspond le mieux au problème à résoudre.",
    ),
    t(
      "Check your details before you pay for the whole team.",
      "Vérifiez les informations avant de payer pour toute l’équipe.",
    ),
  ];
  function move(next: number) {
    change("");
    go(next);
    requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      document
        .querySelector<HTMLElement>(".nom-flow h1")
        ?.focus({ preventScroll: true });
    });
  }
  const control =
    "mt-2 block w-full rounded-xl border border-black/30 bg-white px-4 py-3 font-normal focus:outline-primary";
  const field = (
    name: string,
    label: string,
    type = "text",
    max = 90,
    required = true,
  ) => (
    <label key={name} className="block">
      {label}
      <input
        className={control}
        type={type}
        name={name}
        maxLength={max}
        required={required && (name === "member" ? step === 2 : step === 1)}
        pattern={type === "tel" ? "[+]?[0-9 ]{8,23}" : undefined}
      />
    </label>
  );
  return (
    <>
      <Header onChange={set} />
      <main lang={lang} className={reg || step ? "nominations" : ""}>
        {reg ? (
          <section className="mx-auto max-w-xl space-y-5" aria-live="polite">
            <h2 className="text-3xl">
              {
                {
                  paid: t("Team registered", "Équipe inscrite"),
                  checking: t("Checking payment…", "Vérification du paiement…"),
                  failed: t("Payment unsuccessful", "Échec du paiement"),
                  pending: t("Payment pending", "Paiement en attente"),
                  unknown: t(
                    "Unable to verify payment",
                    "Vérification impossible",
                  ),
                }[status]
              }
            </h2>
            <p className="break-all">Réf. {reg}</p>
            {status === "paid" ? (
              <p>
                {t(
                  "Payment confirmed. Save this reference for your team.",
                  "Paiement confirmé. Gardez cette référence pour votre équipe.",
                )}{" "}
                {price}
              </p>
            ) : (
              status !== "checking" && (
                <>
                  <p>
                    {t(
                      "If you paid, check again before trying another payment.",
                      "Si vous avez payé, vérifiez le statut avant tout nouvel essai.",
                    )}
                  </p>
                  <button
                    className="programme-cta"
                    onClick={() => {
                      change("checking");
                      check(retry + 1);
                    }}
                  >
                    {t("Check again", "Vérifier à nouveau")}
                  </button>
                  {link && (
                    <a className="block underline" href={link}>
                      {t("Return to CamPay", "Retour à CamPay")}
                    </a>
                  )}
                  {status === "failed" && (
                    <a className="block underline" href="/cyes/hackathon">
                      {t("Restart registration", "Recommencer")}
                    </a>
                  )}
                </>
              )
            )}
            <Link className="block underline" to="/cyes/contact">
              {t("Contact the organisers", "Contacter les organisateurs")}
            </Link>
          </section>
        ) : (
          <>
            <div className="agrihack" hidden={step !== 0}>
              <ProgrammeHero
                images={[produce, speaker, display, summit]}
                title={
                  <>
                    <span className="block text-pretty text-[31px] leading-[1.06] tracking-tight min-[900px]:text-[clamp(32px,3.6vw,54px)]">
                      {theme.split(": ")[0]}:{" "}
                      <em className="mt-1.5 block">
                        {t(
                          theme.split(": ")[1],
                          "Innover aujourd’hui pour l’agriculture de demain",
                        )}
                      </em>
                    </span>
                  </>
                }
                description={t(
                  "Choose one of five challenges and build a solution for farmers. No coding experience required.",
                  "Relevez l’un des cinq défis pour faciliter le travail des agriculteurs. Pas besoin de savoir coder.",
                )}
              >
                <p className="relative isolate overflow-hidden rounded-[15px] bg-[#084b32] px-[5%] py-[5.5%] text-[#fffef2] [container-type:inline-size]">
                  <svg
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 h-full w-full"
                    viewBox="0 0 600 200"
                    preserveAspectRatio="none"
                    fill="none"
                    stroke="#a5daa3"
                    strokeWidth="1.3"
                  >
                    <g opacity=".32">
                      {Array.from({ length: 38 }, (_, i) => (
                        <path key={i} d={`M ${120 + 14 * i} 230 Q ${280 + 12 * i} ${154 - 3 * i} 650 ${95 - 6 * i}`} />
                      ))}
                    </g>
                    <g opacity=".22">
                      {Array.from({ length: 20 }, (_, i) => (
                        <path key={i} d={`M -10 ${78 + 7 * i} Q 190 ${174 + 2 * i} 350 ${165 + 6 * i} T 630 ${240 + 4 * i}`} />
                      ))}
                    </g>
                  </svg>
                  <span className="mb-3 block text-[18px] font-medium leading-[1.1] tracking-[-0.022em] min-[900px]:text-[4.9cqw]">
                    {t("Prize pool", "Dotation totale")}
                  </span>
                  <strong className="block whitespace-nowrap text-[13.4cqw] font-semibold leading-[0.98] tracking-[-0.045em]">
                    {t("1,000,000", "1 000 000")}{" "}
                    <span className="font-display text-[6cqw] font-medium italic leading-none tracking-[-0.035em]">
                      FCFA
                    </span>
                  </strong>
                </p>
                <p className="my-[17px] min-[900px]:my-[22px] min-[900px]:text-[17px]">
                  {t("Teams of 4 or 5", "Équipes de 4 ou 5")}{" · "}
                  <span className="whitespace-nowrap">
                    {price} {t("per team", "par équipe")}
                  </span>
                </p>
                <div className="flex flex-col flex-wrap items-start gap-x-[21px] gap-y-[15px] min-[900px]:flex-row min-[900px]:items-center">
                  <button className="programme-cta" onClick={() => move(1)}>
                    {t("Register your team", "Inscrire votre équipe")}{" "}
                    <ArrowRight size={20} />
                  </button>
                  <a className="text-primary underline underline-offset-4 max-[899px]:text-[15px]" href="#tracks">
                    {t(
                      "Explore the five thematic areas",
                      "Découvrir les cinq axes thématiques",
                    )}
                  </a>
                </div>
              </ProgrammeHero>
              <Programme fr={lang === "fr"} start={() => move(1)} />
            </div>
            <div hidden={!step}>
              <div className="nom-flow">
                <aside>
                  <h2>AgriHack 2027</h2>
                  <div className="flex justify-between gap-2">
                    {price}
                    <span className="lg:hidden">
                      {t("Step", "Étape")} {step} / 4
                    </span>
                  </div>
                  <ol>
                    {titles.map((title, i) => (
                      <li
                        key={i}
                        data-done={step > i + 1}
                        aria-current={step === i + 1 ? "step" : undefined}
                      >
                        <span>
                          {step > i + 1 ? <Check size={17} /> : i + 1}
                        </span>
                        {title}
                      </li>
                    ))}
                  </ol>
                  <Link
                    className="hidden lg:inline underline text-primary"
                    to="/cyes/contact"
                  >
                    {t("Contact the organisers", "Contacter les organisateurs")}
                  </Link>
                </aside>
                <section>
                  <h1 tabIndex={-1}>{titles[step - 1]}</h1>
                  <p className="mb-7 mt-3 text-ink/75">
                    {instructions[step - 1]}
                  </p>
                  <form
                    className="entry-form space-y-5"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const fd = new FormData(e.currentTarget);
                      const members = fd
                        .getAll("lead")
                        .concat(fd.getAll("member"))
                        .map((m) => String(m).trim())
                        .filter(Boolean);
                      if (status === "busy") return;
                      const value = (key: string) =>
                        String(fd.get(key) || "").trim();
                      if (step === 1) {
                        if (
                          !value("team") ||
                          !value("lead") ||
                          !/^\d{8,15}$/.test(
                            value("phone").replace(/\D/g, ""),
                          ) ||
                          !/^\S+@\S+\.\S+$/.test(value("email"))
                        )
                          return change("invalid");
                        return move(2);
                      }
                      if (
                        members.length < 4 ||
                        new Set(members.map((m) => m.toLowerCase())).size !==
                          members.length
                      )
                        return change("invalid");
                      if (step === 2) return move(3);
                      if (step === 3) {
                        if (!value("idea")) return change("invalid");
                        save([
                          [
                            value("team"),
                            members[0],
                            value("email"),
                            value("phone"),
                          ],
                          members.slice(1),
                          [value("track"), value("idea")],
                        ]);
                        return move(4);
                      }
                      const id = crypto.randomUUID();
                      change("busy");
                      try {
                        const r = await payment({
                          ...Object.fromEntries(fd),
                          members,
                          id,
                          action: "start",
                        });
                        history.replaceState(
                          null,
                          "",
                          "/cyes/hackathon?registration=" + id,
                        );
                        location.assign(r.link);
                      } catch (err) {
                        change(
                          err instanceof Error && err.message === "400"
                            ? "invalid"
                            : "error",
                        );
                      }
                    }}
                  >
                    <div hidden={step !== 1} className="space-y-5">
                      {field(
                        "team",
                        t("Team name", "Nom de l’équipe"),
                        "text",
                        100,
                      )}
                      {field(
                        "lead",
                        t(
                          "Team lead’s full name",
                          "Nom complet du responsable",
                        ),
                      )}
                      <div className="grid gap-4 sm:grid-cols-2">
                        {field(
                          "email",
                          t("Lead’s email", "E-mail du responsable"),
                          "email",
                          254,
                        )}
                        {field(
                          "phone",
                          t(
                            "Phone with country code",
                            "Téléphone avec indicatif",
                          ),
                          "tel",
                          24,
                        )}
                      </div>
                    </div>
                    <div hidden={step !== 2}>
                      <div className="grid gap-4 sm:grid-cols-2">
                        {[2, 3, 4, 5].map((i) => (
                          <div key={i}>
                            {field(
                              "member",
                              t("Member ", "Membre ") +
                                i +
                                (i === 5
                                  ? t(" (optional)", " (facultatif)")
                                  : ""),
                              "text",
                              90,
                              i !== 5,
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div hidden={step !== 3} className="space-y-5">
                      <label className="block">
                        {t("Challenge", "Défi")}
                        <select
                          className={control}
                          name="track"
                          required={step === 3}
                          defaultValue=""
                        >
                          <option value="" disabled>
                            {t("Choose a track", "Choisir un thème")}
                          </option>
                          {tracks.map(([a], index) => (
                            <option key={a} value={a}>
                              {areaTitle(index, lang === "fr")}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block">
                        {t(
                          "What problem will you tackle, and who faces it?",
                          "Quel problème souhaitez-vous résoudre et pour qui ?",
                        )}
                        <textarea
                          name="idea"
                          className={control}
                          required={step === 3}
                          maxLength={1500}
                          rows={4}
                        />
                      </label>
                    </div>
                    {step === 4 && (
                      <div className="divide-y border-y">
                        {review.map((values, i) => (
                          <div key={i} className="py-4">
                            <div className="flex justify-between">
                              <strong>{titles[i]}</strong>
                              <button
                                type="button"
                                disabled={status === "busy"}
                                className="underline text-primary"
                                onClick={() => move(i + 1)}
                              >
                                {t("Edit", "Modifier")}
                              </button>
                            </div>
                            {values.map((v, j) => (
                              <p
                                className="break-words whitespace-pre-wrap"
                                key={j}
                              >
                                {i === 2 && j === 0
                                  ? areaTitle(
                                      tracks.findIndex(([a]) => a === v),
                                      lang === "fr",
                                    )
                                  : v}
                              </p>
                            ))}
                          </div>
                        ))}
                        <p className="py-4 font-semibold flex justify-between">
                          {t("Team total", "Total pour l’équipe")}{" "}
                          <span>{price}</span>
                        </p>
                      </div>
                    )}
                    {step === 4 && (
                      <p>
                        {t(
                          "The organisers will use these details to manage your entry. Registration is complete when CamPay confirms payment.",
                          "L’équipe utilisera ces informations pour gérer votre inscription. Celle-ci sera validée dès confirmation du paiement par CamPay.",
                        )}
                      </p>
                    )}
                    {status === "invalid" && (
                      <p role="alert">
                        {step === 1
                          ? t(
                              "Check the team name, lead’s name, email and phone number (8–15 digits).",
                              "Vérifiez le nom de l’équipe, le responsable, l’e-mail et le téléphone (8 à 15 chiffres).",
                            )
                          : step === 3
                            ? t(
                                "Describe the problem.",
                                "Décrivez le problème.",
                              )
                            : t(
                                "Check the contact details and enter 4 or 5 distinct full names.",
                                "Vérifiez les coordonnées et indiquez 4 ou 5 noms complets distincts.",
                              )}
                      </p>
                    )}
                    {status === "error" && (
                      <p role="alert">
                        {t(
                          "Couldn’t open CamPay. Please try again.",
                          "Impossible d’ouvrir CamPay. Réessayez.",
                        )}
                      </p>
                    )}
                    <div className="flex flex-wrap justify-between items-center gap-3">
                      <button
                        type="button"
                        className="py-3 underline"
                        disabled={status === "busy"}
                        onClick={() => move(step - 1)}
                      >
                        {t("Back", "Retour")}
                      </button>
                      <button
                        className="programme-cta"
                        disabled={status === "busy"}
                      >
                        {step < 4
                          ? t("Continue", "Continuer")
                          : status === "busy"
                            ? t("Opening CamPay…", "Ouverture de CamPay…")
                            : t("Pay ", "Payer ") + price}
                      </button>
                    </div>
                  </form>
                </section>
              </div>
            </div>
          </>
        )}
      </main>
      <Footer variant="cyes" />
    </>
  );
}
