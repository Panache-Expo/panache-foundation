import { InkText } from "@/components/InkText";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { detectCiyesLang } from "@/lib/ciyes-home-content";
import { PANACHE_SUPPORT_WHATSAPP_HREF } from "@/lib/registration-links";
import { Header } from "@/components/Header";
import photo from "@/assets/CYES.jpeg";
import { tiers, prices, summit, summitLocation, available } from "../../shared/summit";
import "./summit.css";

async function api(body?, key = "") {
  const res = await fetch(
    "/api/event-tickets" + (body ? "" : "?eventSlug=" + summit),
    body
      ? {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-dashboard-key": key,
          },
          body: JSON.stringify(body),
        }
      : {},
  );
  const json = await res.json();
  if (!res.ok) throw Error(json.message);
  return json;
}
type Settings = {
  phase: string;
  event_date: string;
  day4: string;
  venue: string;
  closed_tiers: string[];
};
const empty: Settings = {
  phase: "upcoming",
  event_date: "",
  day4: "",
  venue: "",
  closed_tiers: [],
};
export function Summit({ archive = false, verify = false }) {
  const [lang, set] = useState(detectCiyesLang);
  const fr = lang === "fr",
    t = (en: string, f: string) => (fr ? f : en);
  const [data, update] = useState<Awaited<ReturnType<typeof api>>>();
  const [selected, pick] = useState("");
  const [error, fail] = useState(false);
  const [busy, wait] = useState(false);
  const query = new URLSearchParams(location.search);
  const txRef = query.get("tx_ref") || query.get("txRef");
  const reference =
    query.get("reference") ||
    query.get("transId") ||
    query.get("transaction_id");
  const missing = verify && !txRef && !reference;
  useEffect(() => {
    if (archive) return;
    let live = true;
    update(undefined);
    fail(false);
    pick("");
    if (missing) return;
    api(
      verify
        ? {
            action: "verifyTicketPayment",
            txRef,
            reference,
          }
        : undefined,
    )
      .then((d) => {
        if (live) update(d);
      })
      .catch(() => {
        if (live) fail(true);
      });
    return () => {
      live = false;
    };
  }, [archive, verify, txRef, reference, missing]);
  const e: Settings = data?.event || empty;
  const ticket = data?.ticket;
  const title = (k) =>
    k === "vip"
      ? t("VIP Ticket", "Pass VIP")
      : t("Regular Delegate Ticket", "Pass standard");
  const price = (n) =>
    Number(n).toLocaleString(fr ? "fr-FR" : "en-US") + " FCFA";
  const details = t(
    "Panache will send your delegate flyer and community invitation separately.",
    "Panache vous enverra votre visuel et votre invitation à la communauté séparément.",
  );
  const provisional = (
    <>
      {summitLocation[lang]}
      <small className="block font-normal">
        {t("Exact dates and venue to be confirmed.", "Dates précises et lieu à confirmer.")}
      </small>
    </>
  );
  const dates = e.event_date
    ? [e.event_date, e.day4]
        .map((d) =>
          new Date(d + "T12:00:00").toLocaleDateString(fr ? "fr-FR" : "en-GB", {
            dateStyle: "medium",
          }),
        )
        .join(" / ") +
      " · " +
      e.venue
    : provisional;
  const amount = available(e, selected);
  const benefits = [
    [
      t("Awards Gala Night", "Gala de remise des prix"),
      t("Not included", "Non inclus"),
      t("Included", "Inclus"),
    ],
    [
      t("Entry and seating", "Accueil et places"),
      t("Standard", "Standard"),
      t(
        "Fast-track entry and a reserved seat in the VIP row",
        "Accès rapide et place réservée dans la rangée VIP",
      ),
    ],
    [
      t("Refreshments", "Rafraîchissements"),
      t("Included", "Inclus"),
      t("Complimentary in the VIP area", "Offerts dans l’espace VIP"),
    ],
    [
      t("Certificate of participation", "Attestation de participation"),
      t("Digital", "Numérique"),
      t("Printed", "Imprimée"),
    ],
    [t("Delegate flyer", "Visuel du délégué"), t("Regular", "Standard"), "VIP"],
    [
      t("Conference kit", "Kit de conférence"),
      t("Not included", "Non inclus"),
      t("Personalised pen and notebook", "Stylo et carnet personnalisés"),
    ],
    [
      t("CIYES souvenir", "Souvenir CIYES"),
      t("Not included", "Non inclus"),
      t("Key holder", "Porte-clés"),
    ],
  ];
  const notice = (
    <p role="alert">
      {verify
        ? t(
            "We couldn’t verify your payment. Check again before paying a second time.",
            "Nous n’avons pas pu vérifier votre paiement. Vérifiez son statut avant de payer à nouveau.",
          )
        : t(
            "We couldn’t open CamPay. Reload to check the current price and availability.",
            "Impossible d’ouvrir CamPay. Actualisez la page pour vérifier le tarif et la disponibilité.",
          )}{" "}
      <button
        type="button"
        className="underline"
        onClick={() => location.reload()}
      >
        {t("Reload", "Actualiser")}
      </button>
    </p>
  );
  return (
    <div className="summit" lang={lang}>
      <Header onChange={set} />
      <main>
        {archive ? (
          <section className="intro">
            <div>
              <h1>
                {t("Awards Night", "Soirée de remise des prix")} <em>2026</em>
              </h1>
              <p>
                {t(
                  "Ticket sales ended. Your original email contains your ticket and download link.",
                  "La billetterie est fermée. Retrouvez votre billet et son lien de téléchargement dans votre e-mail de confirmation.",
                )}
              </p>
              <Link className="go" to="/cyes/contact">
                {t(
                  "Get help with a 2026 ticket",
                  "Aide pour un billet de 2026",
                )}
              </Link>
              <p>
                <Link to="/cyes/tickets">CIYES Summit 2027 →</Link>
              </p>
            </div>
            <img src={photo} alt="CIYES" />
          </section>
        ) : missing ? (
          <section className="intro">
            <h1>
              {t(
                "Missing payment reference",
                "Référence de paiement manquante",
              )}
            </h1>
            <div>
              <p>
                {t(
                  "Open the full link in your CamPay message. We can’t check this payment without its reference. If you were charged, contact us before paying again.",
                  "Ouvrez le lien complet dans le message de CamPay. Sans référence, nous ne pouvons pas vérifier ce paiement. Si vous avez été débité, contactez-nous avant de payer à nouveau.",
                )}
              </p>
              <Link className="go" to="/cyes/contact">
                {t("Get ticket help", "Contacter la billetterie")}
              </Link>
            </div>
          </section>
        ) : verify ? (
          <section className="intro">
            <div aria-live="polite">
              CIYES Summit 2027
              <h1>
                {ticket
                  ? t("Your pass is ready", "Votre pass est prêt")
                  : error
                    ? t("Check your payment", "Vérifiez votre paiement")
                    : !data
                      ? t("Checking payment…", "Vérification du paiement…")
                      : data.status === "pending"
                        ? t("Payment pending", "Paiement en attente")
                        : t("Payment unsuccessful", "Échec du paiement")}
              </h1>
              <p>{txRef || reference}</p>
            </div>
            {ticket ? (
              <article>
                <h2>
                  {ticket.event.title} · {title(ticket.package.slug)}
                </h2>
                <p>
                  {ticket.buyer_name} · {price(ticket.order.amount_xaf)}
                </p>
                <p>
                  {ticket.event.event_date
                    ? ticket.event.event_date_label + " · " + ticket.event.venue
                    : provisional}
                </p>
                <img
                  width="210"
                  className="w-52 h-auto"
                  alt="QR"
                  src={ticket.qr_image_data_url}
                />
                <strong className="text-center">{ticket.ticket_code}</strong>
                <p>
                  {t(
                    "Show this code once on each day.",
                    "Présentez ce code une fois par jour.",
                  )}
                </p>
                <a className="go" href={ticket.download_url}>
                  {t("Download PDF", "Télécharger le PDF")}
                </a>
                <p>
                  {data.email?.ok
                    ? t("Sent to ", "Envoyé à ") + ticket.buyer_email
                    : t(
                        "We couldn’t confirm email delivery. Download your pass here.",
                        "Envoi par e-mail non confirmé. Téléchargez votre pass ici.",
                      )}
                </p>
                {details}
              </article>
            ) : (
              <div>
                {error && notice}
                {data?.status === "pending" && (
                  <p>
                    {t(
                      "CamPay hasn’t confirmed your payment yet. Keep your reference and check again in a few minutes. Do not pay again.",
                      "CamPay n’a pas encore confirmé votre paiement. Conservez votre référence et vérifiez à nouveau dans quelques minutes. Ne payez pas une deuxième fois.",
                    )}
                  </p>
                )}
                {data?.status === "pending" && (
                  <button className="go" onClick={() => location.reload()}>
                    {t("Check again", "Vérifier à nouveau")}
                  </button>
                )}
                {data?.status === "failed" && (
                  <p>
                    {t(
                      "If you were charged, contact ticket support with your reference before trying again.",
                      "Si vous avez été débité, contactez la billetterie avec votre référence avant de réessayer.",
                    )}
                  </p>
                )}
                {data?.status === "failed" && (
                  <Link to="/cyes/tickets">
                    {t("Return to tickets", "Retour aux billets")}
                  </Link>
                )}
              </div>
            )}
          </section>
        ) : (
          <>
            <section className="intro">
              <div>
                <h1>
                  CIYES Summit <em>2027</em>
                </h1>
                <strong>{dates}</strong>
              </div>
              <InkText intro>
                {t(
                  "Both tickets include the Day 3 entrepreneurship workshop and the Day 4 CIYES Summit, with all keynotes and panel discussions.",
                  "Les deux billets donnent accès à l’atelier d’entrepreneuriat du jour 3 et à toutes les conférences et tables rondes du sommet CIYES du jour 4.",
                )}
              </InkText>
            </section>
            <div className="bar">
              <h2>{t("Delegate passes", "Pass délégués")}</h2>
              {data && (
                <strong>
                  {
                    {
                      upcoming: t(
                        "Registration has not opened yet",
                        "Les inscriptions ne sont pas encore ouvertes",
                      ),
                      closed: t("Registration closed", "Inscriptions closes"),
                      early: t("Early bird", "Tarif anticipé"),
                      late: t("Late bird", "Tarif tardif"),
                    }[e.phase]
                  }
                </strong>
              )}
            </div>
            {e.phase === "early" && (
              <p className="mb-5 font-medium text-cyes-green">
                {t(
                  "Early bird ends in February 2027.",
                  "Le tarif anticipé prend fin en février 2027.",
                )}
              </p>
            )}
            {error && !selected && (
              <p role="alert">
                {t(
                  "Registration status unavailable. Please reload.",
                  "Statut indisponible. Actualisez la page.",
                )}
              </p>
            )}
            <div
              id="pass-options"
              className="passes"
              style={
                { "--pass-rows": benefits.length + 4 } as React.CSSProperties
              }
            >
              <div className="pass-labels" aria-hidden="true">
                <h3>{t("One delegate", "Un délégué")}</h3>
                <span>{t("Early bird", "Tarif anticipé")}</span>
                <span>{t("Late bird", "Tarif tardif")}</span>
                {benefits.map(([label]) => (
                  <span key={label}>{label}</span>
                ))}
              </div>
              {tiers.map((k) => {
                const vip = k === "vip",
                  active = available(e, k);
                return (
                  <article key={k} className={vip ? "vip" : ""}>
                    <h3>{title(k)}</h3>
                    {["early", "late"].map((phase) => (
                      <span
                        key={phase}
                        className={e.phase === phase ? "current" : ""}
                      >
                        <small>
                          {phase === "early"
                            ? t("Early bird", "Tarif anticipé")
                            : t("Late bird", "Tarif tardif")}
                        </small>
                        <b>{price(prices[k][phase])}</b>
                      </span>
                    ))}
                    {benefits.map(([label, regular, premium]) => (
                      <span key={label}>
                        <small>{label}</small>
                        {vip ? premium : regular}
                      </span>
                    ))}
                    <div>
                      {active && data?.payment?.payments_configured ? (
                        <button
                          className="go"
                          disabled={busy}
                          onClick={() => {
                            pick(k);
                            fail(false);
                            requestAnimationFrame(() => {
                              document
                                .getElementById("delegate")
                                ?.focus({ preventScroll: true });
                              document
                                .querySelector(".booking")
                                ?.scrollIntoView({ block: "start" });
                            });
                          }}
                        >
                          {vip
                            ? t("Choose VIP", "Choisir VIP")
                            : t("Choose Regular", "Choisir standard")}
                          <ArrowRight size={18} />
                        </button>
                      ) : (
                        <strong>
                          {e.closed_tiers.includes(k)
                            ? t("Sold out", "Complet")
                            : active
                              ? t(
                                  "Payment unavailable",
                                  "Paiement indisponible",
                                )
                              : ""}
                        </strong>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
            {!!amount && (
              <section className="programme-split booking">
                <div>
                  <h2>{title(selected)}</h2>
                  <b>{price(amount)}</b>
                  <strong>{dates}</strong>
                  <p>
                    {t(
                      "Enter the delegate’s name as it should appear on the pass. We’ll email the QR code after CamPay confirms payment.",
                      "Indiquez le nom à afficher sur le pass. Nous vous enverrons le code QR par e-mail dès que CamPay aura confirmé le paiement.",
                    )}
                  </p>
                  <a className="underline" href="#pass-options">
                    {t("Change pass", "Changer de pass")}
                  </a>
                </div>
                <form
                  onSubmit={async (ev) => {
                    ev.preventDefault();
                    if (busy) return;
                    wait(true);
                    fail(false);
                    try {
                      const res = await api({
                        action: "initializeTicketPayment",
                        eventSlug: summit,
                        packageSlug: selected,
                        lang,
                        phase: e.phase,
                        ...Object.fromEntries(new FormData(ev.currentTarget)),
                      });
                      location.assign(res.order.payment_link);
                    } catch {
                      wait(false);
                      fail(true);
                    }
                  }}
                >
                  <h2>{t("Delegate details", "Coordonnées du délégué")}</h2>
                  <label>
                    {t("Full name for your pass", "Nom complet sur votre pass")}
                    <input
                      id="delegate"
                      name="buyerName"
                      maxLength={90}
                      required
                    />
                  </label>
                  <label>
                    Email
                    <input type="email" name="buyerEmail" required />
                  </label>
                  <label>
                    WhatsApp ({t("optional", "facultatif")})
                    <input
                      type="tel"
                      name="buyerWhatsapp"
                      pattern="[+]?[0-9 ]{9,18}"
                      onChange={(ev) => {
                        ev.currentTarget.form.querySelector<HTMLInputElement>(
                          "[name=whatsappConsent]",
                        ).required = !!ev.target.value;
                      }}
                    />
                  </label>
                  <label>
                    <input type="checkbox" name="whatsappConsent" />{" "}
                    {t(
                      "I agree to receive ticket updates on WhatsApp",
                      "J’accepte les messages WhatsApp concernant mon billet",
                    )}
                  </label>
                  <p>{details}</p>
                  <p>
                    CamPay · Mobile Money{" "}
                    {t("or card where available", "ou carte si disponible")}
                  </p>
                  {data.payment.demo_mode && (
                    <b>DEMO · {price(data.payment.demo_payment_amount_xaf)}</b>
                  )}
                  <button className="go" disabled={busy}>
                    {busy
                      ? t("Opening CamPay…", "Ouverture de CamPay…")
                      : t("Pay ", "Payer ") +
                        price(
                          data.payment.demo_mode
                            ? data.payment.demo_payment_amount_xaf
                            : amount,
                        )}
                  </button>
                  {error && notice}
                </form>
              </section>
            )}
            <section className="faq">
              <p>
                {t(
                  "Join 1,000+ young leaders, professionals, entrepreneurs and innovators from Cameroon and across Africa.",
                  "Rejoignez plus de 1 000 jeunes leaders, professionnels, entrepreneurs et innovateurs du Cameroun et de toute l’Afrique.",
                )}
              </p>
              <h2>{t("Before you book", "Avant de réserver")}</h2>
              {[
                [
                  t(
                    "Can I buy several passes?",
                    "Puis-je acheter plusieurs pass ?",
                  ),
                  t(
                    "Each purchase covers one named delegate. Make a separate purchase for each person.",
                    "Chaque achat est nominatif. Effectuez un achat par personne.",
                  ),
                ],
                [
                  t("How do I enter?", "Comment entrer ?"),
                  t(
                    "Use the same QR code once on Day 3 and once on Day 4.",
                    "Présentez le même code QR une fois le jour 3 et une fois le jour 4.",
                  ),
                ],
                [
                  t(
                    "Which certificate do I get?",
                    "Quelle attestation vais-je recevoir ?",
                  ),
                  t(
                    "Regular includes a digital certificate. VIP includes a printed one.",
                    "Le pass standard comprend une attestation numérique et le pass VIP une attestation imprimée.",
                  ),
                ],
                [
                  t(
                    "How do I join the community?",
                    "Comment rejoindre la communauté ?",
                  ),
                  details,
                ],
              ].map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  {a}
                </details>
              ))}
            </section>
          </>
        )}
        <footer>
          <a className="mr-6" href={PANACHE_SUPPORT_WHATSAPP_HREF}>
            WhatsApp
          </a>
          <Link to="/cyes/contact">
            {t("Ticket support", "Aide billetterie")} →
          </Link>
        </footer>
      </main>
    </div>
  );
}
export function Manager() {
  const [key, set] = useState(""),
    [settings, edit] = useState<Settings>(),
    [counts, show] = useState([]),
    [message, say] = useState("");
  async function load(save = false) {
    try {
      const d = await api(
        { action: "manageSummit", settings: save ? settings : undefined },
        key,
      );
      edit(d.event);
      show(d.counts);
      say(
        save ? "Sales settings saved" : "Sales figures and settings refreshed",
      );
    } catch (e) {
      say(e.message);
    }
  }
  return (
    <div className="summit">
      <main>
        <section className="programme-split">
          <div>
            <h1>
              Summit <em>sales</em>
            </h1>
            <p>
              Check payments, update the venue and dates, or close a pass when
              seats run out.
            </p>
          </div>
          <form
            onSubmit={(ev) => {
              ev.preventDefault();
              load();
            }}
          >
            <label>
              Manager key
              <input
                required
                type="password"
                value={key}
                onChange={(ev) => {
                  set(ev.target.value);
                  edit(undefined);
                }}
              />
            </label>
            <button className="go">
              {settings ? "Refresh sales and settings" : "Open Summit sales"}
            </button>
          </form>
        </section>
        {settings && (
          <form
            onSubmit={(ev) => {
              ev.preventDefault();
              load(true);
            }}
          >
            <h2>Pass sales</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left tabular-nums whitespace-nowrap">
                <thead>
                  <tr>
                    {[
                      "Pass",
                      "Paid",
                      "Pending",
                      "Revenue (FCFA)",
                      "Day 3",
                      "Day 4",
                    ].map((label) => (
                      <th key={label} className="py-3 pr-4">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {counts.map((row) => (
                    <tr className="border-t" key={row.tier}>
                      <th className="py-3 pr-4">{row.tier}</th>
                      <td>{row.paid}</td>
                      <td>{row.pending}</td>
                      <td>{Number(row.revenue).toLocaleString("en-GB")}</td>
                      <td>{row.day3}</td>
                      <td>{row.day4}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h2>Sales settings</h2>
            <p>
              Switch from early to late manually in February 2027. Closing sales
              stops new orders. Delegates with pending payments can still finish
              paying at their original price.
            </p>
            {["event_date", "day4", "venue"].map((k, i) => (
              <label key={k}>
                {["Day 3", "Day 4", "Venue"][i]}
                <input
                  type={i === 2 ? "text" : "date"}
                  value={settings[k] || ""}
                  onChange={(ev) => edit({ ...settings, [k]: ev.target.value })}
                />
              </label>
            ))}
            <label>
              Registration
              <select
                value={settings.phase}
                onChange={(ev) => edit({ ...settings, phase: ev.target.value })}
              >
                {["upcoming", "early", "late", "closed"].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            {tiers.map((k) => (
              <label key={k}>
                <input
                  type="checkbox"
                  checked={settings.closed_tiers.includes(k)}
                  onChange={(ev) =>
                    edit({
                      ...settings,
                      closed_tiers: ev.target.checked
                        ? [...settings.closed_tiers, k]
                        : settings.closed_tiers.filter((v) => v !== k),
                    })
                  }
                />{" "}
                Stop selling {k === "vip" ? "VIP" : "Regular"} passes
              </label>
            ))}
            <button className="go">Save changes</button>
          </form>
        )}
        <p role="status">{message}</p>
      </main>
    </div>
  );
}
