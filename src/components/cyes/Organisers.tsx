import { Link } from "react-router-dom";

// Keep the sender’s photo order, with the repeated registration portrait shown once.
const team = [
  [31, "Tony Awah", "Vice President, CIYES", "Vice-président du CIYES"],
  [
    32,
    "Fuh Bless Amabo, Esq.",
    "Legal Adviser to the Board of Directors",
    "Conseiller juridique du conseil d’administration",
  ],
  [
    8,
    "Clotilde Ameck",
    "Director of Marketing & Brand Strategy",
    "Directrice du marketing et de la stratégie de marque",
  ],
  [
    11,
    "Mbiydzela Regina Mbumenyuy",
    "Director of Registrations & Delegates Experience",
    "Directrice des inscriptions et de l’accueil des délégués",
  ],
  [
    15,
    "Bantar-Shey",
    "Director of Strategic Partnerships & Sponsorships",
    "Directeur des partenariats stratégiques et du sponsoring",
  ],
  [18, "Felix Fomengia", "Advisor", "Conseiller"],
  [
    21,
    "Nkopi Lucia Ibe",
    "Director of Finance & Administration",
    "Directrice des finances et de l’administration",
  ],
  [25, "Nana Lynn", "Advisor", "Conseillère"],
  [
    22,
    "Ngalle Ndumbe",
    "Director of Awards & Recognitions",
    "Directeur des prix et distinctions",
  ],
  [
    23,
    "Ikome Fonderson",
    "Director of Logistics & Operations",
    "Directeur de la logistique et des opérations",
  ],
  [
    24,
    "Awa Bryan Nji",
    "Director of Programmes & Summit Management",
    "Directeur des programmes et de l’organisation du sommet",
  ],
  [
    26,
    "Awa Brandon Azie",
    "Director of Project Coordination",
    "Directeur de la coordination des projets",
  ],
  [
    33,
    "Yannick Cabrel",
    "Director of Creative and Design",
    "Directeur de la création et du design",
  ],
  [
    34,
    "Yanki Fabrice",
    "Graphic Designer, Creative and Design Directorate",
    "Graphiste, direction de la création et du design",
  ],
  [
    30,
    "Britney Fonki",
    "Director of Corporate Communications & Public Relations",
    "Directrice de la communication institutionnelle et des relations publiques",
  ],
] as const;

export function Organisers({ lang }: { lang: "en" | "fr" }) {
  const fr = lang === "fr";
  return (
    <section id="organisers" className="summit-section scroll-mt-10">
      <h2 className="web-heading">
        {fr ? "Équipe d’organisation" : "Organising team"} <em>2027</em>
      </h2>
      <div
        data-sequence=""
        className="mt-10 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6"
      >
        {team.map(([photo, name, role, roleFr]) => (
          <figure key={photo}>
            <div className="group relative aspect-[.94] overflow-hidden rounded-xl bg-raised">
              <img
                src={`/ciyes/team/${photo}.webp`}
                loading="lazy"
                alt=""
                className="h-full w-full object-cover object-top motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105"
                style={
                  photo === 22
                    ? { scale: 1.23, transformOrigin: "50% 6%" }
                    : undefined
                }
              />
              {photo === 33 && (
                <Link
                  to="/panache-expo/blog/yannick-cabrel"
                  aria-label={
                    fr
                      ? "Lire le portrait de Yannick Cabrel"
                      : "Read Yannick Cabrel’s story"
                  }
                  className="absolute inset-0 rounded-xl focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-primary"
                />
              )}
            </div>
            <figcaption className="mt-4">
              <strong className="block text-balance text-base font-semibold leading-tight tracking-tight md:text-xl">
                {name}
              </strong>
              <span className="mt-1 block text-pretty text-sm leading-snug text-ink/75 md:text-base">
                {fr ? roleFr : role}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
