import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LiquidNav } from "./LiquidNav";
import { Heart, Languages, Menu, X } from "lucide-react";
import ciyesMark from "@/assets/ciyes-mark.svg";
import { CIYES_NAV_CONTENT } from "@/lib/ciyes-donate-content";
import type { CiyesLang } from "@/lib/ciyes-home-content";

// Site navbar for the CIYES app homepage and the donation pages: a sticky glass bar.
// On phones the links fold into a menu; the Donate button always stays in the bar.

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary";

type Props = { lang: CiyesLang; onSwitchLang: () => void };

export const SiteNav = ({ lang, onSwitchLang }: Props) => {
  const t = CIYES_NAV_CONTENT[lang];
  const location = useLocation();
  const navigate = useNavigate();
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [location.pathname, location.hash]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // "/#features" style links: scroll in place on the homepage, otherwise go home and let the
  // homepage scroll to the hash once it has mounted.
  const onHashLink = (event: MouseEvent<HTMLAnchorElement>, to: string) => {
    const [path, hash] = to.split("#");
    if (!hash) return;
    event.preventDefault();
    setOpen(false);
    const onHome = location.pathname === (path || "/") || (path === "/" && location.pathname === "/waitlist");
    if (onHome) {
      document.getElementById(hash)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
      window.history.replaceState(null, "", `${location.pathname}${location.search}#${hash}`);
    } else {
      navigate(`${path || "/"}${location.search}#${hash}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-lg">
      <div className="mx-auto flex h-16 md:h-20 max-w-full items-center justify-between gap-2 px-2 sm:px-8 lg:px-12">
        <Link to="/" className={`flex shrink-0 items-center gap-1.5 sm:gap-2.5 rounded-xl ${focusRing}`} aria-label={t.home}>
          <img src={ciyesMark} alt="" className="h-8 w-auto sm:h-9" />
          <span className="font-sans text-lg font-semibold leading-none tracking-[-0.04em] text-ink">CIYES</span>
        </Link>

        <div className="hidden xl:block">
          <LiquidNav label={t.home}>
            {t.links.map(({label,to}) => (
              <Link key={to} to={to} onClick={(e) => onHashLink(e, to)}
                aria-current={location.pathname === to ? "page" : undefined}
                className="liquid-nav__item">{label}</Link>
            ))}
          </LiquidNav>
        </div>
        <div className="flex items-center gap-1 md:gap-2">
          <button
            type="button"
            onClick={onSwitchLang}
            className={`nav-secondary ${focusRing}`}
            aria-label={lang === "en" ? "Passer en français" : "Switch to English"}
          >
            <Languages className="h-4 w-4 max-[380px]:hidden" aria-hidden="true" />
            {t.switchTo}
          </button>
          <Link
            to="/#waitlist"
            onClick={(e) => onHashLink(e, "/#waitlist")}
            className={`liquid-nav__cta max-md:!hidden ${focusRing}`}
          >
            {t.waitlist}
          </Link>
          <Link
            to="/donate"
            className={`nav-secondary ${focusRing}`}
          >
            <Heart className="h-4 w-4 max-[380px]:hidden" aria-hidden="true" />
            {t.donate}
          </Link>
          <button
            type="button"
            ref={toggle}
            onClick={() => setOpen((v) => !v)}
            className={`nav-toggle xl:hidden ${focusRing}`}
            aria-expanded={open}
            aria-controls="site-nav-menu"
            aria-label={open ? t.close : t.menu}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="site-nav-menu" className="nav-panel absolute inset-x-3 max-h-[calc(100dvh-6rem)] overflow-auto p-4 xl:hidden">
          <ul className="grid">
            {t.links.map((link) => (
              <li key={link.to}>
                <Link
                  aria-current={location.pathname === link.to ? "page" : undefined}
                  to={link.to}
                  onClick={(e) => onHashLink(e, link.to)}
                  className={`mobile-nav-link ${focusRing}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            to="/#waitlist"
            onClick={(e) => onHashLink(e, "/#waitlist")}
            className={`liquid-nav__cta mt-3 w-full md:!hidden ${focusRing}`}
          >
            {t.waitlist}
          </Link>
        </div>
      ) : null}
    </header>
  );
};

export default SiteNav;
