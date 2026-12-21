import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(SplitText, ScrollTrigger);

export function InkText({
  children,
  className,
  intro = false,
}: {
  children: string;
  className?: string;
  intro?: boolean;
}) {
  const ref = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const paragraph = ref.current!;
      const { chars } = SplitText.create(paragraph, {
        type: "words,chars",
        tag: "span",
      });

      // Opening copy must finish even when the visitor never scrolls.
      gsap.from(chars, {
        opacity: intro ? 0.38 : 0.12,
        y: intro ? 9 : 16,
        duration: intro ? 0.26 : 0.06,
        stagger: { amount: intro ? 0.52 : 1 },
        ease: "power2.out",
        scrollTrigger: intro
          ? { trigger: paragraph, start: "top 99%", once: true }
          : {
              trigger: paragraph,
              start: "top 94%",
              end: "bottom 66%",
              scrub: 0.16,
            },
      });
    });
    return () => media.revert();
  }, [children, intro]);

  return (
    <p
      key={children}
      ref={ref}
      data-ink={intro ? "intro" : "scroll"}
      className={className}
    >
      {children}
    </p>
  );
}
