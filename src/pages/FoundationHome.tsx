import { InkText } from "@/components/InkText";
import { Link } from "react-router-dom";
import { ArrowRight, MessageCircle } from "lucide-react";

import { Footer } from "@/components/Footer";
import {
  PANACHE_SUPPORT_WHATSAPP_HREF,
  PANACHE_SUPPORT_WHATSAPP_NUMBER,
} from "@/lib/registration-links";
import foundationLogo from "@/assets/foundationlogo.jpeg";
import flagshipLeftArt from "@/assets/foundation-flagship-left.svg";
import flagshipRightArt from "@/assets/foundation-flagship-right.svg";
import kovrLogo from "@/assets/sponsors/kovr-cosmetics.svg";
import kemLogo from "@/assets/sponsors/kem-logo-blanc.png";

const flagshipEvents = [
  {
    eyebrow: "Panache",
    title: "EXPO",
    meta: "6th Edition - 2026",
    description:
      "Panache Expo is a charitable organization dedicated to celebrating and advancing the beauty industry through education, recognition, and community empowerment.",
    ctaLabel: "Explore Expo",
    to: "/panache-expo",
  },
  {
    eyebrow: "Panache",
    title: "CYES",
    meta: "Cameroon Youth Entrepreneurial Summit & Awards",
    description:
      "Empowering the next generation of Cameroonian entrepreneurs through mentorship, networking, and recognition of outstanding achievements.",
    ctaLabel: "Explore CYES",
    to: "/cyes",
  },
];

const officialPanacheSponsors = [
  { name: "KOVR Cosmetics", logo: kovrLogo, className: "bg-[#faf6ef]" },
  { name: "KEM", logo: kemLogo, className: "bg-ink" },
];

export default function FoundationHome() {
  return (
    <>
      <main data-editorial="" className="text-center overflow-hidden">
        <section className="web-wash px-6 pt-8 pb-28 md:pb-52">
          <img
            src={foundationLogo}
            className="w-44 h-24 object-contain mx-auto mix-blend-multiply"
            alt="Panache Foundation"
          />
          <h1 className="mt-20 md:mt-44 text-5xl md:text-[4rem] font-bold tracking-tight leading-none">
            Panache Expo <span className="font-display">Foundation</span>
          </h1>
          <InkText
            intro
            className="mx-auto mt-8 max-w-[1050px] text-[clamp(1.5rem,3.2vw,3rem)] font-medium leading-[1.16] tracking-tight"
          >
            Empowering communities through excellence in beauty, fashion, and
            youth entrepreneurship. Choose your path to discover our
            initiatives.
          </InkText>
        </section>
        <section className="relative px-6 py-16 md:py-24">
          <img
            className="absolute left-0 top-1/4 w-[13%] hidden lg:block"
            src={flagshipLeftArt}
            alt=""
          />
          <img
            className="absolute right-0 top-1/4 w-[13%] hidden lg:block"
            src={flagshipRightArt}
            alt=""
          />
          <h2 className="web-heading">
            Our Flagship <span className="font-display">Events</span>
          </h2>
          <div
            data-sequence=""
            className="mx-auto mt-16 grid md:grid-cols-2 gap-14 max-w-3xl"
          >
            {flagshipEvents.map((event) => (
              <article
                data-reveal=""
                key={event.to}
                className="flex flex-col items-center"
              >
                <h3 className="text-6xl font-bold leading-none">
                  <span className="block text-lg">{event.eyebrow}</span>
                  {event.title}
                </h3>
                <p className="mt-4 md:min-h-12 font-semibold">{event.meta}</p>
                <Link className="web-pill mt-6 gap-3" to={event.to}>
                  {event.ctaLabel}
                  <ArrowRight size={17} />
                </Link>
                <p data-detail="" className="mt-5 leading-snug">
                  {event.description}
                </p>
              </article>
            ))}
          </div>
        </section>
        <section className="px-6 py-20 md:py-36">
          <h2 className="web-heading">
            Our <span className="font-display">Mission</span>
          </h2>
          <InkText className="mx-auto mt-8 max-w-[1040px] text-2xl md:text-4xl font-medium leading-tight tracking-tight">
            The Panache Expo Foundation brings beauty professionals, designers
            and young entrepreneurs together across Cameroon. Our workshops
            teach practical skills, our competitions recognise talent and our
            events connect people with mentors and customers.
          </InkText>
          <div className="flex justify-center gap-6 mt-16 mb-6">
            {officialPanacheSponsors.map((s) => (
              <img
                key={s.name}
                className={"h-16 w-32 object-contain p-3 " + s.className}
                src={s.logo}
                alt={s.name}
              />
            ))}
          </div>
          <a
            className="inline-flex items-center gap-2 underline"
            href={PANACHE_SUPPORT_WHATSAPP_HREF}
          >
            <MessageCircle size={18} />
            WhatsApp {PANACHE_SUPPORT_WHATSAPP_NUMBER}
          </a>
        </section>
      </main>
      <Footer />
    </>
  );
}
