import { InkText } from "@/components/InkText";
import { summitLocation } from "../../shared/summit";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useToast } from "@/hooks/use-toast";
import { detectCiyesLang } from "@/lib/ciyes-home-content";
import {
  PANACHE_SUPPORT_WHATSAPP_HREF,
  PANACHE_SUPPORT_WHATSAPP_NUMBER,
} from "@/lib/registration-links";
import { ArrowUpRight } from "lucide-react";

import { ciyesEmail, ciyesNumber, ciyesWhatsApp } from "../../shared/support.js";

export const ContactPage = () => {
  const { toast } = useToast();
  const cyes = useLocation().pathname.startsWith("/cyes");
  const email = cyes ? ciyesEmail : "thepanacheexpo@gmail.com";
  const [lang, setLang] = useState(detectCiyesLang);
  const t = (en: string, fr: string) => (cyes && lang === "fr" ? fr : en);
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = encodeURIComponent(
      `${cyes ? "CIYES" : "Panache Expo"} Contact Form: ${data.get("subject")}`,
    );
    const body = encodeURIComponent(
      `Name: ${data.get("name")}\nEmail: ${data.get("email")}\n\n${data.get("message")}`,
    );
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    toast({
      title: t("Message prepared", "Brouillon prêt"),
      description: t(
        "Send the draft in your email app to complete your enquiry.",
        "Envoyez le brouillon depuis votre messagerie.",
      ),
    });
  }
  return (
    <div className="calm-site bg-[#fcfcf9]">
      <Header onChange={setLang} />
      <main>
        <section
          data-editorial=""
          className="mx-auto grid w-[88%] max-w-[1120px] items-start gap-9 py-12 md:grid-cols-[.88fr_1.12fr] md:gap-16 md:py-20"
        >
          <div>
            <h1 className="text-[clamp(2.75rem,5.4vw,5rem)] font-semibold leading-none tracking-[-.04em]">
              {t("Contact", "Contacter")}
              <br />
              <em className="font-display font-medium text-primary">
                {cyes ? "CIYES" : "Panache Expo"}
              </em>
            </h1>
            <InkText
              intro
              className="my-6 max-w-sm text-lg leading-snug text-ink/80 md:text-xl"
            >
              {cyes
                ? t(
                    "Ask the team about speakers, tickets or award nominations.",
                    "Posez vos questions sur les intervenants, les billets ou les candidatures.",
                  )
                : "Ask our team about the Expo, registration or the Panache D’or Awards."}
            </InkText>
            <address className="not-italic flex flex-col items-start gap-3 border-t pt-6 text-base break-all">
              <span>{cyes ? summitLocation[lang] : "Buea, Cameroon"}</span>
              <a className="underline" href={"mailto:" + email}>
                {email}
              </a>
              <a href={cyes ? ciyesWhatsApp : PANACHE_SUPPORT_WHATSAPP_HREF}>
                WhatsApp {cyes ? ciyesNumber : PANACHE_SUPPORT_WHATSAPP_NUMBER}
              </a>
              <Link
                className="font-medium text-primary hover:underline"
                to={cyes ? "/cyes/tickets" : "/panache-expo/register"}
              >
                {cyes
                  ? t("Summit tickets", "Billets du sommet")
                  : "Register for an event"}
              </Link>
            </address>
          </div>
          <form className="entry-form space-y-5" onSubmit={submit}>
            <label>
              {t("Full name", "Nom complet")}
              <input name="name" autoComplete="name" required />
            </label>
            <label>
              {t("Email", "Adresse e-mail")}
              <input type="email" name="email" autoComplete="email" required />
            </label>
            <label>
              {t("Subject", "Objet")}
              <input name="subject" required />
            </label>
            <label>
              {t("Message", "Message")}
              <textarea name="message" rows={3} required />
            </label>
            <p className="text-sm text-ink/75">
              {t(
                "Your email app will open with a draft. Send it there to reach the team.",
                "Votre messagerie ouvrira un brouillon. Envoyez-le pour joindre l’équipe.",
              )}
            </p>
            <button className="inline-flex items-center gap-3 rounded-full bg-primary px-6 py-4 font-medium text-white hover:bg-primary/90">
              {t("Open email draft", "Préparer le courriel")}{" "}
              <ArrowUpRight size={19} aria-hidden />
            </button>
          </form>
        </section>
        {cyes && (
          <>
            <section className="programme programme-split border-t">
              <h2 className="web-heading">
                {t("Find the right", "Trouver le bon")}{" "}
                <em>{t("form", "formulaire")}</em>
              </h2>
              <div data-sequence="">
                {[
                  [
                    "register",
                    t(
                      "Compare ways to participate",
                      "Choisir comment participer",
                    ),
                  ],
                  [
                    "workshop",
                    t("Apply to lead a workshop", "Proposer un atelier"),
                  ],
                  [
                    "nominations",
                    t(
                      "Browse the award categories",
                      "Consulter les catégories de prix",
                    ),
                  ],
                ].map(([path, label]) => (
                  <Link
                    className="programme-row"
                    key={path}
                    to={"/cyes/" + path}
                  >
                    {label}
                    <ArrowUpRight size={20} />
                  </Link>
                ))}
              </div>
            </section>
            <section className="programme programme-split border-t">
              <h2 className="web-heading">
                {t("Payment or", "Paiement ou")}{" "}
                <em>{t("ticket issue?", "billet manquant ?")}</em>
              </h2>
              <div className="text-lg space-y-4">
                <p>
                  {t(
                    "Tell us what you registered for, when you paid and the reference on your receipt. Keep your Mobile Money PIN and one-time codes private.",
                    "Indiquez le programme, la date du paiement et la référence du reçu. Ne communiquez jamais votre code PIN Mobile Money ni vos codes à usage unique.",
                  )}
                </p>
                <a
                  href={cyes ? ciyesWhatsApp : PANACHE_SUPPORT_WHATSAPP_HREF}
                  className="programme-link"
                >
                  {t("Get help on WhatsApp", "Obtenir de l’aide sur WhatsApp")}{" "}
                  <ArrowUpRight size={18} />
                </a>
              </div>
            </section>
          </>
        )}
      </main>
      <Footer variant={cyes ? "cyes" : "panache"} />
    </div>
  );
};
