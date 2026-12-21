import { InkText } from "@/components/InkText";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { detectCiyesLang } from "@/lib/ciyes-home-content";
import { useState } from "react";
import { Organisers } from "@/components/cyes/Organisers";
import { SponsorsMarquee } from "@/components/SponsorsMarquee";

import { Button } from "@/components/ui/button";
import { CYES_WHATSAPP_CHANNEL_URL } from "@/lib/registration-links";
import victor from "@/assets/victor.png";
import sharon from "@/assets/sharon.jpeg";
import speaker from "@/assets/speaker5.jpeg";
import nana from "@/assets/nana.jpeg";
import yannick from "@/assets/yannick.jpeg";
import makeup from "@/assets/mediliv/Makeup.webp";
import lash from "@/assets/mediliv/Lash.webp";
import nails from "@/assets/mediliv/NailArt.webp";
import bulb from "@/assets/mediliv/bulb.svg";
import sound from "@/assets/mediliv/sound.svg";
import people from "@/assets/mediliv/people.svg";
import check from "@/assets/mediliv/check.svg";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";

const highlights = [
  {
    icon: sound,
    title: "Keynote Sessions",
    frTitle: "Conférences",
    frDescription:
      "Des dirigeants et des entrepreneurs racontent comment ils ont lancé leur activité au Cameroun.",
    description:
      "Direct insight from builders, business leaders, and voices shaping the next generation of enterprise in Cameroon.",
    tint: "bg-[#eff7f2]",
  },
  {
    icon: people,
    title: "Real Networking",
    frTitle: "Rencontres",
    frDescription:
      "Échangez avec des fondateurs, des étudiants, des partenaires et des mentors.",
    description:
      "Founders, students, operators, partners, and mentors in one room with enough structure to create useful connections.",
    tint: "bg-[#eaf3fb]",
  },
  {
    icon: bulb,
    title: "Practical Workshops",
    frTitle: "Ateliers pratiques",
    frDescription:
      "Travaillez sur la croissance et la visibilité de votre entreprise.",
    description:
      "Focused conversations around growth, visibility, digital opportunity, and what it takes to turn ideas into traction.",
    tint: "bg-[#fdf0f2]",
  },
  {
    icon: check,
    title: "Recognition on Stage",
    frTitle: "Remise des prix",
    frDescription:
      "Les prix saluent les jeunes entrepreneurs et leurs contributions à la communauté.",
    description:
      "The summit culminates in awards that spotlight youth entrepreneurship, community leadership, and impact.",
    tint: "bg-[#fff8e8]",
  },
];

const spotlightPhotos = [
  {
    image: victor,
    alt: "Featured speaker portrait",
    className: "left-[18%] top-[7%] z-20 w-[44%] rotate-[-4deg] rounded-[20px]",
  },
  {
    image: yannick,
    alt: "Young entrepreneur portrait",
    className: "left-[60%] top-[20%] z-10 w-[31%] rotate-[6deg] rounded-[20px]",
  },
  {
    image: sharon,
    alt: "Portrait from the Panache community",
    className:
      "left-[31%] top-[60%] z-30 w-[24%] rotate-[-8deg] rounded-[20px]",
  },
  {
    image: nana,
    alt: "Industry leader portrait",
    className: "left-[53%] top-[54%] z-20 w-[35%] rotate-[9deg] rounded-[20px]",
  },
];

const statementCards = [
  {
    number: "01.",
    title: "Innovation",
    frTitle: "Innovation",
    frDescription:
      "Des entrepreneurs présentent leurs solutions à des problèmes concrets au Cameroun.",
    description:
      "Encouraging fresh ideas, bold enterprise, and practical solutions that create value for young Cameroonians.",
    className: "bg-[#f4f8fb]",
  },
  {
    number: "02.",
    title: "Empowerment",
    frTitle: "Autonomie",
    frDescription:
      "Les jeunes créateurs d’entreprise trouvent des mentors et apprennent à développer leur activité.",
    description:
      "Equipping young founders with mentorship, visibility, tools, and confidence to build sustainable ventures.",
    className: "bg-[#e7f5ff]",
  },
  {
    number: "03.",
    title: "Recognition",
    frTitle: "Reconnaissance",
    frDescription:
      "Les prix distinguent les réalisations des jeunes entrepreneurs.",
    description:
      "Celebrating and rewarding outstanding entrepreneurial achievements.",
    className: "bg-[#d8efff]",
  },
];
const aboutCyesDescription =
  "The Cameroon Youth Entrepreneurial Summit & Awards is a flagship initiative dedicated to nurturing entrepreneurial talent, empowering innovation, and celebrating the achievements of young Cameroonian entrepreneurs.";

const CYESPage = () => {
  const [lang, setLang] = useState(detectCiyesLang);
  const fr = lang === "fr";
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Header onChange={setLang} />

      <main data-summit-home="" className="pb-20 pt-2 md:pb-24">
        <div className="web-wash">
          <section className="summit-poster">
            <div className="invitation">
              <div className="flex items-center gap-2 font-semibold">
                <span className="h-4 w-4 rounded-full bg-[#ffb200]" />
                CIYES 2027
              </div>
              <h1>
                Cameroon <span className="text-[#1875d2]">Youth</span>
                <br />
                <span className="font-display text-[#156d3b]">
                  Summit <span className="text-[#cc2129]">&amp;</span>{" "}
                  <span className="text-[#ffb200]">Awards</span>
                </span>
              </h1>
              <p>
                {fr
                  ? "Rencontrez des entrepreneurs du Cameroun, trouvez un mentor et faites connaître votre travail."
                  : "Meet entrepreneurs from across Cameroon, find a mentor and get your work recognised."}
              </p>
              <div className="actions">
                <Link className="web-pill" to="/cyes/tickets">
                  {fr ? "Billets du sommet" : "Summit tickets"}
                </Link>
                <Link
                  className="px-2 py-3 font-medium hover:underline"
                  to="/cyes/nominations"
                >
                  {fr ? "Candidatures 2027" : "2027 nominations"} ↗
                </Link>
              </div>
            </div>
            <div className="summit-collage" aria-hidden="true">
              {[
                victor,
                nana,
                makeup,
                lash,
                speaker,
                yannick,
                nails,
                sharon,
              ].map((src, i) => (
                <img key={i} src={src} alt="" />
              ))}
            </div>
          </section>
        </div>
        <section className="mx-auto max-w-6xl px-6 text-center py-12 md:py-24">
          <h2 data-rise="" className="text-4xl md:text-6xl font-bold">
            {fr ? "À propos de" : "About"}{" "}
            <span className="font-display">CIYES</span>
          </h2>
          <InkText className="mx-auto mt-8 max-w-[1044px] text-xl md:text-4xl font-medium leading-tight">
            {fr
              ? "Le sommet CIYES réunit les jeunes entrepreneurs du Cameroun pour partager leurs expériences et récompenser leurs réalisations."
              : aboutCyesDescription}
          </InkText>
          <p className="mt-6">
            {fr
              ? "Sous le patronage du ministère de la Jeunesse et de l’Éducation civique"
              : "Under the patronage of the Ministry of Youth Affairs and Civic Education"}
          </p>
          <Link
            to="/cyes/awards-night/2026"
            className="mt-4 inline-block underline underline-offset-4"
          >
            {fr
              ? "Soirée de remise des prix 2026 · Buéa"
              : "2026 Awards Night · Buea"}
          </Link>
        </section>
        <section className="mt-16 w-full px-2 md:px-6">
          <div className="space-y-3 px-2 py-2 md:-space-y-4">
            {statementCards.map((card, index) => (
              <article
                data-band=""
                tabIndex={0}
                aria-labelledby={`statement-${index}`}
                key={card.number}
                className={[
                  "relative overflow-hidden px-5 py-5 md:px-[6%] md:py-7",
                  "[clip-path:polygon(0_0,100%_0,98%_100%,2%_100%)]",
                  card.className,
                  index > 0 ? "md:-mt-2" : "",
                ].join(" ")}
              >
                <span className="font-sans text-xl font-medium tracking-[-0.04em] text-ink md:text-2xl">
                  {card.number}
                </span>

                <h3
                  id={`statement-${index}`}
                  data-rise=""
                  className="mt-2 font-sans text-[clamp(2rem,10vw,12.5rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-ink"
                >
                  {fr ? card.frTitle : card.title}
                </h3>

                <div className="statement-detail">
                  <div className="overflow-hidden">
                    <p className="pt-5 max-w-[28rem] font-sans text-base leading-relaxed text-ink/72 md:ml-auto md:text-right">
                      <span className="mr-2 align-top text-lg text-ink">↳</span>
                      {fr ? card.frDescription : card.description}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-20 max-w-[90rem] px-6 md:px-24">
          <div className="grid gap-8 lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
            <div>
              <h2 data-rise="" className="text-ink">
                <span className="block font-sans text-[clamp(2.8rem,5vw,4.9rem)] font-semibold leading-[1.06] tracking-[-0.025em]">
                  {fr ? "Temps forts" : "Summit"}
                </span>
                <span className="block font-display text-[clamp(2.8rem,5vw,5rem)] leading-[1.06] tracking-[-0.025em]">
                  {fr ? "du sommet" : "Highlights"}
                </span>
              </h2>
            </div>

            <p className="max-w-[42rem] font-sans text-[clamp(1.25rem,2vw,1.75rem)] font-medium leading-[1.34] tracking-[-0.04em] text-ink lg:ml-auto">
              {fr
                ? "Découvrez le parcours des fondateurs, participez aux ateliers et rencontrez de futurs partenaires."
                : "Hear how founders built their businesses, practise new skills in workshops and meet people who can help you take the next step."}
            </p>
          </div>

          <div
            data-sequence=""
            className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4"
          >
            {highlights.map((highlight) => {
              return (
                <article
                  key={fr ? highlight.frTitle : highlight.title}
                  className={highlight.tint + " rounded-[20px] px-6 py-7"}
                >
                  <img className="h-10 w-10" alt="" src={highlight.icon} />
                  <h3 className="mt-8 font-sans text-[1.2rem] font-semibold leading-[1.08] tracking-[-0.045em] text-ink md:text-[1.35rem]">
                    {fr ? highlight.frTitle : highlight.title}
                  </h3>
                  <p className="mt-6 font-sans text-[1.02rem] leading-[1.42] tracking-[-0.02em] text-ink/82">
                    {fr ? highlight.frDescription : highlight.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mx-auto mt-24 grid w-full gap-12 px-6 md:px-24 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div className="max-w-[31rem]">
            <p className="font-sans text-[0.92rem] font-semibold uppercase tracking-[0.08em] text-cyes-green">
              {fr ? "Intervenants" : "Featured Speakers"}
            </p>
            <h2
              data-rise=""
              className="mt-5 font-sans text-[clamp(1.95rem,4vw,3.7rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-ink"
            >
              {fr
                ? "Qui prend la parole au sommet ?"
                : "Who’s speaking at the Summit?"}
            </h2>

            <p className="mt-6 max-w-[28rem] font-sans text-[1rem] leading-[1.42] tracking-[-0.025em] text-ink/76 md:text-[1.5rem]">
              {fr
                ? "Des entrepreneurs et des dirigeants partagent leurs expériences."
                : "Hear entrepreneurs and industry leaders share what they learned while building their businesses."}
            </p>

            <Link to="/cyes/contact" className="mt-8 inline-flex">
              <Button className="h-12 rounded-full bg-black px-7 font-sans text-base font-semibold text-white hover:bg-ink/85">
                <span className="mr-2 text-lg leading-none">↳</span>
                {fr ? "Contacter l’équipe" : "Ask about speakers"}
              </Button>
            </Link>
          </div>

          <div
            data-portraits=""
            className="relative mx-auto w-full aspect-[1.11] max-w-[48rem]"
          >
            {spotlightPhotos.map((photo) => (
              <img
                key={photo.alt}
                className={
                  "absolute aspect-[.86] object-cover object-top " +
                  photo.className
                }
                src={photo.image}
                alt={photo.alt}
              />
            ))}
          </div>
        </section>

        <Organisers lang={lang} />
        <section className="px-6 md:px-24">
          <div className="mx-auto mt-20 grid max-w-6xl gap-8 rounded-[20px] web-wash px-6 py-8 md:grid-cols-[0.72fr_1.28fr] md:px-8">
            <div>
              <h2
                data-rise=""
                className="font-sans text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-ink"
              >
                {fr ? "Participez au" : "Join the"}{" "}
                <span className="font-display">
                  {fr ? "sommet." : "Summit."}
                </span>
              </h2>
            </div>

            <div>
              <p className="max-w-[34rem] font-sans text-[1rem] leading-relaxed text-ink/70">
                {fr
                  ? "Choisissez votre pass ou suivez les annonces sur le programme et le lieu du sommet."
                  : "Choose your delegate pass or follow the announcements channel for programme and venue updates."}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/cyes/tickets">
                  <Button className="h-11 rounded-full bg-black px-6 font-sans text-sm font-semibold text-white hover:bg-ink/85">
                    {fr ? "Billets du sommet 2027" : "2027 Summit tickets"}
                  </Button>
                </Link>

                <a
                  href={CYES_WHATSAPP_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#25D366]/25 bg-[#f3fbf6] px-6 font-sans text-sm font-semibold text-cyes-green transition-colors hover:bg-white"
                >
                  <MessageCircle className="h-4 w-4 text-[#25D366]" />
                  {fr ? "Suivre les annonces" : "Join announcements channel"}
                </a>

                <Link
                  to="/cyes/contact"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-black/10 bg-white px-6 font-sans text-sm font-semibold text-ink transition-colors hover:bg-[#f0f2ed]"
                >
                  {fr ? "Contacter l’équipe" : "Contact the team"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SponsorsMarquee variant="cyes" />
      <Footer variant="cyes" />
    </div>
  );
};

export default CYESPage;
