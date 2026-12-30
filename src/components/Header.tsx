import { Link, NavLink, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import type { CiyesLang } from "@/lib/ciyes-home-content";
import { SummitNav } from "./cyes/SummitNav";
import { LiquidNav, MoreLinks } from "./LiquidNav";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

const groups = [
  {
    label: "Programme",
    links: [
      ["Runway Show", "/panache-expo/panache-fashion-night"],
      ["Beauty workshops", "/panache-expo/workshops"],
      ["Exhibition stands", "/panache-expo/exhibition-stands"],
      ["Charity Night", "/panache-expo/charity-night"],
    ],
  },
  {
    label: "Competitions",
    links: [
      ["Panache 360", "/panache-expo/panache-360"],
      ["360 contestants", "/panache-expo/panache-360/vote"],
      ["360 results", "/panache-expo/panache-360/leaderboard"],
      ["Mademoiselle Panache", "/panache-expo/miss-panache"],
      ["Miss Panache contestants", "/panache-expo/miss-panache/vote"],
      ["Miss Panache results", "/panache-expo/miss-panache/leaderboard"],
    ],
  },
  {
    label: "Awards",
    links: [
      ["Panache D’or", "/panache-expo/panache-dor"],
      ["Nominations", "/panache-expo/nominations"],
      ["D’or nominees", "/panache-expo/panache-dor/vote"],
      ["D’or leaderboard", "/panache-expo/panache-dor/leaderboard"],
      ["Awards night tickets", "/panache-expo/panache-dor/tickets"],
    ],
  },
];
const network = [
  ["Panache Foundation", "/foundation"],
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
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const active = groups.find((g) =>
    g.links.some(([, to]) => pathname === to || pathname.startsWith(to + "/")),
  );
  const links = (items: string[][]) =>
    items.map(([name, to]) => (
      <NavLink
        key={to}
        to={to}
        end
        className="mobile-nav-link"
        onClick={() => setOpen(false)}
      >
        {name}
      </NavLink>
    ));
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
    <header className={cover ? "" : "h-16 min-[880px]:h-24"}>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-end px-4 py-3 min-[880px]:py-6">
        <div
          ref={track}
          className="hidden w-full justify-end min-[880px]:flex [container-type:inline-size]"
        >
          <LiquidNav
            label="Panache Expo"
            className="expo-nav pointer-events-auto"
          >
            <NavLink end to="/panache-expo" className="liquid-nav__item">
              Expo
            </NavLink>
            {groups.map((group) => (
              <MoreLinks key={group.label} {...group} />
            ))}
            <NavLink
              end
              to="/panache-expo/contact"
              className="liquid-nav__item"
            >
              Contact
            </NavLink>
            <span className="liquid-nav__home" aria-hidden={collapsed}>
              <span className="overflow-hidden">
                <MoreLinks
                  label="Sites"
                  links={network}
                  tabIndex={collapsed ? -1 : 0}
                />
              </span>
            </span>
            <Link to="/panache-expo/register" className="liquid-nav__cta">
              Register
            </Link>
          </LiquidNav>
        </div>
        <div className="pointer-events-auto flex items-center gap-2 min-[880px]:hidden">
          <Link to="/panache-expo/register" className="liquid-nav__cta">
            Register
          </Link>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              className="nav-toggle"
              aria-label="Panache Expo menu"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </PopoverTrigger>
            <PopoverContent
              align="end"
              sideOffset={12}
              className="nav-panel expo-mobile-menu w-[min(92vw,400px)] max-h-[calc(100dvh-5rem)] overflow-y-auto p-3 min-[880px]:hidden"
            >
              <nav aria-label="Panache Expo">
                {links([["Expo overview", "/panache-expo"]])}
                <Accordion
                  type="single"
                  collapsible
                  defaultValue={active?.label ?? groups[0].label}
                >
                  {groups.map((group) => (
                    <AccordionItem key={group.label} value={group.label}>
                      <AccordionTrigger className="px-3 py-3 font-semibold">
                        {group.label}
                      </AccordionTrigger>
                      <AccordionContent className="pl-3">
                        {links(group.links)}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
                {links([["Contact", "/panache-expo/contact"]])}
                <div className="border-t pt-2 text-sm text-ink/70">
                  {links(network)}
                </div>
              </nav>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </header>
  );
}
