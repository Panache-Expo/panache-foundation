import { InkText } from "@/components/InkText";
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
import turn from "@/assets/mediliv/turn.svg";

const email = "thepanacheexpo@gmail.com";

export const ContactPage = () => {
  const { toast } = useToast();
  const cyes = useLocation().pathname.startsWith("/cyes");
  const [lang, setLang] = useState(detectCiyesLang);
  const t = (en: string, fr: string) => (cyes && lang === "fr" ? fr : en);
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = encodeURIComponent(
      `${cyes ? "CYES" : "Panache Expo"} Contact Form: ${data.get("subject")}`,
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
    <>
      <Header onChange={setLang} />
      <main className="editorial-form">
        <h1>
          {t("Let’s Stay", "Restons en")}{" "}
          <span>{t("Connected", "contact")}</span>
        </h1>
        <InkText intro className="intro">
          {cyes
            ? t(
                "Questions about the Summit, nominations or tickets? Write to our team.",
                "Une question sur le sommet, les candidatures ou les billets ? Écrivez-nous.",
              )
            : "Reach out to the Panache Expo team. We’d love to hear from you."}
        </InkText>
        <form onSubmit={submit}>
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
          <div className="flex gap-3 items-center">
            <img alt="" src={turn} />
            <button className="web-pill">
              {t("Open email draft", "Préparer le courriel")}
            </button>
          </div>
        </form>
        <address className="not-italic mt-24 flex flex-wrap justify-center gap-x-8 gap-y-3">
          <span>{t("Buea, Cameroon", "Buéa, Cameroun")}</span>
          <a className="underline" href={"mailto:" + email}>
            {email}
          </a>
          <a href={PANACHE_SUPPORT_WHATSAPP_HREF}>
            WhatsApp {PANACHE_SUPPORT_WHATSAPP_NUMBER}
          </a>
          <Link
            className="underline"
            to={cyes ? "/cyes/tickets" : "/panache-expo/register"}
          >
            {cyes
              ? t("Summit tickets", "Billets du sommet")
              : "Register for an event"}
          </Link>
        </address>
      </main>
      <Footer variant={cyes ? "cyes" : "panache"} />
    </>
  );
};
