import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ArrowUpRight } from "lucide-react";
import { PANACHE_SUPPORT_WHATSAPP_HREF } from "@/lib/registration-links";
import barber from "@/assets/mediliv/HairStyling.webp";
import nails from "@/assets/mediliv/NailArt.webp";
import wigs from "@/assets/mediliv/WigInstall.webp";
import lashes from "@/assets/mediliv/Lash.webp";
import makeup from "@/assets/mediliv/Makeup.webp";
import braiding from "@/assets/BraidingWorkshop.jpeg";

const workshops = [
  ["Barbering", "Classic cuts, modern styling and beard shaping", barber],
  ["Nail art", "Gel, extensions and hygiene", nails],
  ["Wig installation", "Fit, lace blending and maintenance", wigs],
  ["Lash extensions", "Classic, volume and hybrid sets and aftercare", lashes],
  ["Makeup", "Colour matching, contouring and bridal looks", makeup],
  ["Braiding", "Protective styles, patterns and scalp care", braiding],
];
export const WorkshopsPage = () => (
  <>
    <Header />
    <main className="programme">
      <div className="flex flex-wrap items-center gap-5 justify-between">
        <h1 className="review-title" data-rise="">
          Beauty <em>workshops</em>
        </h1>
        <a className="programme-cta" href={PANACHE_SUPPORT_WHATSAPP_HREF}>
          Ask about a workshop <ArrowUpRight size={20} />
        </a>
      </div>
      <p className="programme-copy">
        Choose a skill to ask the team about dates and availability on WhatsApp.
      </p>
      <div
        className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7"
        data-sequence=""
      >
        {workshops.map(([name, skills, image]) => (
          <a
            key={name}
            className="group"
            href={
              PANACHE_SUPPORT_WHATSAPP_HREF +
              "?text=" +
              encodeURIComponent(
                "Hello, when is the next " +
                  name +
                  " workshop and are there places available?",
              )
            }
          >
            <div className="rounded-xl overflow-hidden">
              <img
                className="w-full aspect-[1.9] object-cover object-[50%_40%] transition-transform duration-500 motion-safe:group-hover:scale-105"
                alt=""
                src={image}
              />
            </div>
            <h2 className="flex items-center justify-between text-2xl my-2">
              {name}
              <ArrowUpRight className="text-primary" />
            </h2>
            <p className="text-ink/75">{skills}</p>
          </a>
        ))}
      </div>
    </main>
    <Footer />
  </>
);
