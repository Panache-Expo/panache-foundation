import { useState, useEffect } from "react";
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
            <a className="programme-cta" href="#reserve">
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
        <section
          id="reserve"
          className="programme programme-split border-t scroll-mt-28"
        >
          <div>
            <h2 className="web-heading">
              {t("Book your space", "Réservez votre espace")}
            </h2>
            <p className="programme-copy">
              {t(
                "One booking covers one exhibition stand. Pay through CamPay, then keep your confirmation number for the exhibition team.",
                "Chaque réservation correspond à un stand. Payez via CamPay et conservez votre référence pour l’équipe d’exposition.",
              )}
            </p>
            <div className="mt-5 flex flex-wrap gap-x-6">
              <a
                className="programme-link"
                href={
                  "https://wa.me/" + standNumber.slice(1) + "?text=" + message
                }
              >
                WhatsApp
              </a>
              <a className="programme-link" href={"tel:" + standNumber}>
                +237 670 918 214
              </a>
              <a className="programme-link" href={"mailto:" + ciyesEmail}>
                {ciyesEmail}
              </a>
            </div>
          </div>
          <StandCheckout lang={lang} />
        </section>
      </main>
      <Footer variant="cyes" />
    </>
  );
}

const storageKey = "ciyes-stand-2027";
type Checkout = {
  amount?: number;
  status?: "pending" | "paid" | "review" | "payment_failed";
  receipt?: string;
  link?: string;
};

function StandCheckout({ lang }: { lang: string }) {
  const t = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const [id, setId] = useState(
    () =>
      new URLSearchParams(location.search).get("registration") ||
      sessionStorage.getItem(storageKey),
  );
  const [checkout, setCheckout] = useState<Checkout>({});
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const { status, amount, receipt, link } = checkout;

  async function request(token: string | null, form?: FormData) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        "/api/ciyes-stands",
        token
          ? {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(
                form
                  ? {
                      ...Object.fromEntries(form),
                      amount,
                      lang,
                      id: token,
                      action: "start",
                    }
                  : { id: token, action: "verify" },
              ),
            }
          : {},
      );
      const data: Checkout = await response.json();
      if (form && (response.status === 400 || response.status === 409)) {
        sessionStorage.removeItem(storageKey);
        setId(null);
        if (response.status === 409) setCheckout(data);
        setError(
          response.status === 409
            ? t(
                "The fee changed. Check the new total before paying.",
                "Le tarif a changé. Vérifiez le nouveau montant avant de payer.",
              )
            : t(
                "Check your details, including the phone number and email.",
                "Vérifiez vos coordonnées, notamment le numéro et l’adresse e-mail.",
              ),
        );
        return;
      }
      setId(token);
      if (token && [400, 404].includes(response.status)) {
        setCheckout({ status: "payment_failed" });
        setError(
          t(
            "Reservation not found. If you were charged, contact us before trying again.",
            "Réservation introuvable. En cas de débit, contactez-nous avant tout nouvel essai.",
          ),
        );
        return;
      }
      if (!response.ok && data.status !== "payment_failed") throw Error();
      if (form && data.link && !data.status) {
        location.assign(data.link);
        return;
      }
      if (data.status === "paid" || data.status === "payment_failed")
        sessionStorage.removeItem(storageKey);
      setCheckout(data);
    } catch {
      setId(token);
      setError(
        t(
          "We couldn’t reach checkout. Try checking again or contact the team.",
          "Le paiement est inaccessible. Réessayez ou contactez l’équipe.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void request(id);
    if (id) document.getElementById("reserve")?.scrollIntoView();
  }, []);
  function reset() {
    const url = new URL(location.href);
    url.searchParams.delete("registration");
    history.replaceState(history.state, "", url);
    sessionStorage.removeItem(storageKey);
    setId(null);
    setCheckout({});
    void request(null);
  }
  const total = amount ? amount.toLocaleString(lang) + " FCFA" : "";
  return (
    <div aria-live="polite" className="min-w-0 space-y-4">
      {error && <p role="alert">{error}</p>}
      {id ? (
        <>
          <h3 className="text-2xl font-semibold">
            {status === "paid"
              ? t("Stand reserved", "Stand réservé")
              : status === "payment_failed"
                ? t("Payment unsuccessful", "Paiement non abouti")
                : status === "review"
                  ? t(
                      "Contact the exhibition team",
                      "Contactez l’équipe d’exposition",
                    )
                  : t("Awaiting confirmation", "En attente de confirmation")}
          </h3>
          {receipt && (
            <p>
              {receipt} · {total}
            </p>
          )}
          {status === "paid" ? (
            <p>
              {t(
                "CamPay has confirmed your payment. Save this reference.",
                "CamPay a confirmé votre paiement. Conservez cette référence.",
              )}
            </p>
          ) : status === "payment_failed" ? (
            <button className="programme-cta" onClick={reset}>
              {t("Return to booking", "Retour à la réservation")}
            </button>
          ) : (
            <>
              <p>
                {t(
                  "If you’ve already paid, don’t pay again. Check the status here or send us your reference.",
                  "Si vous avez déjà payé, ne payez pas une deuxième fois. Vérifiez le statut ou envoyez-nous votre référence.",
                )}
              </p>
              <div className="flex flex-wrap gap-4">
                <button
                  className="programme-cta"
                  disabled={busy}
                  onClick={() => request(id)}
                >
                  {busy
                    ? t("Checking…", "Vérification…")
                    : t("Check payment", "Vérifier le paiement")}
                </button>
                {link && !busy && !error && (
                  <a className="programme-link" href={link}>
                    {t("Resume checkout", "Reprendre le paiement")}
                  </a>
                )}
              </div>
            </>
          )}
        </>
      ) : (
        <form
          className="grid gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            if (!amount || busy) return;
            const token = crypto.randomUUID();
            sessionStorage.setItem(storageKey, token);
            void request(token, new FormData(event.currentTarget));
          }}
        >
          {(
            [
              [
                "business",
                t("Business or brand", "Entreprise ou marque"),
                100,
                "text",
                "organization",
              ],
              [
                "exhibit",
                t("What will you exhibit?", "Que présenterez-vous ?"),
                180,
                "text",
                "off",
              ],
              ["name", t("Full name", "Nom complet"), 90, "text", "name"],
              [
                "phone",
                t("WhatsApp number", "Numéro WhatsApp"),
                32,
                "tel",
                "tel",
              ],
              [
                "email",
                t("Email for your receipt", "E-mail pour le reçu"),
                254,
                "email",
                "email",
              ],
            ] as const
          ).map(([name, label, max, type, autocomplete]) => (
            <label key={name} className="grid gap-2 font-medium">
              {label}
              <input
                required
                type={type}
                name={name}
                maxLength={max}
                autoComplete={autocomplete}
                className="min-w-0 w-full rounded-xl border border-black/30 bg-transparent p-3 font-normal focus:outline-cyes-green"
              />
            </label>
          ))}
          {amount ? (
            <button
              className="programme-cta justify-center disabled:opacity-60"
              disabled={busy}
            >
              {t("Pay", "Payer")} {total} <ArrowUpRight size={19} />
            </button>
          ) : (
            <button
              type="button"
              className="programme-cta"
              disabled={busy}
              onClick={() => request(null)}
            >
              {busy
                ? t("Checking price…", "Vérification du tarif…")
                : t("Check price", "Vérifier le tarif")}
            </button>
          )}
        </form>
      )}
    </div>
  );
}
