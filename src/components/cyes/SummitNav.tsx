import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, ChevronDown } from "lucide-react";
import {
  detectCiyesLang,
  saveCiyesLang,
  type CiyesLang,
} from "@/lib/ciyes-home-content";
import { LiquidNav, MoreLinks } from "../LiquidNav";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "../ui/accordion";
import { useIsMobile } from "@/hooks/use-mobile";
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
  const { pathname } = useLocation();
  const mobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const groups = [
    {
      label: t("Participate", "Participer"),
      links: [
        [t("Registration guide", "Guide d’inscription"), "/cyes/register"],
        ["AgriHack 2027", "/cyes/hackathon"],
        [t("Business pitch", "Concours de pitch"), "/cyes/pitch-competition"],
        [t("Exhibition stands", "Stands d’exposition"), "/cyes/exhibition-stands"],
        [t("Lead a workshop", "Animer un atelier"), "/cyes/workshop"],
        [
          t("Ambassadors & volunteers", "Ambassadeurs et bénévoles"),
          "/cyes/ambassadors",
        ],
      ],
    },
    {
      label: t("Awards", "Prix"),
      links: [
        [t("2027 nominations", "Candidatures 2027"), "/cyes/nominations"],
        [t("2026 results", "Résultats 2026"), "/cyes/leaderboard"],
        [t("2026 voting", "Votes 2026"), "/cyes/vote"],
        [t("2026 Awards Night", "Soirée 2026"), "/cyes/awards-night/2026"],
      ],
    },
  ];
  const network = [
    [t("CIYES app", "Appli CIYES"), "/"],
    [t("Foundation", "Fondation"), "/foundation"],
    ["Panache Expo", "/panache-expo"],
  ];
  const label = t("Summit navigation", "Navigation du sommet");
  const links = (items: string[][]) =>
    items.map(([name, to]) => (
      <NavLink
        key={to}
        end
        to={to}
        className="mobile-nav-link"
        onClick={() => setOpen(false)}
      >
        {name}
      </NavLink>
    ));
  const active = groups.find((g) => g.links.some(([, to]) => pathname === to));
  return (
    <header className="ciyes-nav">
      <div className="flex items-center">
        <Link
          to="/cyes"
          className="flex items-center gap-1.5 text-lg tracking-tight font-semibold"
        >
          <img width={mobile ? 29 : 36} alt="" src={mark} />
          CIYES
        </Link>
        {!mobile && (
          <Popover key={pathname}>
            <PopoverTrigger
              className="p-2 hover:text-primary"
              aria-label={t("Other Panache sites", "Autres sites Panache")}
            >
              <ChevronDown size={16} />
            </PopoverTrigger>
            <PopoverContent align="start" className="nav-panel w-52 p-2">
              {links(network)}
            </PopoverContent>
          </Popover>
        )}
      </div>
      {!mobile && (
        <LiquidNav label={label}>
          <NavLink className="liquid-nav__item" end to="/cyes">
            {t("Summit", "Sommet")}
          </NavLink>
          {groups.map((g) => (
            <MoreLinks key={g.label} {...g} />
          ))}
          <NavLink className="liquid-nav__item" end to="/cyes/contact">
            Contact
          </NavLink>
        </LiquidNav>
      )}
      <div className="flex items-center gap-1 md:gap-2">
        <button
          className="nav-secondary"
          aria-label={t("Français", "English")}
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
          {mobile ? t("FR", "EN") : t("Français", "English")}
        </button>
        <NavLink to="/cyes/tickets" className="liquid-nav__cta">
          {mobile ? t("Tickets", "Billets") : t("Get tickets", "Billetterie")}
        </NavLink>
        {mobile && (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger className="nav-toggle" aria-label={label}>
              {open ? <X size={21} /> : <Menu size={21} />}
            </PopoverTrigger>
            <PopoverContent
              align="end"
              sideOffset={12}
              className="nav-panel w-[min(92vw,400px)] max-h-[78dvh] overflow-y-auto p-3"
            >
              <nav aria-label={label}>
                {links([[t("Summit overview", "Le sommet"), "/cyes"]])}
                <Accordion
                  type="single"
                  collapsible
                  defaultValue={active?.label ?? groups[0].label}
                >
                  {groups.map((g) => (
                    <AccordionItem key={g.label} value={g.label}>
                      <AccordionTrigger className="px-3 py-3 font-semibold">
                        {g.label}
                      </AccordionTrigger>
                      <AccordionContent className="pl-3">
                        {links(g.links)}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
                {links([["Contact", "/cyes/contact"]])}
                <div className="border-t pt-2 text-sm text-ink/70">
                  {links(network)}
                </div>
              </nav>
            </PopoverContent>
          </Popover>
        )}
      </div>
    </header>
  );
}
