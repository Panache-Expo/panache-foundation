import { InkText } from "@/components/InkText";
import { summitLocation } from "../../shared/summit";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { detectCiyesLang } from "@/lib/ciyes-home-content";
import { useState } from "react";
import { Organisers } from "@/components/cyes/Organisers";
import { SponsorsMarquee } from "@/components/SponsorsMarquee";

import { Button } from "@/components/ui/button";
import { CYES_WHATSAPP_CHANNEL_URL } from "@/lib/registration-links";
import victor from "@/assets/victor.png";
import summitSpeaker from "@/assets/speaker3.jpeg";
import speaker from "@/assets/speaker5.jpeg";
import nana from "@/assets/nana.jpeg";
import yannick from "@/assets/yannick.jpeg";
import artist from "@/assets/ciyes/artist.webp";
import produce from "@/assets/ciyes/produce.webp";
import exhibitor from "@/assets/ciyes/exhibitor.webp";
import bulb from "@/assets/mediliv/bulb.svg";
import sound from "@/assets/mediliv/sound.svg";
import people from "@/assets/mediliv/people.svg";
import check from "@/assets/mediliv/check.svg";
import { ArrowRight, ArrowUpRight, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";

import keynote from "@/assets/speaker1.jpeg";
import conversation from "@/assets/ciyes/conversation.webp";
import workshop from "@/assets/ciyes/demo.webp";
import awards from "@/assets/CYESCDAwards.jpeg";
import stageLeft from "@/assets/speaker2.jpeg";
import stageRight from "@/assets/speaker4.jpeg";

const highlights = [
  {
    icon: sound,
    photo: keynote,
    title: "Keynotes",
    frTitle: "Conférences",
    description:
      "Hear how founders in Cameroon found their first customers and grew their businesses.",
    frDescription:
      "Des entrepreneurs du Cameroun racontent comment ils ont trouvé leurs premiers clients et développé leur activité.",
  },
  {
    icon: people,
    photo: conversation,
    title: "Networking",
    frTitle: "Rencontres",
    description:
      "Meet founders, students and mentors. Tell them what you’re working on and where you could use a hand.",
    frDescription:
      "Présentez votre projet à des entrepreneurs, des étudiants et des mentors. Dites-leur de quelle aide vous avez besoin.",
  },
  {
    icon: bulb,
    photo: workshop,
    title: "Workshops",
    frTitle: "Ateliers pratiques",
    description:
      "Watch a demonstration, try a skill in a small group and ask what it takes to start a business.",
    frDescription:
      "Observez une démonstration, exercez-vous en petit groupe et posez vos questions sur la création d’entreprise.",
  },
  {
    icon: check,
    photo: awards,
    title: "Awards night",
    frTitle: "Remise des prix",
    description:
      "Celebrate young entrepreneurs and community leaders whose work is making a difference across Cameroon.",
    frDescription:
      "Célébrez les jeunes entrepreneurs et les responsables associatifs qui font avancer leur communauté au Cameroun.",
  },
];

function SummitHighlights({ fr }: { fr: boolean }) {
  const [active, setActive] = useState(0);
  return (
    <section id="highlights" className="summit-section">
      <h2 className="web-heading">
        {fr ? (
          <>
            Temps forts <em>du sommet</em>
          </>
        ) : (
          <>
            Summit <em>highlights</em>
          </>
        )}
      </h2>
      <div className="summit-programme">
        <div className="programme-photo" aria-hidden="true">
          {highlights.map(({ photo }, i) => (
            <img
              key={photo}
              src={photo}
              alt=""
              loading="lazy"
              className={active === i ? "shown" : ""}
            />
          ))}
        </div>
        <div data-sequence="">
          {highlights.map((item, i) => (
            <button
              key={item.title}
              type="button"
              aria-pressed={active === i}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setActive(i);
              }}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
            >
              <img src={item.icon} alt="" width="30" height="30" />
              <span>
                <strong>{fr ? item.frTitle : item.title}</strong>
                {fr ? item.frDescription : item.description}
              </span>
            </button>
          ))}
        </div>
      </div>
      <Link className="programme-link mt-5" to="/cyes/register">
        {fr ? "Toutes les façons de participer" : "Explore ways to participate"}
        <ArrowRight size={18} aria-hidden />
      </Link>
    </section>
  );
}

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
    <div className="calm-site min-h-screen bg-[#fcfcf9] text-ink">
      <Header onChange={setLang} />

      <main data-summit-home="" className="pb-20 pt-2 md:pb-24">
        <div className="bg-[#fcfcf9]">
          <section className="summit-poster">
            <div className="invitation">
              <strong className="font-medium text-[#11643c]">
                {summitLocation[lang]}
              </strong>
              <h1>
                Cameroon Youth
                <br />
                <em>Summit &amp; Awards</em>
              </h1>
              <p>
                {fr
                  ? "Rencontrez des entrepreneurs du Cameroun, trouvez un mentor et présentez votre travail au sommet CIYES 2027."
                  : "Meet entrepreneurs from across Cameroon, find a mentor and share your work at CIYES 2027."}
              </p>
              <div className="actions">
                <Link className="web-pill" to="/cyes/tickets">
                  {fr ? "Billets du sommet" : "Summit tickets"}
                </Link>
                <Link
                  className="inline-flex items-center gap-1 py-3 font-medium hover:underline"
                  to="/cyes/nominations"
                >
                  {fr ? "Candidatures 2027" : "2027 nominations"}{" "}
                  <ArrowUpRight size={19} aria-hidden />
                </Link>
              </div>
            </div>
            <div className="summit-collage">
              {[
                victor,
                nana,
                artist,
                produce,
                speaker,
                yannick,
                exhibitor,
                summitSpeaker,
              ].map((src, i) =>
                src === yannick ? (
                  <Link
                    key={i}
                    to="/panache-expo/blog/yannick-cabrel"
                    className="pointer-events-auto overflow-hidden focus-visible:outline-primary"
                  >
                    <img
                      src={src}
                      className="h-full w-full object-cover"
                      alt={
                        fr
                          ? "Lire le portrait de Yannick Cabrel"
                          : "Read Yannick Cabrel’s story"
                      }
                    />
                  </Link>
                ) : (
                  <img key={i} src={src} alt="" />
                ),
              )}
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
            {fr ? "Soirée de remise des prix 2026" : "2026 Awards Night"}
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

        <SummitHighlights fr={fr} />
        <section className="summit-section summit-speakers" id="speakers">
          <div>
            <h2 className="web-heading">
              {fr ? (
                <>
                  Sur <em>scène</em>
                </>
              ) : (
                <>
                  Featured <em>speakers</em>
                </>
              )}
            </h2>
            <InkText className="mt-5 max-w-md text-pretty text-lg leading-snug text-ink/80 md:text-xl">
              {fr
                ? "Qu’auraient-ils aimé savoir à leurs débuts ? Des entrepreneurs racontent les décisions qui ont changé le cours de leur activité."
                : "What do founders wish they’d known when they started? Hear them talk about the decisions that changed their businesses."}
            </InkText>
            <Link
              to="/cyes/contact"
              className="mt-6 inline-flex items-center gap-2 border-b border-current pb-1 font-medium text-cyes-green hover:text-ink"
            >
              {fr
                ? "Contacter l’équipe du sommet"
                : "Ask the team about speakers"}
              <ArrowUpRight size={20} aria-hidden />
            </Link>
          </div>
          <figure>
            <div data-portraits="" className="speaker-strip">
              {[stageLeft, stageRight, speaker].map((src) => (
                <div key={src} data-photo="">
                  <img src={src} loading="lazy" alt="" />
                </div>
              ))}
            </div>
            <figcaption className="mt-3 text-sm text-ink/70">
              {fr
                ? "Photos des éditions précédentes."
                : "Photos from past events."}
            </figcaption>
          </figure>
        </section>

        <Organisers lang={lang} />
        <section className="px-6 md:px-24">
          <div className="mx-auto mt-20 grid max-w-6xl gap-8 rounded-[20px] bg-[#eef4ed] px-6 py-8 md:grid-cols-[0.72fr_1.28fr] md:px-8">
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
                <Button
                  asChild
                  className="h-11 rounded-full bg-cyes-green px-6 font-sans text-sm font-semibold text-white hover:bg-ink/85"
                >
                  <Link to="/cyes/tickets">
                    {fr ? "Billets du sommet 2027" : "2027 Summit tickets"}
                  </Link>
                </Button>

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
