// Only approved name, role and portrait matches belong in the public bundle.
const approved: { name: string; en: string; fr: string; photo: string }[] = [];
export function Organisers({ lang }: { lang: "en" | "fr" }) {
  if (!approved.length) return null;
  return (
    <section className="mt-24 px-6 md:px-24">
      <h2 className="text-4xl md:text-6xl">
        {lang === "fr" ? "Équipe d’organisation" : "Organising team"}{" "}
        <span className="text-cyes-green">2027</span>
      </h2>
      <div className="mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {approved.map((p) => (
          <figure key={p.name}>
            <img
              src={p.photo}
              loading="lazy"
              alt=""
              className="aspect-[4/5] w-full object-cover rounded-3xl"
            />
            <figcaption className="mt-4">
              <strong className="block">{p.name}</strong>
              {p[lang]}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
