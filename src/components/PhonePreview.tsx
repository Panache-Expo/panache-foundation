import { useEffect, useRef } from "react";
import mark from "@/assets/ciyes-mark.svg";
import type { CiyesLang } from "@/lib/ciyes-home-content";

export function PhonePreview({ lang }: { lang: CiyesLang }) {
  const stage = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const root = stage.current!;
    const image = screen.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let dispose: (() => void) | undefined;
    let active = true;
    const load = async () => {
      dispose?.();
      dispose = undefined;
      if (!motion.matches || !window.WebGL2RenderingContext) return;
      try {
        const [phone] = await Promise.all([
          import("./phoneScene"),
          image.decode(),
        ]);
        if (active && motion.matches && !dispose)
          dispose = phone.showPhone(root, image);
      } catch {
        // The framed feed stays in place when WebGL or the optional chunk is unavailable.
      }
    };
    load();
    motion.addEventListener("change", load);
    return () => {
      active = false;
      motion.removeEventListener("change", load);
      dispose?.();
    };
  }, [lang]);

  return (
    <div ref={stage} className="app-stage">
      <img className="app-emblem" src={mark} alt="" />
      <img
        ref={screen}
        className="app-screen"
        fetchPriority="high"
        width="880"
        height="1912"
        src={`/ciyes/feed-${lang}.webp`}
        alt={
          lang === "fr"
            ? "Aperçu de CIYES sur iPhone 18 Pro Max, avec la boutique Atelier Mboa et un billet du sommet."
            : "CIYES on iPhone 18 Pro Max, showing Atelier Mboa’s offer and a Summit ticket."
        }
      />
    </div>
  );
}
