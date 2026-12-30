import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import {
  CIYES_HOME_CONTENT,
  CIYES_PRO_PLANS,
  formatCiyesPrice,
  type CiyesLang,
} from "@/lib/ciyes-home-content";
import { PANACHE_SUPPORT_WHATSAPP_HREF } from "@/lib/registration-links";
import { testerReceipt } from "../../shared/ciyes-pro";

type Receipt = {
  status: "checking" | "paid" | "pending" | "failed" | "review" | "unavailable";
  months?: number;
  amount?: number;
  reference?: string;
  link?: string;
};
const request = async (body: object) => {
  const response = await fetch("/api/ciyes-testers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { response, data: await response.json() };
};

export function TesterReceipt({ id, lang }: { id: string; lang: CiyesLang }) {
  const [result, set] = useState<Receipt>({ status: "checking" });
  const [retry, check] = useState(0);
  const t = (en: string, fr: string) => (lang === "fr" ? fr : en);
  useEffect(() => {
    let active = true;
    set({ status: "checking" });
    request({ action: "verify", id })
      .then(({ response, data }) => {
        if (active) set(response.ok ? data : { status: "unavailable" });
      })
      .catch(() => {
        if (active) set({ status: "unavailable" });
      });
    return () => {
      active = false;
    };
  }, [id, retry]);
  const reference =
    result.reference ||
    (/^[a-f0-9-]{36}$/.test(id)
      ? testerReceipt(id)
      : "");
  const titles = {
    checking: t("Checking payment…", "Vérification du paiement…"),
    paid: t(
      "Your tester spot is confirmed",
      "Ta place de testeur est confirmée",
    ),
    pending: t("Payment pending", "Paiement en attente"),
    failed: t("Payment unsuccessful", "Échec du paiement"),
    review: t("Payment needs review", "Paiement à vérifier"),
    unavailable: t(
      "We couldn’t verify your payment",
      "Vérification impossible",
    ),
  };
  return (
    <div className="space-y-4" aria-live="polite">
      <p className="font-medium text-primary">CIYES Pro · Panache D’or</p>
      <h2 id="waitlist-title" className="font-display text-4xl leading-none">
        {titles[result.status]}
      </h2>
      {result.amount && result.months && (
        <p className="text-xl font-semibold">
          {formatCiyesPrice(lang, result.amount)} ·{" "}
          {CIYES_HOME_CONTENT[lang].pricing.planLabel(result.months)}
        </p>
      )}
      {reference && (
        <p className="break-words border-y py-3">
          {t("Reference", "Référence")} <strong>{reference}</strong>
        </p>
      )}
      {result.status === "paid" ? (
        <p>
          {t(
            "Save this reference. We’ll send your testing invitation on WhatsApp. Your prepaid Pro months start at public launch.",
            "Garde cette référence. Tu recevras ton invitation sur WhatsApp. Ton forfait Pro commencera au lancement public.",
          )}
        </p>
      ) : (
        result.status !== "checking" && (
          <>
            <p>
              {t(
                "Your waitlist place is free. If you’ve been charged, don’t pay again. Contact support with your reference.",
                "L’inscription reste gratuite. Si ton compte a été débité, ne paie pas une deuxième fois. Envoie ta référence à l’assistance.",
              )}
            </p>
            {result.status === "failed" ? (
              <a className="programme-cta" href={"/waitlist?lang=" + lang}>
                {t("Return to waitlist", "Retour à la liste")}
              </a>
            ) : (
              <button
                className="programme-cta"
                onClick={() => check(retry + 1)}
              >
                {t("Check again", "Vérifier à nouveau")}
              </button>
            )}
            {result.status === "pending" && result.link && (
              <a className="block underline" href={result.link}>
                {t("Resume checkout", "Reprendre le paiement")}
              </a>
            )}
          </>
        )
      )}
      <a href={PANACHE_SUPPORT_WHATSAPP_HREF} className="block underline">
        {t("WhatsApp support", "Assistance WhatsApp")}
      </a>
    </div>
  );
}

export function BusinessTester({
  lang,
  phone,
}: {
  lang: CiyesLang;
  phone: string;
}) {
  const t = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const pricing = CIYES_HOME_CONTENT[lang].pricing;
  const [plan, choose] = useState(CIYES_PRO_PLANS[0]);
  const [business, name] = useState("");
  const [busy, wait] = useState(false);
  const [error, fail] = useState("");
  const [skip, stayFree] = useState(false);
  const pay = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (business.trim().length < 2 || !/[\p{L}\p{N}]/u.test(business)) {
      fail(t("Enter your business name.", "Indique le nom de ton entreprise."));
      return;
    }
    wait(true);
    fail("");
    const id = crypto.randomUUID();
    const statusUrl = "/waitlist?tester=" + id + "&lang=" + lang;
    try {
      const { response, data } = await request({
        action: "start",
        id,
        phone,
        business,
        months: plan.months,
        lang,
      });
      if (response.ok) {
        window.history.replaceState(null, "", statusUrl);
        window.location.assign(data.link || statusUrl);
        return;
      }
      if (response.status === 409)
        fail(
          t(
            "A checkout already exists for this number. Contact support before paying again.",
            "Un paiement existe déjà pour ce numéro. Contacte l’assistance avant de payer à nouveau.",
          ),
        );
      else if (response.status === 403)
        fail(
          t(
            "Contact support to update your business profile.",
            "Contacte l’assistance pour mettre à jour ton profil professionnel.",
          ),
        );
      else
        fail(
          t(
            "Checkout is unavailable. Your free signup is saved.",
            "Paiement indisponible. Ton inscription gratuite est enregistrée.",
          ),
        );
    } catch {
      window.location.assign(statusUrl);
      return;
    }
    wait(false);
  };
  if (skip)
    return (
      <button
        className="mt-4 self-start underline"
        onClick={() => stayFree(false)}
      >
        {t("See business tester plans", "Voir les forfaits testeurs")}
      </button>
    );
  return (
    <form
      onSubmit={pay}
      className="mt-5 rounded-2xl bg-[#f6faf6] p-4 text-ink sm:p-6"
    >
      <h3 className="text-2xl font-semibold leading-tight tracking-tight">
        {t("Get early access to Pro", "Teste Pro en avant-première")}
      </h3>
      <p className="mt-2 text-[15px] leading-snug">
        {t(
          "Test your shop before launch and give us feedback. We’ll invite you on WhatsApp. Your paid months start at public launch.",
          "Teste ta boutique et donne ton avis. Tu recevras l’invitation sur WhatsApp. Ton forfait commencera au lancement public.",
        )}
      </p>
      <p className="my-4 border-l-2 border-primary pl-3 text-[15px] font-medium text-primary">
        {t(
          "Pro rises from 7,450 to 9,450 XAF/month at launch. Your prepaid price stays the same.",
          "Au lancement, Pro passera de 7 450 à 9 450 FCFA par mois. Ton forfait prépayé gardera son tarif.",
        )}
      </p>
      <fieldset disabled={busy} className="space-y-2">
        <legend className="text-sm font-medium">
          {t("Choose a one-time payment", "Choisis un paiement unique")}
        </legend>
        {CIYES_PRO_PLANS.map((p) => (
          <label
            key={p.months}
            className={`flex min-h-14 cursor-pointer flex-wrap items-center gap-x-2 rounded-xl border px-3 py-2 ${plan === p ? "border-primary bg-[#e3f3e7]" : "border-black/20 bg-white"}`}
          >
            <input
              type="radio"
              className="h-4 w-4 accent-primary"
              name="months"
              value={p.months}
              checked={plan === p}
              onChange={() => choose(p)}
            />
            <span className="text-sm font-medium">
              {pricing.planLabel(p.months)}
              {p.freeMonths > 0 && (
                <small className="block text-xs text-primary">
                  {pricing.freeMonths(p.freeMonths)}
                </small>
              )}
            </span>
            <strong className="ml-auto text-[15px]">
              {formatCiyesPrice(lang, p.priceXaf)}
            </strong>
          </label>
        ))}
        <label className="block pt-2 text-sm font-medium">
          {t("Business name", "Nom de l’entreprise")}
          <input
            className="mt-1 block h-11 w-full rounded-lg border border-black/30 bg-white px-3 text-base"
            required
            minLength={2}
            maxLength={60}
            autoComplete="organization"
            value={business}
            onChange={(e) => name(e.target.value)}
          />
        </label>
        <p className="py-1 text-sm leading-snug">
          {t(
            "Panache D’or collects your payment via CamPay. Your business name and last four WhatsApp digits appear on the payment record. No automatic renewal.",
            "Panache D’or encaisse via CamPay. Le nom de ton entreprise et les quatre derniers chiffres de ton numéro WhatsApp figurent sur la transaction. Aucun renouvellement automatique.",
          )}
        </p>
        {error && (
          <p role="alert" className="text-sm text-red-800">
            {error}{" "}
            <a href={PANACHE_SUPPORT_WHATSAPP_HREF} className="underline">
              WhatsApp
            </a>
          </p>
        )}
        <button
          type="submit"
          className="programme-cta w-full disabled:opacity-60"
        >
          {busy ? (
            t("Opening CamPay…", "Ouverture de CamPay…")
          ) : (
            <>
              {t("Pay", "Payer")} {formatCiyesPrice(lang, plan.priceXaf)}{" "}
              <ArrowRight size={18} />
            </>
          )}
        </button>
        <button
          type="button"
          className="min-h-11 w-full text-sm font-medium underline underline-offset-4"
          onClick={() => stayFree(true)}
        >
          {t("Stay on the free waitlist", "Rester sur la liste gratuite")}
        </button>
      </fieldset>
    </form>
  );
}
