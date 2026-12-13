import { useState } from "react";
import { Link } from "react-router-dom";
import {
  detectCiyesLang,
  saveCiyesLang,
  type CiyesLang,
} from "@/lib/ciyes-home-content";
import mark from "@/assets/ciyes-mark.svg";
import "@/pages/summit.css";
export function SummitNav({
  onChange,
}: {
  onChange?: (lang: CiyesLang) => void;
}) {
  const [language, setLanguage] = useState(detectCiyesLang);
  const fr = language === "fr",
    t = (en: string, f: string) => (fr ? f : en);
  return (
    <header className="ciyes-nav">
      <Link
        to="/cyes"
        className="flex items-center gap-2 text-xl font-semibold"
      >
        <img width="36" alt="" src={mark} />
        CIYES
      </Link>
      <nav>
        <Link to="/cyes">{t("Summit overview", "Sommet")}</Link>
        <Link to="/cyes/tickets">{t("Tickets", "Billets")}</Link>
        <Link to="/cyes/leaderboard">
          {t("2026 results", "Résultats 2026")}
        </Link>
        <Link to="/cyes/contact">Contact</Link>
        <details className="relative">
          <summary className="cursor-pointer">{t("More", "Plus")}</summary>
          <div className="absolute right-0 top-full z-50 grid min-w-48 gap-4 rounded-xl border bg-white p-5 shadow-lg">
            <Link to="/cyes/vote">{t("2026 voting", "Votes 2026")}</Link>
            <Link to="/cyes/nominations">Nominations</Link>
            <Link to="/cyes/pitch-competition">
              {t("Pitch competition", "Concours de pitch")}
            </Link>
            <Link to="/">{t("CIYES app", "Appli CIYES")}</Link>
          </div>
        </details>
      </nav>
      <button
        onClick={() => {
          const next = fr ? "en" : "fr";
          saveCiyesLang(next);
          setLanguage(next);
          onChange?.(next);
          const url = new URL(location.href);
          url.searchParams.set("lang", next);
          history.replaceState(history.state, "", url);
        }}
      >
        {fr ? "English" : "Français"}
      </button>
    </header>
  );
}
