import { useLayoutEffect, useRef, type ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function MoreLinks({
  links,
  label = "More",
  tabIndex,
}: {
  links: string[][];
  label?: string;
  tabIndex?: number;
}) {
  const { pathname } = useLocation();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="liquid-nav__item"
        tabIndex={tabIndex}
        data-active={links.some(([, to]) => to === pathname)}
      >
        {label} <ChevronDown size={15} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="nav-panel max-h-[65dvh] overflow-y-auto p-2"
      >
        {links.map(([name, to]) => (
          <DropdownMenuItem key={to} asChild>
            <NavLink
              end
              to={to}
              className="cursor-pointer rounded-xl px-4 py-2 font-sans font-medium focus:bg-primary/10 focus:text-primary aria-[current=page]:text-primary"
            >
              {name}
            </NavLink>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function LiquidNav({
  children,
  label,
  className = "",
}: {
  children: ReactNode;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    const nav = ref.current!;
    const update = () => {
      const item =
        nav.querySelector<HTMLElement>(".liquid-nav__item:hover") ??
        nav.querySelector<HTMLElement>(
          ".liquid-nav__item:is(:focus-visible, [data-state=open])",
        ) ??
        nav.querySelector<HTMLElement>(
          ".liquid-nav__item:is([aria-current=page], [data-active=true])",
        );
      nav.dataset.ready = String(!!item);
      if (!item) return;
      nav.style.setProperty("--liquid-nav-x", item.offsetLeft + "px");
      nav.style.setProperty("--liquid-nav-y", item.offsetTop + "px");
      nav.style.setProperty("--liquid-nav-width", item.offsetWidth + "px");
      nav.style.setProperty("--liquid-nav-height", item.offsetHeight + "px");
    };
    const resize = new ResizeObserver(update);
    resize.observe(nav);
    nav
      .querySelectorAll(".liquid-nav__item")
      .forEach((el) => resize.observe(el));
    const events = ["pointerover", "pointerleave", "focusin", "focusout"];
    events.forEach((name) => nav.addEventListener(name, update));
    update();
    return () => {
      resize.disconnect();
      events.forEach((name) => nav.removeEventListener(name, update));
    };
  }, [pathname]);
  return (
    <nav ref={ref} aria-label={label} className={"liquid-nav " + className}>
      <span className="liquid-nav__indicator" aria-hidden="true" />
      <span className="liquid-nav__filter" aria-hidden="true">
        <svg xmlns="http://www.w3.org/2000/svg" focusable="false">
          <defs>
            <filter
              id="liquid-nav-filter"
              x="-30%"
              y="-70%"
              width="160%"
              height="240%"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.012 0.05"
                numOctaves="2"
                seed="8"
                result="noise"
              />
              <feGaussianBlur
                in="SourceGraphic"
                stdDeviation="6"
                result="blur"
              />
              <feDisplacementMap
                in="blur"
                in2="noise"
                scale="10"
                xChannelSelector="R"
                yChannelSelector="B"
                result="distorted"
              />
              <feColorMatrix
                in="distorted"
                type="matrix"
                values="
                          1 0 0 0 0
                          0 1 0 0 0
                          0 0 1 0 0
                          0 0 0 20 -9"
                result="goo"
              />
              <feBlend in="SourceGraphic" in2="goo" />
            </filter>
          </defs>
        </svg>
      </span>
      {children}
    </nav>
  );
}
