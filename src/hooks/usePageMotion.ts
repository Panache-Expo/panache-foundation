import { useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const elements = (selector: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<HTMLElement>(selector));

// Every target starts in its readable, final layout. Enter animations never
// wait for a percentage of a tall form or for another section to finish.
export function usePageMotion(pathname: string) {
  useLayoutEffect(() => {
    if (pathname.startsWith("/admin/") || pathname.includes("dashboard"))
      return;
    const media = gsap.matchMedia();
    media.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 1024px)",
        tall: "(min-height: 650px)",
        pointer: "(hover: hover) and (pointer: fine)",
      },
      ({ conditions }) => {
        if (!conditions?.motion) return;
        const { desktop, tall, pointer } = conditions;
        const amount = desktop ? 24 : 12;
        const ease = "power3.out";

        const rise = (targets: HTMLElement[], trigger: HTMLElement) => {
          const heading = trigger.matches("h1, h2, h3");
          const panel = trigger.hasAttribute("data-hero-panel");
          gsap.from(targets, {
            y: heading ? 34 : panel && desktop ? 42 : amount,
            ...(panel && { scale: 0.98, delay: 0.08 }),
            opacity: heading ? 0.15 : 0.77,
            duration: 0.68,
            ease,
            stagger: 0.065,
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger,
              start: "top 97%",
              once: true,
            },
          });
        };

        const entrances = [
          "[data-rise]",
          "[data-hero-panel]",
          "[data-expo-surface]:not([data-sequence] > *) h2",
          ".web-heading",
          ".expo-heading",
          ".editorial-form h1",
          ".summit-poster h1",
          ".summit .intro h1",
          "[data-expo-hero] h1",
          "[data-scene] h3",
          "[data-editorial] :is(h1, h2)",
          "[data-app-home] h2:not(#waitlist-title)",
        ];
        for (const el of elements(entrances.join(", "))) rise([el], el);

        for (const group of elements("[data-sequence]")) {
          const items = elements(":scope > *", group);
          // A grid may be many screens tall on phones.
          if (group.offsetHeight > window.innerHeight * 0.8) {
            for (const item of items) rise([item], item);
          } else rise(items, group);
        }

        const hero = document.querySelector<HTMLElement>("[data-expo-hero]");
        if (hero) {
          gsap.to(hero.querySelector("img"), {
            yPercent: desktop ? 12 : 5,
            scale: 1.045,
            ease: "none",
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        }
        for (const scene of elements("[data-scene]")) {
          gsap.fromTo(
            scene.querySelector("img"),
            { scale: 1.1, yPercent: -4 },
            {
              scale: 1.1,
              yPercent: 4,
              ease: "none",
              scrollTrigger: {
                trigger: scene,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }

        const photos = elements(".summit-collage img");
        if (photos.length) {
          const heights = [-44, -22, 14, -18, -12, 16, -58, -34];
          gsap.to(photos, {
            y: (i) => heights[i] * (desktop ? 1 : 0.28),
            ease: "none",
            scrollTrigger: {
              trigger: ".summit-poster",
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
          gsap.from(photos, {
            scale: 0.95,
            opacity: 0.76,
            stagger: 0.045,
            duration: 0.78,
            ease,
          });
        }

        for (const group of elements("[data-portraits]")) {
          const cards = elements(":scope > img, :scope > [data-photo]", group);
          if (cards.length)
            gsap.from(cards, {
              y: amount,
              scale: 0.96,
              stagger: 0.065,
              duration: 0.8,
              ease,
              scrollTrigger: { trigger: group, start: "top 92%", once: true },
            });
        }

        for (const title of elements("[data-drift]")) {
          gsap.fromTo(
            title,
            { y: -Number(title.dataset.drift) / 2 },
            {
              y: Number(title.dataset.drift) / 2,
              ease: "none",
              scrollTrigger: {
                trigger: title.parentElement,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }

        const listeners = new AbortController();
        const portraits = elements(".portrait");
        if (desktop && pointer && portraits.length) {
          const fan = gsap.from(portraits, {
            x: (_, el) =>
              el.parentElement.clientWidth / 2 -
              el.offsetLeft -
              el.offsetWidth / 2,
            rotation: 0,
            scale: 0.96,
            duration: 0.86,
            ease,
            stagger: { each: 0.04, from: "center" },
            scrollTrigger: {
              trigger: ".portrait-fan",
              start: "top 89%",
              once: true,
            },
          });
          portraits[0].parentElement!.addEventListener(
            "focusin",
            () => fan.progress(1),
            { once: true, signal: listeners.signal },
          );
        }

        const strip = document.querySelector<HTMLElement>(".award-strip");
        if (strip) {
          const frames = elements("a > div", strip);
          gsap.fromTo(
            frames,
            { scale: desktop ? 0.94 : 0.98 },
            {
              scale: (i) => (desktop && i === 2 ? 1.06 : 1),
              ease: "none",
              scrollTrigger: {
                trigger: strip,
                start: "top bottom",
                end: "center center",
                scrub: 0.25,
              },
            },
          );
          gsap.to(frames[2].querySelector("img"), {
            scale: 1.12,
            ease: "none",
            scrollTrigger: {
              trigger: strip,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          });
        }

        const reel = document.querySelector<HTMLElement>(".expo-reel");
        if (reel && desktop && tall) {
          const panels = elements(".reel-track > article", reel);
          reel.classList.add("is-horizontal");
          const slide = gsap.timeline({
            scrollTrigger: {
              trigger: reel,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
            },
          });
          panels.slice(1).forEach((_, i) =>
            slide.to(
              ".reel-track",
              {
                xPercent: -(i + 1) * 100,
                duration: 1,
                ease: "power1.inOut",
              },
              i * 1.42 + 0.25,
            ),
          );
          slide.to({}, { duration: 0.28 });
          const reelDuration = slide.duration();
          panels.forEach((panel, i) => {
            const start = Math.max(0, (i - 1) * 1.42 + 0.25);
            slide.fromTo(
              elements("img", panel),
              { scale: 1.06, xPercent: -2 },
              {
                scale: 1.06,
                xPercent: 2,
                duration: Math.min(reelDuration, i * 1.42 + 1.25) - start,
                ease: "none",
              },
              start,
            );
          });
        } else if (reel) {
          for (const group of elements(".reel-photos", reel))
            rise(elements("figure", group), group);
        }

        const refresh = gsap
          .delayedCall(0.12, () => ScrollTrigger.refresh())
          .pause();
        const observer =
          typeof ResizeObserver === "undefined"
            ? null
            : new ResizeObserver(() => refresh.restart(true));
        observer?.observe(document.getElementById("root")!);
        return () => {
          listeners.abort();
          observer?.disconnect();
          refresh.kill();
          reel?.classList.remove("is-horizontal");
        };
      },
    );
    return () => media.revert();
  }, [pathname]);
}
