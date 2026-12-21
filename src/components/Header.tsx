import { Link, NavLink, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { Home, Menu, X } from "lucide-react";
import type { CiyesLang } from "@/lib/ciyes-home-content";
import { SummitNav } from "./cyes/SummitNav";
import { LiquidNav, MoreLinks } from "./LiquidNav";

const primary = [
  ["Overview", "/panache-expo"],
  ["Panache 360", "/panache-expo/panache-360"],
  ["Runway Show", "/panache-expo/panache-fashion-night"],
];
const more = [
  ["Miss Panache", "/panache-expo/miss-panache"],
  ["Exhibition Stands", "/panache-expo/exhibition-stands"],
  ["Charity Night", "/panache-expo/charity-night"],
  ["Panache D’or", "/panache-expo/panache-dor"],
  ["D’or tickets", "/panache-expo/panache-dor/tickets"],
  ["D’or nominees", "/panache-expo/panache-dor/vote"],
  ["D’or leaderboard", "/panache-expo/panache-dor/leaderboard"],
  ["Nominations", "/panache-expo/nominations"],
  ["Workshops", "/panache-expo/workshops"],
  ["Contact", "/panache-expo/contact"],
  ["CIYES Summit", "/cyes"],
  ["CIYES app", "/"],
];

export function Header({ onChange }: { onChange?: (lang: CiyesLang) => void }) {
  const { pathname } = useLocation();
  if (pathname.startsWith("/cyes")) return <SummitNav onChange={onChange} />;
  return <PanacheNav key={pathname} cover={pathname === "/panache-expo"} />;
}

function PanacheNav({ cover }: { cover: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    const sync = () => {
      const y = window.scrollY;
      track.current?.style.setProperty(
        "--expo-nav-scroll-progress",
        String(Math.min(1, Math.max(0, y / 260))),
      );
      if (y >= 220) setCollapsed(true);
      else if (y <= 24) setCollapsed(false);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);
  return (
    <header className={cover ? "" : "h-16 md:h-24"}>
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-end px-4 py-3 md:py-6"
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            setOpen(false);
            toggle.current?.focus();
          }
        }}
      >
        <div
          ref={track}
          className="hidden w-full justify-end md:flex [container-type:inline-size]"
        >
          <LiquidNav
            label="Panache Expo"
            className="expo-nav pointer-events-auto"
          >
            {primary.map(([name, to]) => (
              <NavLink key={to} end to={to} className="liquid-nav__item">
                {name}
              </NavLink>
            ))}
            <MoreLinks links={more} />
            <span className="liquid-nav__home" aria-hidden={collapsed}>
              <span className="overflow-hidden">
                <Link
                  to="/foundation"
                  tabIndex={collapsed ? -1 : 0}
                  className="nav-secondary"
                >
                  Home
                </Link>
              </span>
            </span>
            <Link to="/panache-expo/register" className="liquid-nav__cta">
              Register
            </Link>
          </LiquidNav>
        </div>
        <button
          ref={toggle}
          type="button"
          className="nav-toggle pointer-events-auto md:hidden"
          aria-label="Toggle menu"
          aria-controls="expo-menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
        {open && (
          <nav
            id="expo-menu"
            aria-label="Panache Expo"
            className="nav-panel expo-mobile-menu pointer-events-auto absolute inset-x-4 top-full grid max-h-[calc(100dvh-5rem)] overflow-auto p-4 md:hidden"
            onClick={(e) => {
              if ((e.target as Element).closest("a")) setOpen(false);
            }}
          >
            <Link
              to="/foundation"
              className="flex items-center gap-2 px-3 py-3"
            >
              <Home size={16} />
              Homepage
            </Link>
            <p className="border-t px-3 py-2 text-sm text-ink/60">
              Panache Expo
            </p>
            {[...primary, ...more].map(([name, to]) => (
              <NavLink key={to} to={to} end className="mobile-nav-link">
                {name}
              </NavLink>
            ))}
            <Link className="liquid-nav__cta mt-2" to="/panache-expo/register">
              Register
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
