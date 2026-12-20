import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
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
        <NavLink end to="/cyes">{t("Summit overview", "Sommet")}</NavLink>
        <NavLink end to="/cyes/tickets">{t("Tickets", "Billets")}</NavLink>
        <NavLink end to="/cyes/leaderboard">
          {t("2026 results", "Résultats 2026")}
        </NavLink>
        <NavLink end to="/cyes/contact">Contact</NavLink>
        <details className="relative">
          <summary className="cursor-pointer">{t("More", "Plus")}</summary>
          <div className="absolute right-0 top-full z-50 grid min-w-48 gap-4 rounded-xl border bg-white p-5 shadow-lg">
            <NavLink end to="/cyes/vote">{t("2026 voting", "Votes 2026")}</NavLink>
            <NavLink end to="/cyes/nominations">{t("Nominations", "Candidatures")}</NavLink>
            <NavLink end to="/cyes/pitch-competition">
              {t("Pitch competition", "Concours de pitch")}
            </NavLink>
            <NavLink end to="/">{t("CIYES app", "Appli CIYES")}</NavLink>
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
