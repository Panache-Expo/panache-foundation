import { InkText } from "@/components/InkText";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Check, ArrowRight } from "lucide-react";
import { detectCiyesLang } from "@/lib/ciyes-home-content";
import { Header } from "@/components/Header";
import photo from "@/assets/CYES.jpeg";
import { tiers, prices, summit, available } from "../../shared/summit";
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
  const txRef = query.get("tx_ref");
  useEffect(() => {
    if (archive) return;
    let live = true;
    update(undefined);
    fail(false);
    pick("");
    api(
      verify
        ? {
            action: "verifyTicketPayment",
            txRef,
            reference: query.get("reference"),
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
  }, [archive, verify, txRef]);
  const e: Settings = data?.event || empty;
  const ticket = data?.ticket;
  const title = (k) =>
    k === "vip"
      ? t("VIP Delegate Pass", "Pass VIP")
      : t("Regular Delegate Pass", "Pass standard");
  const price = (n) =>
    Number(n).toLocaleString(fr ? "fr-FR" : "en-US") + " FCFA";
  const details = t(
    "Panache will send your delegate flyer and community invitation separately.",
    "Panache vous enverra votre visuel et votre invitation à la communauté séparément.",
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
    : t("Dates and venue to be confirmed", "Dates et lieu à confirmer");
  const amount = available(e, selected);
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
          <>
            <h1>2026 Awards Night</h1>
            <p>
              {t(
                "Ticket sales ended. Your original email contains your ticket and download link.",
                "La billetterie est fermée. Retrouvez votre billet et son lien de téléchargement dans votre e-mail de confirmation.",
              )}
            </p>
            <Link className="go" to="/cyes/tickets">
              CIYES Summit 2027 →
            </Link>
          </>
        ) : verify ? (
          <>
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
            <p>{txRef}</p>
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
                    : t(
                        "Dates and venue to be confirmed",
                        "Dates et lieu à confirmer",
                      )}
                </p>
                <img width="210" alt="QR" src={ticket.qr_image_data_url} />
                {ticket.ticket_code}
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
              <>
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
              </>
            )}
          </>
        ) : (
          <>
            <section className="intro">
              <div>
                <h1>
                  CIYES <em>Summit</em> 2027
                </h1>
                <p>
                  <strong>
                    {t(
                      "Be part of 1,000+ young leaders, professionals, entrepreneurs and innovators.",
                      "Rejoignez plus de 1 000 jeunes leaders, professionnels, entrepreneurs et innovateurs.",
                    )}
                  </strong>
                </p>
                <InkText intro>
                  {t(
                    "Connect with people shaping leadership, technology, agriculture, entrepreneurship and sustainable development across Cameroon and Africa.",
                    "Rencontrez celles et ceux qui font avancer le leadership, la technologie, l’agriculture, l’entrepreneuriat et le développement durable au Cameroun et en Afrique.",
                  )}
                </InkText>
                <strong>{dates}</strong>
              </div>
              <img src={photo} alt="CIYES" />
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
                      early: t("Early registration", "Inscription anticipée"),
                      late: t("Late registration", "Inscription tardive"),
                    }[e.phase]
                  }
                </strong>
              )}
            </div>
            {error && !selected && (
              <p role="alert">
                {t(
                  "Registration status unavailable. Please reload.",
                  "Statut indisponible. Actualisez la page.",
                )}
              </p>
            )}
            <div className="passes" data-sequence="">
              {tiers.map((k) => {
                const vip = k === "vip",
                  active = available(e, k);
                return (
                  <article key={k} className={vip ? "vip" : ""}>
                    <h3>{title(k)}</h3>
                    <div className="rates">
                      {["early", "late"].map((phase) => (
                        <div
                          key={phase}
                          className={e.phase === phase ? "current" : ""}
                        >
                          {phase === "early"
                            ? t("Early registration", "Inscription anticipée")
                            : t("Late registration", "Inscription tardive")}
                          <b>{price(prices[k][phase])}</b>
                        </div>
                      ))}
                    </div>
                    <ul>
                      {[
                        t(
                          "Day 3 workshops and Day 4 summit",
                          "Ateliers du jour 3 et sommet du jour 4",
                        ),
                        t(
                          "Delegate community before and after the event",
                          "Communauté des délégués avant et après l’événement",
                        ),
                        ...(vip
                          ? [
                              t(
                                "Access to the Cultural & Awards Night",
                                "Accès à la soirée culturelle et de remise des prix",
                              ),
                              t(
                                "Priority check-in and fast entry",
                                "Accueil et entrée prioritaires",
                              ),
                              t(
                                "Reserved front-row seating",
                                "Place réservée au premier rang",
                              ),
                              t(
                                "VIP refreshments area",
                                "Espace de rafraîchissements VIP",
                              ),
                              t(
                                "Exclusive CIYES souvenirs",
                                "Souvenirs exclusifs CIYES",
                              ),
                              t(
                                "Printed certificate of participation",
                                "Attestation de participation imprimée",
                              ),
                            ]
                          : [
                              t(
                                "Digital certificate of participation",
                                "Attestation de participation numérique",
                              ),
                              t("Refreshments", "Rafraîchissements"),
                            ]),
                        t(
                          "Official CIYES 2027 " +
                            (vip ? "VIP" : "Regular") +
                            " delegate flyer",
                          "Visuel officiel CIYES 2027 du délégué " +
                            (vip ? "VIP" : "standard"),
                        ),
                      ].map((line) => (
                        <li key={line}>
                          <Check size={17} />
                          {line}
                        </li>
                      ))}
                    </ul>
                    {active && data?.payment?.payments_configured ? (
                      <button
                        className="go"
                        disabled={busy}
                        onClick={() => {
                          pick(k);
                          fail(false);
                          requestAnimationFrame(() =>
                            document.getElementById("delegate")?.focus(),
                          );
                        }}
                      >
                        {t("Choose ", "Choisir ") + title(k)}
                        <ArrowRight size={18} />
                      </button>
                    ) : (
                      <strong>
                        {e.closed_tiers.includes(k)
                          ? t("Sold out", "Complet")
                          : active
                            ? t("Payment unavailable", "Paiement indisponible")
                            : ""}
                      </strong>
                    )}
                  </article>
                );
              })}
            </div>
            {!!amount && (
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
                <h2>{title(selected)}</h2>
                <strong>{dates}</strong>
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
            )}
            <section className="faq">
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
          <a className="mr-6" href="https://wa.me/237674230406">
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
        <h1>Summit sales</h1>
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
          <button className="go">Refresh sales and settings</button>
        </form>
        {settings && (
          <form
            onSubmit={(ev) => {
              ev.preventDefault();
              load(true);
            }}
          >
            <p>
              Closing sales stops new orders. Delegates with pending payments
              can still finish paying at their original price.
            </p>
            {counts.map((row) => (
              <p key={row.tier}>
                <b>{row.tier}</b> · {row.paid} paid · {row.pending} pending ·{" "}
                {row.revenue} FCFA · Day 3: {row.day3} · Day 4: {row.day4}
              </p>
            ))}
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
