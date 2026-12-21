// Sender's photo order. The second copy of photo 11 was byte-identical.
const team = [
  { photo: 8, name: "Clotilde Ameck" },
  { photo: 11, name: "Mbiydzela Regina Mbumenyuy" },
  { photo: 15, name: "Bantar-Shey" },
  { photo: 18, name: "" },
  { photo: 21, name: "" },
  { photo: 25, name: "" },
  {
    photo: 22,
    name: "Ngalle Ndumbe",
    en: "Director of Awards & Recognitions",
    fr: "Directeur des prix et distinctions",
  },
  { photo: 23, name: "" },
  { photo: 24, name: "Awa Bryan Nji" },
  { photo: 26, name: "Awa Brandon Azie" },
  { photo: 30, name: "" },
];

export function Organisers({ lang }: { lang: "en" | "fr" }) {
  const fr = lang === "fr";
  return (
    <section
      id="organisers"
      className="mx-auto mt-24 max-w-[1520px] scroll-mt-10 px-6 md:px-24"
    >
      <h2 className="web-heading">
        {fr ? "Équipe d’organisation" : "Organising team"}{" "}
        <span className="font-display text-cyes-green">2027</span>
      </h2>
      <div
        data-sequence=""
        className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6"
      >
        {team.map((person, i) => (
          <figure key={person.photo}>
            <div className="aspect-[4/5] overflow-hidden rounded-[20px] bg-raised">
              <img
                src={`/ciyes/team/${person.photo}.webp`}
                loading="lazy"
                alt={
                  person.name
                    ? ""
                    : (fr ? "Membre de l’équipe" : "Team member") +
                      " " +
                      (i + 1)
                }
                className="h-full w-full object-cover object-top motion-safe:transition-transform motion-safe:duration-700 motion-safe:hover:scale-105"
              />
            </div>
            {person.name && (
              <figcaption className="mt-4">
                <strong className="block text-base font-semibold leading-tight tracking-tight md:text-xl">
                  {person.name}
                </strong>
                {person[lang] && (
                  <span className="mt-1 block text-sm text-ink/70">
                    {person[lang]}
                  </span>
                )}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </section>
  );
}
