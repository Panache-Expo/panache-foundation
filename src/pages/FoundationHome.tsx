import { InkText } from "@/components/InkText";
import { Link } from "react-router-dom";
import { ArrowRight, MessageCircle } from "lucide-react";

import { Footer } from "@/components/Footer";
import {
  PANACHE_SUPPORT_WHATSAPP_HREF,
  PANACHE_SUPPORT_WHATSAPP_NUMBER,
} from "@/lib/registration-links";
import foundationLogo from "@/assets/foundationlogo.jpeg";
import makeup from "@/assets/mediliv/Makeup.webp";
import summit from "@/assets/CYES.jpeg";
import kovrLogo from "@/assets/sponsors/kovr-cosmetics.svg";
import kemLogo from "@/assets/sponsors/kem-logo-blanc.png";

const flagshipEvents = [
  {
    title: "Panache Expo",
    image: makeup,
    description:
      "Explore workshops, runway collections and beauty competitions.",
    to: "/panache-expo",
    ctaLabel: "Explore Panache Expo",
  },
  {
    title: "CIYES Summit & Awards",
    image: summit,
    description: "Meet mentors, pitch a business or nominate a founder.",
    to: "/cyes",
    ctaLabel: "Explore the Summit",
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
        <section className="programme text-left">
          <img
            src={foundationLogo}
            className="w-40 h-16 object-contain mb-8 mix-blend-multiply"
            alt="Panache Foundation"
          />
          <h1 className="review-title">
            Panache Expo <em>Foundation</em>
          </h1>
          <InkText intro className="programme-copy !max-w-none">
            We bring beauty professionals, designers and young entrepreneurs
            together across Cameroon.
          </InkText>
          <div className="mt-10 grid md:grid-cols-2 gap-9" data-sequence="">
            {flagshipEvents.map((event) => (
              <Link key={event.to} to={event.to} className="group">
                <div className="overflow-hidden rounded-2xl">
                  <img
                    src={event.image}
                    alt=""
                    className="aspect-[1.64] object-cover w-full motion-safe:transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <h2 className="mt-5 text-3xl font-medium tracking-tight">
                  {event.title}
                </h2>
                <p className="mt-3 text-lg">{event.description}</p>
                <span className="programme-link">
                  {event.ctaLabel}
                  <ArrowRight size={19} />
                </span>
              </Link>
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
