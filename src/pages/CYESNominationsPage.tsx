import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { InkText } from "@/components/InkText";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { detectCiyesLang } from "@/lib/ciyes-home-content";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  Image,
  Info,
  Search,
} from "lucide-react";
import { ciyesWhatsApp } from "../../shared/support.js";
import "./nominations.css";
import {
  groups,
  fields,
  invalid,
  words,
  limits,
  declarations,
  types,
  validFiles,
} from "../../shared/nominations.js";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import photo from "@/assets/ciyes/trophy.webp";

const api = "/api/ciyes-nominations";
const primary =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#11643c] px-5 py-3.5 font-medium text-white hover:bg-[#0a482c] disabled:opacity-50";
type Answers = Record<string, string>;
export default function Nominations() {
  const [lang, setLang] = useState(detectCiyesLang),
    fr = lang === "fr",
    t = (en: string, f: string) => (fr ? f : en);
  const [a, set] = useState<Answers>({}),
    [editing, edit] = useState(false),
    [step, go] = useState(0),
    [open, status] = useState<boolean | null>(null),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [files, attach] = useState<File[]>([]),
    [consent, agree] = useState(false),
    [receipt, done] = useState<{ id: string; emailed?: boolean }>();
  const pending = useRef<string>(""),
    other = a.path === "other";
  useEffect(() => {
    fetch(api)
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((d) => status(d.accepting))
      .catch(() => fail("network"));
  }, []);
  const subject = t(
    "About the nominee",
    "Présentation de la personne proposée",
  );
  const labels = {
    name: t("Your full name", "Votre nom complet"),
    email: t("Your email", "Votre adresse e-mail"),
    phone: t("Your phone number", "Votre numéro de téléphone"),
    nominee: t("Nominee’s full name", "Nom complet de la personne proposée"),
    relationship: t(
      "How do you know them?",
      "Comment connaissez-vous cette personne ?",
    ),
    location: other
      ? t("Nominee’s town and country", "Ville et pays de la personne proposée")
      : t("Your town and country", "Votre ville et pays"),
    award: t("Award", "Prix"),
    organisation: t(
      "Organisation or initiative name",
      "Nom de l’organisation ou de l’initiative",
    ),
    about: other ? subject : t("About you", "Présentez-vous"),
    experience: t(
      "How long have you worked in this field?",
      "Depuis combien de temps exercez-vous dans ce domaine ?",
    ),
    recognition: t(
      "Have you received awards, certifications or media recognition?",
      "Avez-vous obtenu des prix, des certifications ou une couverture médiatique ?",
    ),
    details: t("Describe this recognition", "Précisez ces distinctions"),
    impact: t("Impact", "Impact"),
    why: t(
      "Why should this person be recognised?",
      "Pourquoi cette personne mérite-t-elle ce prix ?",
    ),
    links: t(
      "Website, social profiles or published work (optional)",
      "Site, réseaux sociaux ou publications (facultatif)",
    ),
    ...Object.fromEntries(
      [1, 2, 3].map((i) => [
        "achievement" + i,
        t("Key achievement ", "Réalisation majeure ") + i,
      ]),
    ),
  };
  const hints = {
    about: t(
      "Describe the work, main activities and communities served.",
      "Décrivez les activités et les communautés concernées.",
    ),
    impact: t(
      "Who benefited and what changed? Include figures where possible.",
      "Qui en a bénéficié et avec quels résultats ? Ajoutez des chiffres si possible.",
    ),
    links: t(
      "One link per line, starting with https://",
      "Un lien par ligne, commençant par https://",
    ),
  };
  const titles = [
    "",
    t("Contact details", "Coordonnées"),
    t("Choose an award", "Choisissez un prix"),
    t("Work and impact", "Parcours et impact"),
    t("Supporting evidence", "Justificatifs"),
    t("Review and submit", "Vérifiez et envoyez"),
  ];
  const keys = fields(a);
  const stage = (k: string) =>
    ["award", "organisation"].includes(k)
      ? 2
      : k === "links"
        ? 4
        : [
              "name",
              "email",
              "phone",
              "location",
              "nominee",
              "relationship",
            ].includes(k)
          ? 1
          : 3;
  const answers = {
    ...Object.fromEntries(keys.map((k) => [k, a[k]?.trim() || ""])),
    lang,
    path: a.path,
    consent,
  };
  const names = Object.fromEntries(
    groups.flatMap((g) =>
      g[2].map((x) => [
        x[0],
        fr ? x[1] + " de l’année" : x[0] + " of the Year",
      ]),
    ),
  );
  const yes = t("Yes", "Oui"),
    no = t("No", "Non");
  useEffect(() => {
    if (step)
      document
        .querySelector<HTMLElement>(".nominations h1")
        ?.focus({ preventScroll: true });
  }, [step, receipt]);
  const move = (n: number) => {
    if (n === 0 || n === 5) edit(false);
    fail("");
    go(n);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const change = (k: string, v: string) => {
    set({ ...a, [k]: v });
    fail("");
    pending.current = "";
    agree(false);
  };
  const goodFiles = () =>
    validFiles(
      a.path,
      Array.from(files, (x) => x?.type),
    ) && Array.from(files).every((x) => x?.size > 0 && x.size <= 10485760);
  async function post(body: object) {
    const r = await fetch(api, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (r.status === 409) status(false);
    if (!r.ok) throw Error();
    return r.json();
  }
  async function next() {
    const bad = invalid(answers);
    if (bad && bad !== "consent" && stage(bad) <= step) {
      go(stage(bad));
      fail(bad);
      setTimeout(() => document.getElementById(bad)?.focus(), 0);
      return;
    }
    if (step >= 4 && !goodFiles()) {
      go(4);
      fail("files");
      setTimeout(
        () =>
          document
            .querySelector<HTMLInputElement>(".nom-upload input")
            ?.focus(),
        0,
      );
      return;
    }
    if (step < 5) return move(editing ? 5 : step + 1);
    if (!consent) return fail("consent");
    wait(true);
    fail("");
    try {
      if (!pending.current) {
        const { id, uploads } = await post({
          action: "start",
          answers,
          files: files.map((x) => x.type),
        });
        for (const [i, url] of uploads.entries()) {
          const r = await fetch(url, {
            method: "PUT",
            body: files[i],
            headers: { "Content-Type": files[i].type, "x-upsert": "false" },
          });
          if (!r.ok) throw Error();
        }
        pending.current = id;
      }
      done(await post({ action: "finish", id: pending.current }));
      window.scrollTo({ top: 0, behavior: "instant" });
    } catch {
      fail("network");
    } finally {
      wait(false);
    }
  }
  const upload = (
    title: string,
    hint: string,
    accept: string,
    index: number,
  ) => (
    <label className="nom-upload">
      {index === 0 ? <FileText aria-hidden /> : <Image aria-hidden />}
      <span>
        <strong>{title}</strong>
        <span className="text-base font-normal text-ink/75">{hint}</span>
        {(other ? files : [files[index]]).map(
          (f) =>
            f && (
              <small className="block break-all" key={f.name}>
                {f.name}
              </small>
            ),
        )}
      </span>
      <span className="rounded-full border border-ink/40 px-4 py-2 text-base text-cyes-green">
        {other
          ? t("Choose files", "Choisir des fichiers")
          : index === 0
            ? t("Choose PDF", "Choisir un PDF")
            : t("Choose photo", "Choisir une photo")}
      </span>
      <input
        className="sr-only"
        type="file"
        multiple={other}
        accept={accept}
        onChange={(e) => {
          const selected = Array.from(e.target.files || []);
          if (!selected.length) return;
          e.target.value = "";
          const updated = files.slice();
          updated[index] = selected[0];
          attach(other ? selected : updated);
          pending.current = "";
          agree(false);
          fail("");
        }}
      />
    </label>
  );
  const instructions = [
    "",
    other
      ? t(
          "We’ll contact you to reach the nominee if they’re shortlisted.",
          "Si cette personne est présélectionnée, nous passerons par vous pour la joindre.",
        )
      : t(
          "The committee will use these details to contact you about your nomination.",
          "Le comité utilisera ces coordonnées pour vous contacter au sujet de votre candidature.",
        ),
    t(
      "Search all 30 awards or browse by category. Choose one award for this nomination.",
      "Recherchez un prix parmi les 30 proposés ou parcourez les catégories. Choisissez un seul prix.",
    ),
    other
      ? t(
          "Describe the nominee’s work, who benefited and what changed.",
          "Décrivez le travail de cette personne, les bénéficiaires et les résultats.",
        )
      : t(
          "Tell the committee what you do, who you serve and what changed because of your work.",
          "Présentez vos activités, les personnes concernées et les résultats obtenus.",
        ),
    other
      ? t(
          "Evidence is optional. Add up to five files, 10 MB each.",
          "Les justificatifs sont facultatifs. Ajoutez jusqu’à cinq fichiers de 10 Mo maximum chacun.",
        )
      : t(
          "Add both files to continue. Each file can be up to 10 MB.",
          "Joignez les deux fichiers pour continuer. Taille maximale de 10 Mo par fichier.",
        ),
    t(
      "Check each section before you submit your nomination.",
      "Vérifiez chaque rubrique avant l’envoi.",
    ),
  ];
  const pathLabel = other
    ? t("For someone else", "Pour une autre personne")
    : t("Self-nomination", "Ma candidature");
  const input = (k: string) => {
    const props = {
      id: k,
      value: a[k] || "",
      onChange: (e: { target: { value: string } }) => change(k, e.target.value),
      "aria-invalid": error === k,
    };
    const long = limits[k] || k === "links";
    return (
      <div key={k}>
        <label
          htmlFor={k}
          className={k.startsWith("achievement") ? "sr-only" : undefined}
        >
          {limits[k] && (
            <small className="float-right ml-3 font-normal text-ink/70">
              {a[k] ? words(a[k]) + " / " : ""}
              {limits[k].join("–")} {t("words", "mots")}
            </small>
          )}
          {labels[k]}
        </label>
        {hints[k] && <p className="mt-1 text-base text-ink/75">{hints[k]}</p>}
        {k === "recognition" ? (
          <select {...props}>
            <option value="">{t("Choose", "Choisir")}</option>
            <option value="yes">{yes}</option>
            <option value="no">{no}</option>
          </select>
        ) : long ? (
          <textarea {...props} rows={4} />
        ) : (
          <input
            {...props}
            type={k === "email" ? "email" : k === "phone" ? "tel" : "text"}
            placeholder={
              k === "phone"
                ? "+237 6 XX XX XX XX"
                : k === "location"
                  ? t("e.g. Douala, Cameroon", "Ex. Douala, Cameroun")
                  : k.startsWith("achievement")
                    ? labels[k]
                    : undefined
            }
            autoComplete={
              k === "name" || k === "email" ? k : k === "phone" ? "tel" : "off"
            }
          />
        )}
        {error === k && (
          <p role="alert" className="text-red-800">
            {limits[k]
              ? t("Check the word count.", "Vérifiez le nombre de mots.")
              : t(
                  "Please enter a valid answer.",
                  "Veuillez saisir une réponse valide.",
                )}
          </p>
        )}
      </div>
    );
  };
  return (
    <div className="calm-site min-h-screen bg-[#fcfcf9] text-ink">
      <Header onChange={setLang} />
      <main data-editorial="" className="nominations">
        {receipt ? (
          <section>
            <h1 tabIndex={-1} className="text-5xl">
              {t("Nomination received", "Candidature reçue")}
            </h1>
            <p className="my-5 break-all">
              {t("Keep your reference", "Conservez votre référence")} ·{" "}
              {receipt.id}
            </p>
            {receipt.emailed === false && (
              <p>
                {t(
                  "Email unavailable. Save your reference here.",
                  "E-mail indisponible. Conservez votre référence ici.",
                )}
              </p>
            )}
            <Link className="underline" to="/cyes">
              {t("Summit overview", "Retour au sommet")}
            </Link>
          </section>
        ) : !step ? (
          <>
            <section id="nominate" className="nom-start">
              <div>
                <h1>
                  {t("CIYES 2027", "Prix CIYES 2027")}
                  <br />
                  <em>{t("Award nominations", "Candidatures")}</em>
                </h1>
                <InkText intro>
                  {t(
                    "Whose work has made a difference in your community? Choose from 30 awards in 13 categories.",
                    "Qui a fait la différence dans votre communauté ? Choisissez parmi 30 prix dans 13 catégories.",
                  )}
                </InkText>
                {open ? (
                  <>
                    {["self", "other"].map((path, i) => (
                      <button
                        type="button"
                        key={path}
                        onClick={() => {
                          if (path !== a.path) {
                            set({ path });
                            attach([]);
                            agree(false);
                            pending.current = "";
                          }
                          move(1);
                        }}
                      >
                        <span>
                          <strong>
                            {i
                              ? t(
                                  "Nominate someone else",
                                  "Proposer une autre personne",
                                )
                              : t(
                                  "Nominate yourself",
                                  "Présenter ma candidature",
                                )}
                          </strong>
                          <small>
                            {i
                              ? t(
                                  "Evidence is optional. We’ll contact you to reach the nominee.",
                                  "Les justificatifs sont facultatifs. Nous passerons par vous pour la joindre.",
                                )
                              : t(
                                  "You’ll need a portrait and a PDF portfolio.",
                                  "Préparez un portrait et un portfolio PDF.",
                                )}
                          </small>
                        </span>
                        <ArrowRight aria-hidden />
                      </button>
                    ))}
                    <p className="mt-6 flex gap-2 text-pretty text-[15px] text-ink/75">
                      <Info
                        className="mt-0.5 shrink-0 text-cyes-green"
                        size={18}
                        aria-hidden
                      />
                      {t(
                        "Only shortlisted nominees need to send a 30–60 second video.",
                        "Seules les personnes présélectionnées devront fournir une vidéo de 30 à 60 secondes.",
                      )}
                    </p>
                  </>
                ) : (
                  <p role="status">
                    {error
                      ? t(
                          "Unable to load nominations. Please reload.",
                          "Chargement impossible. Actualisez la page.",
                        )
                      : open === false
                        ? t(
                            "Nominations are closed.",
                            "Les candidatures sont closes.",
                          )
                        : t("Checking availability…", "Vérification en cours…")}
                  </p>
                )}
              </div>
              <img data-rise="" src={photo} alt={t("CIYES award trophy", "Trophée des prix CIYES")} />
            </section>
            <section className="mt-16 grid gap-8 border-t py-12 md:grid-cols-[2fr_3fr] md:gap-16">
              <div>
                <h2 className="web-heading">
                  {t("Explore the", "Découvrir les")}{" "}
                  <em className="font-display text-primary">
                    {t("awards", "prix")}
                  </em>
                </h2>
                <p className="programme-copy">
                  {t(
                    "Open a category to see its awards. Pick the one that best reflects the work you can describe and document.",
                    "Ouvrez une catégorie pour voir ses prix. Choisissez celui qui correspond le mieux aux réalisations que vous pouvez décrire et documenter.",
                  )}
                </p>
              </div>
              <Accordion type="single" collapsible>
                {groups.map(([en, french, awards]) => (
                  <AccordionItem value={en} key={en}>
                    <AccordionTrigger className="gap-3 text-left text-lg">
                      {fr ? french : en}
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className="space-y-1 pl-4 text-base text-primary">
                        {awards.map(([name, nom]) => (
                          <li key={name}>{fr ? nom : name}</li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
            <section className="grid gap-6 border-t pt-12 md:grid-cols-[2fr_3fr] md:gap-16">
              <h2 className="web-heading">
                {t("After you submit", "Après l’envoi")}
              </h2>
              <div className="space-y-4 text-lg">
                <p>
                  {t(
                    "Save your reference number. The committee reviews each nomination before drawing up the shortlist. A receipt confirms submission only.",
                    "Conservez votre référence. Le comité examine les candidatures avant la présélection. L’accusé de réception confirme uniquement le dépôt du dossier.",
                  )}
                </p>
                <p>
                  {t(
                    "If you nominate someone else, the team will contact you for an introduction. Only shortlisted candidates need a 30–60 second video.",
                    "Si vous proposez une autre personne, l’équipe passera par vous pour la contacter. Seuls les candidats présélectionnés devront envoyer une vidéo de 30 à 60 secondes.",
                  )}
                </p>
                {open && (
                  <a className="programme-link" href="#nominate">
                    {t("Start a nomination", "Déposer une candidature")} ↑
                  </a>
                )}
              </div>
            </section>
          </>
        ) : !open ? (
          <p>
            {t("Nominations have closed.", "Les candidatures sont closes.")}
          </p>
        ) : (
          <div className="nom-flow">
            <aside>
              <h2>{t("CIYES Awards 2027", "Prix CIYES 2027")}</h2>
              <div className="flex justify-between gap-2">
                {pathLabel}
                <span className="shrink-0 lg:hidden">
                  {fr ? `Étape ${step} sur 5` : `Step ${step} of 5`}
                </span>
              </div>
              <ol>
                {titles.slice(1).map((title, i) => (
                  <li
                    key={title}
                    data-done={step > i + 1}
                    aria-current={step === i + 1 ? "step" : undefined}
                  >
                    <span>
                      {step > i + 1 ? <Check size={17} aria-hidden /> : i + 1}
                    </span>
                    {title}
                  </li>
                ))}
              </ol>
              <a
                className="hidden font-medium text-cyes-green underline underline-offset-4 lg:inline"
                href={ciyesWhatsApp}
              >
                {t("Get help on WhatsApp", "Aide sur WhatsApp")}
              </a>
            </aside>
            <section key={step}>
              <h1 tabIndex={-1}>{titles[step]}</h1>
              <p className="mb-7 mt-3 text-pretty text-ink/75 lg:mb-9 lg:text-lg">
                {instructions[step]}
              </p>
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!busy) next();
                }}
                className="entry-form space-y-5"
              >
                {step === 1 && (
                  <>
                    <div
                      className={
                        other ? "grid gap-5 sm:grid-cols-2" : "space-y-5"
                      }
                    >
                      {input("name")}
                      {input("email")}
                    </div>
                    {input("phone")}
                    {other ? (
                      <>
                        <h3 className="border-t pt-6 text-2xl font-semibold tracking-tight">
                          {t("About the nominee", "La personne proposée")}
                        </h3>
                        <div className="grid gap-5 sm:grid-cols-2">
                          {input("nominee")}
                          {input("location")}
                        </div>
                        {input("relationship")}
                      </>
                    ) : (
                      input("location")
                    )}
                  </>
                )}
                {step === 2 && (
                  <>
                    <AwardPicker
                      fr={fr}
                      value={a.award}
                      names={names}
                      onSelect={(value) => change("award", value)}
                    />
                    {error === "award" && (
                      <p className="text-red-800" role="alert">
                        {t(
                          "Choose an award to continue.",
                          "Choisissez un prix pour continuer.",
                        )}
                      </p>
                    )}
                    {keys.includes("organisation") && input("organisation")}
                  </>
                )}
                {step === 3 && (
                  <>
                    {input("about")}
                    {!other && input("experience")}
                    <fieldset className="space-y-3">
                      <legend className="font-medium">
                        {t(
                          "Three key achievements",
                          "Trois réalisations majeures",
                        )}
                      </legend>
                      <p className="text-base text-ink/75">
                        {t(
                          "Give a specific example for each one.",
                          "Donnez un exemple précis pour chacune.",
                        )}
                      </p>
                      {[1, 2, 3].map((n) => input("achievement" + n))}
                    </fieldset>
                    {input("impact")}
                    {other ? (
                      input("why")
                    ) : (
                      <>
                        {input("recognition")}
                        {keys.includes("details") && input("details")}
                      </>
                    )}
                  </>
                )}
                {step === 4 && (
                  <>
                    <div>
                      {other ? (
                        upload(
                          t("Optional evidence", "Justificatifs facultatifs"),
                          "PDF, JPG, PNG, WebP",
                          types.join(","),
                          0,
                        )
                      ) : (
                        <>
                          {upload(
                            t("Portfolio", "Portfolio"),
                            t(
                              "PDF with examples of your work",
                              "PDF présentant vos réalisations",
                            ),
                            types[0],
                            0,
                          )}
                          {upload(
                            t("Portrait", "Portrait"),
                            "JPG, PNG, WebP",
                            types.slice(1).join(","),
                            1,
                          )}
                        </>
                      )}
                    </div>
                    {error === "files" && (
                      <p className="text-red-800" role="alert">
                        {t(
                          "Check the file types, number of files and 10 MB limit per file.",
                          "Vérifiez les formats, le nombre de fichiers et la limite de 10 Mo par fichier.",
                        )}
                      </p>
                    )}
                    {other && files.length > 0 && (
                      <button
                        type="button"
                        className="text-cyes-green underline"
                        onClick={() => {
                          attach([]);
                          agree(false);
                          pending.current = "";
                          fail("");
                        }}
                      >
                        {t("Remove files", "Retirer les fichiers")}
                      </button>
                    )}
                    {input("links")}
                    <p className="flex gap-2 text-sm text-ink/75">
                      <Info size={18} aria-hidden />
                      {t(
                        "No video needed unless shortlisted.",
                        "Vidéo uniquement en cas de présélection.",
                      )}
                    </p>
                  </>
                )}
                {step === 5 && (
                  <>
                    <div className="divide-y border-y">
                      {[1, 2, 3, 4].map((n) => (
                        <div key={n} className="relative py-4">
                          <button
                            className="absolute right-0 top-3 z-10 px-1 py-2 font-medium text-cyes-green underline underline-offset-4"
                            type="button"
                            disabled={busy}
                            aria-label={t("Edit ", "Modifier ") + titles[n]}
                            onClick={() => {
                              edit(true);
                              move(n);
                            }}
                          >
                            {t("Edit", "Modifier")}
                          </button>
                          <details>
                            <summary className="cursor-pointer pr-20 font-medium">
                              {n === 2 ? t("Award", "Prix") : titles[n]}
                              <p className="mt-1 break-words text-base font-normal text-ink/75">
                                {
                                  [
                                    null,
                                    a.name + " · " + a.location,
                                    names[a.award],
                                    t(
                                      "Achievements and impact",
                                      "Réalisations et impact",
                                    ),
                                    files.map((f) => f.name).join(", ") ||
                                      a.links ||
                                      "—",
                                  ][n]
                                }
                              </p>
                            </summary>
                            <dl className="mt-5 space-y-3">
                              {keys
                                .filter((k) => stage(k) === n)
                                .map((k) => (
                                  <div key={k}>
                                    <dt className="font-medium">{labels[k]}</dt>
                                    <dd className="whitespace-pre-wrap break-words">
                                      {k === "award"
                                        ? names[a[k]]
                                        : k === "recognition"
                                          ? a[k] === "yes"
                                            ? yes
                                            : no
                                          : a[k] || "—"}
                                    </dd>
                                  </div>
                                ))}
                            </dl>
                          </details>
                        </div>
                      ))}
                    </div>
                    <p>
                      {t(
                        "Submitting does not guarantee shortlisting or an award.",
                        "Le dépôt ne garantit ni présélection ni prix.",
                      )}
                    </p>
                    <label className="flex items-start gap-3 text-base">
                      <input
                        className="mt-1 h-5 w-5 shrink-0"
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => {
                          agree(e.target.checked);
                          fail("");
                        }}
                      />{" "}
                      {declarations[Number(other)][Number(fr)]}
                    </label>
                    <Link
                      to="/privacy-policy"
                      target="_blank"
                      className="underline"
                    >
                      {t("Privacy policy", "Confidentialité")}
                    </Link>
                  </>
                )}
                {error === "consent" && (
                  <p role="alert">
                    {t(
                      "Please confirm the declaration.",
                      "Confirmez la déclaration.",
                    )}
                  </p>
                )}
                {error === "network" && (
                  <p role="alert">
                    {t(
                      "Could not confirm submission. Check your connection and retry.",
                      "Envoi non confirmé. Vérifiez votre connexion et réessayez.",
                    )}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3">
                  <button
                    className="inline-flex items-center gap-2 py-3 font-medium"
                    type="button"
                    disabled={busy}
                    onClick={() => move(editing ? 5 : step - 1)}
                  >
                    <ArrowLeft size={19} aria-hidden />
                    {t("Back", "Retour")}
                  </button>
                  <button type="submit" className={primary} disabled={busy}>
                    {busy
                      ? t("Sending…", "Envoi…")
                      : step === 5
                        ? t("Submit nomination", "Envoyer")
                        : editing
                          ? t("Return to review", "Vérifier")
                          : titles[step + 1]}
                    <ArrowRight size={19} aria-hidden />
                  </button>
                </div>
                <a
                  className="block text-sm text-cyes-green underline lg:hidden"
                  href={ciyesWhatsApp}
                >
                  {t("Get help on WhatsApp", "Aide sur WhatsApp")}
                </a>
              </form>
            </section>
          </div>
        )}
      </main>
      <Footer variant="cyes" />
    </div>
  );
}

function AwardPicker({
  fr,
  value,
  names,
  onSelect,
}: {
  fr: boolean;
  value?: string;
  names: Record<string, string>;
  onSelect: (v: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(
    Math.max(
      0,
      groups.findIndex((g) => g[2].some(([id]) => id === value)),
    ),
  );
  const norm = (x: string) =>
    x.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  const q = norm(query);
  const options = q
    ? groups.flatMap((g) =>
        g[2].filter(([id]) =>
          norm(names[id] + " " + g[Number(fr)]).includes(q),
        ),
      )
    : groups[category][2];
  return (
    <div>
      <label className="relative">
        <Search
          className="absolute left-4 top-4 text-ink/60"
          size={20}
          aria-hidden
        />
        <input
          id="award"
          type="search"
          style={{ paddingLeft: 48 }}
          placeholder={fr ? "Rechercher un prix" : "Search by award name"}
          aria-label={fr ? "Rechercher un prix" : "Search by award name"}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      {!q && (
        <select
          aria-label={fr ? "Catégorie" : "Category"}
          value={category}
          onChange={(e) => setCategory(Number(e.target.value))}
        >
          {groups.map((g, i) => (
            <option key={g[0]} value={i}>
              {g[Number(fr)]}
            </option>
          ))}
        </select>
      )}
      <fieldset className="mt-4 divide-y border-y">
        <legend className="sr-only">{fr ? "Prix" : "Award"}</legend>
        {options.map(([id]) => (
          <label
            key={id}
            className="flex cursor-pointer items-center gap-3 py-4 has-[:checked]:text-cyes-green"
          >
            <input
              type="radio"
              name="award"
              className="h-5 w-5 shrink-0 accent-cyes-green"
              checked={value === id}
              onChange={() => onSelect(id)}
            />
            {names[id]}
          </label>
        ))}
      </fieldset>
      {!options.length && (
        <p className="py-4" role="status">
          {fr
            ? "Aucun prix trouvé. Essayez un autre mot."
            : "No awards found. Try another keyword."}
        </p>
      )}
      {value && !options.some(([id]) => id === value) && (
        <p className="mt-4 text-cyes-green">
          {fr ? "Prix choisi" : "Selected award"} · {names[value]}
        </p>
      )}
    </div>
  );
}
