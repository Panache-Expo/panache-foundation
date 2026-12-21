import { InkText } from "@/components/InkText";
import braidingWorkshopImage from "@/assets/BraidingWorkshop.jpeg";
import charityNightImage from "@/assets/mediliv/CharityNight.webp";
import panacheAwardsImage from "@/assets/PanacheAwards.jpeg";
const aboutScenes = [
  {
    title: "Educational Excellence",
    description:
      "Practise braiding, lash application and makeup techniques alongside experienced beauty professionals.",
    image: braidingWorkshopImage,
    alt: "Hands-on beauty workshop session at Panache Expo",
  },
  {
    title: "Prestigious Recognition",
    description:
      "Our pageants and awards put the work of designers, stylists and beauty professionals on stage.",
    image: panacheAwardsImage,
    alt: "Panache Expo awards moment celebrating beauty and fashion excellence",
  },
  {
    title: "Community Impact",
    description:
      "Charity Night brings the beauty and fashion community together to support local causes.",
    image: charityNightImage,
    alt: "Panache community gathering highlighting collaboration and impact",
  },
];

const panels = ["bg-[#f4f8fb]", "bg-[#e7f5ff]", "bg-[#d8efff]"];

export const About = () => (
  <section className="relative rounded-t-[2rem] -mt-8 bg-white pb-16">
    <div className="text-center mx-auto px-6 py-24 md:py-48 max-w-6xl">
      <h2 className="web-heading">
        Empowering Beauty <span className="font-display">Excellence</span>
      </h2>
      <InkText className="mt-9 mx-auto max-w-4xl font-medium text-[clamp(1.4rem,3vw,3rem)] leading-[1.14] tracking-tight">
        Panache Expo is a charitable organisation dedicated to celebrating and
        advancing the beauty industry through education, recognition and
        community empowerment.
      </InkText>
    </div>
    {aboutScenes.map((scene, i) => {
      const [first, second] = scene.title.split(" ");
      return (
        <article
          data-scene=""
          data-reveal=""
          tabIndex={0}
          aria-labelledby={`scene-${i}`}
          className="mt-12 md:mt-24"
          key={scene.title}
        >
          <h3
            id={`scene-${i}`}
            className="px-4 text-center text-[8vw] leading-none font-semibold tracking-tight"
          >
            {first} <span className="font-display font-bold">{second}</span>
          </h3>
          <div
            className={
              panels[i] +
              " scene-panel grid items-center md:grid-cols-[1.45fr_1fr] gap-8 md:gap-[6%] p-6 md:p-[6%] mt-3"
            }
          >
            <div className="scene-photo relative overflow-hidden">
              <img
                src={scene.image}
                alt={scene.alt}
                loading="lazy"
                className={`w-full object-cover aspect-[1.16] ${i === 0 ? "object-[center_32%]" : ""}`}
              />
            </div>
            <div data-detail="" className="scene-copy">
              <p className="text-2xl md:text-[clamp(1.4rem,2.3vw,2.65rem)] font-medium leading-tight tracking-tight">
                {scene.description}
              </p>
            </div>
          </div>
        </article>
      );
    })}
  </section>
);
