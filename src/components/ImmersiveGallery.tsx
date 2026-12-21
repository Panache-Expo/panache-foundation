import lashWorkshop from "@/assets/panache360-1.jpeg";
import eyeMakeup from "@/assets/panache360-2.jpeg";
import barber from "@/assets/panache360-3.jpeg";
import speaker from "@/assets/speaker2.jpeg";
import awardTwoImage from "@/assets/Award2.jpeg";
import awardThreeImage from "@/assets/award3.jpeg";
import braidingImage from "@/assets/BraidingWorkshop.jpeg";
import businessCompetitionImage from "@/assets/businesscomp.jpeg";
import charityNightImage from "@/assets/mediliv/CharityNight.webp";
import fashionNightImage from "@/assets/mediliv/FashionNight.webp";
import hairStylingImage from "@/assets/mediliv/HairStyling.webp";
import lashImage from "@/assets/mediliv/Lash.webp";
import makeupImage from "@/assets/mediliv/Makeup.webp";
import missPanacheUpdateImage from "@/assets/mediliv/misspanacheupdate.webp";
import nailImage from "@/assets/mediliv/NailArt.webp";
import panacheAwardsImage from "@/assets/PanacheAwards.jpeg";
import panacheDorImage from "@/assets/pananomination-2.jpeg";
import panachExpoImage from "@/assets/mediliv/expo.webp";
import speakerThreeImage from "@/assets/speaker3.jpeg";
import wigImage from "@/assets/mediliv/WigInstall.webp";
import { Link } from "react-router-dom";

const galleryPanels = [
  {
    title: "Makeup Workshop",
    subtitle: "Color, technique, and artistry in motion.",
    cards: [
      {
        src: makeupImage,
        alt: "Makeup workshop close-up",
      },
      {
        src: nailImage,
        alt: "Nail art session in progress",
      },
      {
        src: lashImage,
        alt: "Lash extension training setup",
      },
      {
        src: eyeMakeup,
        alt: "Applying colourful eye makeup",
      },
      {
        src: lashWorkshop,
        alt: "Lash artist at work",
      },
    ],
  },
  {
    title: "Hair & Styling Lab",
    subtitle: "Where precision styling meets live transformation.",
    cards: [
      {
        src: hairStylingImage,
        alt: "Hair styling workshop",
      },
      {
        src: braidingImage,
        alt: "Braiding workshop demonstration",
      },
      {
        src: wigImage,
        alt: "Wig installation workshop",
      },
      {
        src: barber,
        alt: "Barber workshop close-up",
      },
      {
        src: businessCompetitionImage,
        alt: "Creative business challenge at Panache Expo",
      },
    ],
  },
  {
    title: "Panache Highlights",
    subtitle: "From awards to runway moments and community celebration.",
    cards: [
      {
        src: panacheAwardsImage,
        alt: "Panache Awards highlight",
      },
      {
        src: charityNightImage,
        alt: "Community charity night moment",
      },
      {
        src: fashionNightImage,
        alt: "Fashion night highlight",
      },
      {
        src: panacheDorImage,
        alt: "Panache D'or winners moment",
      },
      {
        src: awardTwoImage,
        alt: "Award ceremony close-up",
      },
    ],
  },
  {
    title: "Expo Energy",
    subtitle:
      "Big-stage moments, candid scenes, and the people behind the atmosphere.",
    cards: [
      {
        src: panachExpoImage,
        alt: "Audience at Panache Expo",
      },
      {
        src: speakerThreeImage,
        alt: "Speaker spotlight during the expo",
      },
      {
        src: missPanacheUpdateImage,
        alt: "Miss Panache runway highlight",
      },
      {
        src: awardThreeImage,
        alt: "Backstage portrait from the awards evening",
      },
      {
        src: speaker,
        alt: "Speaker addressing the audience at Panache Expo",
      },
    ],
  },
];

export const ImmersiveGallery = () => (
  <section className="relative py-16 md:py-24 bg-canvas">
    <div className="mx-auto max-w-4xl px-6 text-center">
      <h2 className="web-heading">
        Event <span className="font-display">Gallery</span>
      </h2>
      <p className="mx-auto mt-6 max-w-2xl text-xl md:text-2xl leading-tight">
        From workshop demonstrations to the runway, revisit the moments that
        brought Panache Expo to life.
      </p>
    </div>
    <div className="expo-reel mt-14">
      <div className="reel-window">
        <div className="reel-track">
          {galleryPanels.map((panel) => (
            <article key={panel.title} className="text-center">
              <h3 className="text-3xl md:text-5xl tracking-tight">
                {panel.title}
              </h3>
              <p className="mt-3 px-4 text-ink/75 md:text-lg">
                {panel.subtitle}
              </p>
              <div className="reel-photos">
                {panel.cards.map((card) => (
                  <figure key={card.alt}>
                    <img
                      src={card.src}
                      alt={card.alt}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </figure>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
    <div className="mt-14 px-6 text-center">
      <Link to="/panache-expo/panache-dor" className="web-pill">
        View Panache D’or Winners
      </Link>
    </div>
  </section>
);
