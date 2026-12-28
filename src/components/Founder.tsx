import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  PeopleSpreadShowcase,
  type SpreadShowcaseMember,
} from "@/components/PeopleSpreadShowcase";
import { Instagram } from "lucide-react";
import FounderImage from "@/assets/Founder.jpeg";
import FounderCutout from "@/assets/FounderCutout.png";
import tony from "@/assets/tony.jpeg";
import ramiims from "@/assets/ramiims.jpg";
import akwo from "@/assets/akwo.jpeg";
import prince from "@/assets/prince.jpeg";
import enobiInitials from "@/assets/enobi-initials.svg";
import yannick from "@/assets/yannick.jpeg";
import victor from "@/assets/victor.png";
import nana from "@/assets/nana.jpeg";

const teamMembers = [
  {
    name: "Tony Awah",
    title: "Vice President",
    organization: "Panache Expo",
    photo: tony,
  },
  {
    name: "Teko Racheal (Ramiims)",
    title: "Project Manager & Financial Secretary",
    organization: "Panache Expo",
    photo: ramiims,
  },
  {
    name: "Dr. Akwo Charles Ekie",
    title: "Treasurer",
    organization: "Panache Expo",
    photo: akwo,
  },
  {
    name: "Prince Enobi Mykel",
    title: "Founder/President CIMFEST",
    organization: "Panache D'Or Awards",
    photo: prince,
  },
  {
    name: "Sharon Enobi",
    title: "Event Planner",
    organization: "Panache Expo",
    photo: enobiInitials,
  },
  {
    name: "Tegueboug Yannick Cabrel",
    title: "Graphic Designer",
    organization: "Panache Expo",
    photo: yannick,
  },
  {
    name: "Barr. Mafany Victor (Kinsman) Ngando",
    title: "Founder/CEO Kinsmen Advocates Law Firm",
    organization: "Panache Expo",
    photo: victor,
  },
  {
    name: "Nana Sechere",
    title: "Business and Marketing Strategist",
    organization: "Panache Expo",
    photo: nana,
  },
];

const teamShowcaseMembers: SpreadShowcaseMember[] = [
  {
    ...teamMembers[5],
    ctaContent: (
      <Link
        className="underline text-white"
        to="/panache-expo/blog/yannick-cabrel"
      >
        Read Yannick’s story →
      </Link>
    ),
    targetX: -520,
    targetY: 146,
    targetRotate: -24,
    layer: 10,
  },
  {
    ...teamMembers[3],
    targetX: -400,
    targetY: 112,
    targetRotate: -18,
    layer: 12,
  },
  {
    ...teamMembers[4],
    targetX: -265,
    targetY: 82,
    targetRotate: -13,
    layer: 14,
  },
  {
    ...teamMembers[1],
    targetX: -135,
    targetY: 52,
    targetRotate: -6,
    layer: 16,
  },
  {
    name: "Ekie Walters",
    title: "Founder, Panache Expo",
    organization: "Panache Expo",
    photo: FounderImage,
    targetX: 0,
    targetY: 50,
    targetRotate: 0,
    layer: 30,
    isPrimary: true,
    ctaContent: (
      <a
        href="https://instagram.com/ekie_walters"
        target="_blank"
        rel="noopener noreferrer"
      >
        <span className="inline-flex items-center rounded-full bg-white px-4 py-3 text-sm font-semibold text-ink">
          <Instagram className="mr-2 h-5 w-5" />
          Follow on Instagram
        </span>
      </a>
    ),
  },
  {
    ...teamMembers[0],
    targetX: 135,
    targetY: 52,
    targetRotate: 6,
    layer: 16,
  },
  {
    ...teamMembers[2],
    targetX: 265,
    targetY: 82,
    targetRotate: 13,
    layer: 14,
  },
  {
    ...teamMembers[6],
    targetX: 400,
    targetY: 112,
    targetRotate: 18,
    layer: 12,
  },
  {
    ...teamMembers[7],
    targetX: 520,
    targetY: 146,
    targetRotate: 24,
    layer: 10,
  },
];

const founderRoleLabel = "Founder & CEO";
const founderNameParts = ["Walters", "Ekie"] as const;
const founderBio = [
  "Ekie Walters founded Panache Expo Africa with a vision to elevate beauty standards and empower professionals across Cameroon and beyond.",
  "His passion for excellence and commitment to education has transformed countless lives, creating a platform where entrepreneurs, beauty, fashion and professionals can learn, grow, and celebrate their craft together.",
  "Through Panache Expo Africa, he continues to bridge the gap between traditional beauty practices and modern techniques, fostering a community that celebrates diversity, creativity, and professional excellence.",
];

export const Founder = () => {
  return (
    <section className="relative py-24 bg-accent overflow-x-clip">
      <div className="w-full">
        {/* Founder Section */}
        <div className="mb-24">
          <div className="mx-auto max-w-3xl text-center xl:hidden">
            <span className="font-sans text-sm font-semibold uppercase tracking-[0.28em] text-[#8b7f78]">
              Meet Our Team
            </span>
            <p className="mt-4 font-sans text-sm font-semibold uppercase tracking-[0.16em] text-ink/68">
              {founderRoleLabel}
            </p>
            <h2 className="mt-3 font-display text-[clamp(3.25rem,18vw,6rem)] font-bold leading-[1.06] tracking-[-0.025em] text-[#13110f]">
              {founderNameParts[1]} {founderNameParts[0]}
            </h2>
            <div
              data-rise=""
              className="relative mx-auto mt-8 aspect-[5/6] w-full max-w-[24rem]"
            >
              <img
                src={FounderCutout}
                alt="Ekie Walters - Founder of Panache Expo"
                className="h-full w-full object-contain"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[22%] bg-gradient-to-t from-accent via-accent/78 to-transparent" />
            </div>
            <div className="mt-8 px-6 space-y-4 text-left font-sans text-base leading-relaxed text-[#2a2521]/84">
              {founderBio.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <a
              href="https://instagram.com/ekie_walters"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex"
            >
              <Button className="h-11 rounded-full bg-black px-6 font-sans text-sm font-semibold text-white hover:bg-primary/88">
                <Instagram className="mr-2 h-5 w-5" />
                Follow on Instagram
              </Button>
            </a>
          </div>

          <div className="founder-stage hidden xl:grid">
            <p className="col-span-3 mb-6 text-lg font-semibold">
              {founderRoleLabel}
              <br />
              Panache Expo
            </p>
            <div className="text-left">
              <h2 className="founder-name" data-drift="-36">
                {founderNameParts[0]}
              </h2>
              <div className="space-y-5 max-w-[22rem] mt-10 text-lg leading-snug">
                <p className="text-2xl font-semibold">{founderBio[0]}</p>
                <p>{founderBio[1]}</p>
              </div>
            </div>
            <div className="relative pointer-events-none">
              <img
                data-rise=""
                className="w-full"
                src={FounderCutout}
                alt="Ekie Walters, founder of Panache Expo"
              />
              <div className="absolute inset-x-0 bottom-0 h-[24%] bg-gradient-to-t from-accent to-transparent" />
            </div>
            <div className="pt-[min(10vw,166px)] text-right">
              <h2 className="founder-name" data-drift="30">
                {founderNameParts[1]}
              </h2>
              <p className="mt-10 ml-auto max-w-[21rem] text-lg leading-snug">
                {founderBio[2]}
              </p>
              <a
                className="web-pill gap-2 mt-7"
                href="https://instagram.com/ekie_walters"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Instagram size={18} /> Follow on Instagram
              </a>
            </div>
          </div>
        </div>

        {/* Team Section */}
        <div id="team" className="scroll-mt-28">
          <div className="text-center">
            <span className="font-sans text-sm font-semibold uppercase tracking-[0.28em] text-[#8b7f78]">
              Our Leadership
            </span>
            <h2 data-rise="" className="mt-4 text-[#13110f]">
              <span className="block font-display text-[clamp(2.5rem,5vw,4.5rem)] font-bold leading-[1.06] tracking-[-0.025em]">
                The Team
              </span>
              <span className="mt-1 block font-sans text-[clamp(2rem,4.2vw,3.45rem)] font-semibold leading-[1.06] tracking-[-0.025em]">
                Behind Panache
              </span>
            </h2>
          </div>

          <div className="team-list mt-12 grid gap-4 px-5 sm:grid-cols-2">
            {teamMembers.map((member) => (
              <article
                key={member.name}
                className="rounded-[20px] border border-black/8 bg-white/74 p-5 shadow-soft"
              >
                <div className="flex items-start gap-4">
                  <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-[1.4rem] bg-canvas">
                    <img
                      src={member.photo}
                      alt={member.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div>
                    <h3 className="font-sans text-[1.2rem] font-semibold leading-[1.08] tracking-[-0.045em] text-ink">
                      {member.name}
                    </h3>
                    <p className="mt-2 font-sans text-sm leading-relaxed text-ink/66">
                      {member.title}
                    </p>
                    <p className="mt-1 font-sans text-xs uppercase tracking-[0.08em] text-ink/46">
                      {member.organization}
                    </p>
                    {member.photo === yannick && (
                      <Link
                        className="underline text-primary"
                        to="/panache-expo/blog/yannick-cabrel"
                      >
                        Read Yannick’s story →
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="team-desktop">
            <PeopleSpreadShowcase members={teamShowcaseMembers} />
            <div className="text-center">
              <Link
                className="underline underline-offset-4"
                to="/panache-expo/blog/yannick-cabrel"
              >
                Read Yannick’s story →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
