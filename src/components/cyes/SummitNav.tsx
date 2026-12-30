import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  detectCiyesLang,
  saveCiyesLang,
  type CiyesLang,
} from "@/lib/ciyes-home-content";
import { LiquidNav, MoreLinks } from "../LiquidNav";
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
        className="flex items-center gap-2 text-lg tracking-tight font-semibold"
      >
        <img width="36" alt="" src={mark} />
        CIYES
      </Link>
      <LiquidNav label={t("Summit navigation", "Navigation du sommet")}>
        <NavLink className="liquid-nav__item" end to="/cyes">
          {fr ? (
            "Sommet"
          ) : (
            <span>
              Summit<span className="max-[359px]:sr-only"> overview</span>
            </span>
          )}
        </NavLink>
        <NavLink className="liquid-nav__item" end to="/cyes/tickets">
          {t("Tickets", "Billets")}
        </NavLink>
        <NavLink className="liquid-nav__item" end to="/cyes/leaderboard">
          {t("2026 results", "Résultats 2026")}
        </NavLink>
        <NavLink className="liquid-nav__item" end to="/cyes/contact">
          Contact
        </NavLink>
        <MoreLinks
          label={t("More", "Plus")}
          links={[
            ["AgriHack 2027", "/cyes/hackathon"],
            [t("Workshop facilitators", "Animer un atelier"), "/cyes/workshop"],
            [t("Volunteer ambassadors", "Ambassadeurs bénévoles"), "/cyes/ambassadors"],
            [t("2026 voting", "Votes 2026"), "/cyes/vote"],
            [t("Nominations", "Candidatures"), "/cyes/nominations"],
            [
              t("Pitch competition", "Concours de pitch"),
              "/cyes/pitch-competition",
            ],
            [t("CIYES app", "Appli CIYES"), "/"],
            [t("2026 Awards Night", "Soirée 2026"), "/cyes/awards-night/2026"],
            [t("Foundation", "Fondation"), "/foundation"],
            ["Panache Expo", "/panache-expo"],
          ]}
        />
      </LiquidNav>
      <button
        className="nav-secondary"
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
