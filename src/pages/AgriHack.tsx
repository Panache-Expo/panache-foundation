import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { detectCiyesLang } from "@/lib/ciyes-home-content";
import { tracks, fee } from "../../shared/agrihack";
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
        required={required}
        pattern={type === "tel" ? "[+]?[0-9 ]{8,23}" : undefined}
      />
    </label>
  );
  return (
    <>
      <Header onChange={set} />
      <main
        lang={lang}
        className="mx-auto grid max-w-7xl items-start gap-10 px-6 py-12 lg:grid-cols-2 lg:gap-24 lg:py-24"
      >
        <section className="lg:sticky lg:top-28">
          <h1 className="text-6xl font-semibold tracking-tight md:text-8xl">
            AgriHack{" "}
            <em className="block font-display text-primary">CIYES 2027</em>
          </h1>
          <p className="my-6 max-w-md text-xl">
            {t(
              "What would make life easier for farmers? Bring a team of 4 or 5 to tackle one of five challenges. You don’t need a programmer.",
              "Comment faciliter le travail des agriculteurs ? Relevez l’un des cinq défis en équipe de 4 ou 5. Aucun développeur requis.",
            )}
          </p>
          <p className="border-t py-4 text-xl font-semibold">
            {price} {t("per team", "par équipe")}
          </p>
          <img
            src={summit}
            alt=""
            className="hidden aspect-[2/1] w-full rounded-xl object-cover lg:block"
          />
        </section>
        {reg ? (
          <section className="space-y-5" aria-live="polite">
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
          <form
            className="space-y-5"
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const members = fd
                .getAll("member")
                .map((m) => String(m).trim())
                .filter(Boolean);
              if (
                members.length < 4 ||
                new Set(members.map((m) => m.toLowerCase())).size !==
                  members.length
              )
                return change("invalid");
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
            <h2 className="text-3xl font-semibold">
              {t("Register your team", "Inscrire votre équipe")}
            </h2>
            {field("team", t("Team name", "Nom de l’équipe"), "text", 100)}
            {field(
              "member",
              t("Team lead’s full name", "Nom complet du responsable"),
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
                t("Phone with country code", "Téléphone avec indicatif"),
                "tel",
                24,
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[2, 3, 4, 5].map((i) => (
                <div key={i}>
                  {field(
                    "member",
                    t("Member ", "Membre ") +
                      i +
                      (i === 5 ? t(" (optional)", " (facultatif)") : ""),
                    "text",
                    90,
                    i !== 5,
                  )}
                </div>
              ))}
            </div>
            <label className="block">
              {t("Challenge", "Défi")}
              <select className={control} name="track" required defaultValue="">
                <option value="" disabled>
                  {t("Choose a track", "Choisir un thème")}
                </option>
                {tracks.map(([a, b]) => (
                  <option key={a} value={a}>
                    {t(a, b)}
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
                required
                maxLength={1500}
                rows={4}
              />
            </label>
            <p>
              {t(
                "The organisers will use these details to manage your entry. Registration is complete when CamPay confirms payment.",
                "L’équipe utilisera ces informations pour gérer votre inscription. Celle-ci sera validée dès confirmation du paiement par CamPay.",
              )}
            </p>
            {status === "invalid" && (
              <p role="alert">
                {t(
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
            <button className="programme-cta" disabled={status === "busy"}>
              {status === "busy"
                ? t("Opening CamPay…", "Ouverture de CamPay…")
                : t("Pay ", "Payer ") + price}
            </button>
          </form>
        )}
      </main>
      <Footer variant="cyes" />
    </>
  );
}
