import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { InkText } from "@/components/InkText";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { detectCiyesLang } from "@/lib/ciyes-home-content";
import {
  cyesInputClasses,
  cyesTextareaClasses,
  cyesSurfaceClasses,
} from "@/components/cyes/CYESPageShell";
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
import photo from "@/assets/CYESCDAwards.jpeg";

const api = "/api/ciyes-nominations";
const primary =
  "rounded-full bg-black text-white font-semibold px-6 py-3 disabled:opacity-50";
type Answers = Record<string, string>;
export default function Nominations() {
  const [lang, setLang] = useState(detectCiyesLang),
    fr = lang === "fr",
    t = (en: string, f: string) => (fr ? f : en);
  const [a, set] = useState<Answers>({}),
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
  const move = (n: number) => {
    fail("");
    go(n);
    window.scrollTo(0, 0);
  };
  const change = (k: string, v: string) => {
    set({ ...a, [k]: v });
    fail("");
    pending.current = "";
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
      return;
    }
    if (step < 5) return move(step + 1);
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
      window.scrollTo(0, 0);
    } catch {
      fail("network");
    } finally {
      wait(false);
    }
  }
  const upload = (title: string, accept: string, index: number) => (
    <label className="block mt-6">
      {title}
      <input
        className="block mt-3 w-full text-sm file:rounded-full file:border-0 file:px-4 file:py-2"
        type="file"
        multiple={other}
        accept={accept}
        onChange={(e) => {
          const chosen = Array.from(e.target.files || []);
          const updated = files.slice();
          updated[index] = chosen[0];
          attach(other ? chosen : updated);
          pending.current = "";
          fail("");
        }}
      />
      {(other ? files : [files[index]]).map(
        (f, i) =>
          f && (
            <small key={i} className="block break-all">
              {f.name}
            </small>
          ),
      )}
    </label>
  );
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Header onChange={setLang} />
      <main data-editorial="" className="mx-auto max-w-6xl px-6 py-12 md:py-20">
        {receipt ? (
          <section>
            <h1 className="text-5xl">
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
          <div className="grid items-center gap-12 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <h1 className="text-5xl md:text-7xl leading-none tracking-[-.04em]">
                <span className="font-sans font-semibold">CIYES 2027</span>
                <br />
                <span className="font-display text-cyes-green">
                  {t("Award nominations", "Candidatures aux prix")}
                </span>
              </h1>
              <InkText intro className="my-6 text-lg">
                {t(
                  "Choose one of 30 awards across 13 categories. Tell the committee who benefited from the work and what changed.",
                  "Choisissez un des 30 prix répartis en 13 catégories. Expliquez au comité qui a bénéficié du travail et ce qui a changé.",
                )}
              </InkText>
              {open ? (
                <>
                  {[
                    t("Nominate yourself", "Présenter ma candidature"),
                    t("Nominate someone else", "Proposer une autre personne"),
                  ].map((s, i) => (
                    <div key={s} className="mt-6">
                      <button
                        className={primary}
                        onClick={() => {
                          const path = i ? "other" : "self";
                          if (path !== a.path) {
                            set({ path });
                            attach([]);
                            agree(false);
                            pending.current = "";
                          }
                          move(1);
                        }}
                      >
                        {s} →
                      </button>
                      <p className="mt-2 text-sm">
                        {i
                          ? t(
                              "Supporting files are optional. We’ll contact you to reach the nominee.",
                              "Justificatifs facultatifs. Nous passerons par vous pour joindre la personne.",
                            )
                          : t(
                              "Have a portrait and PDF portfolio ready.",
                              "Préparez un portrait et un portfolio PDF.",
                            )}
                      </p>
                    </div>
                  ))}
                  <p className="mt-7">
                    {t(
                      "Only shortlisted nominees will be asked for a 30–60 second video.",
                      "Seules les personnes présélectionnées devront fournir une vidéo de 30 à 60 secondes.",
                    )}
                  </p>
                </>
              ) : (
                <p>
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
                      : "…"}
                </p>
              )}
            </div>
            <img
              data-rise="" src={photo}
              alt=""
              className="w-full rounded-[20px] aspect-[4/5] object-cover"
            />
          </div>
        ) : !open ? (
          <p>
            {t("Nominations have closed.", "Les candidatures sont closes.")}
          </p>
        ) : (
          <div className="mx-auto max-w-2xl">
            <p className="text-cyes-green font-semibold">
              CIYES 2027 ·{" "}
              {other
                ? t("For someone else", "Pour une autre personne")
                : t("For yourself", "Pour vous")}{" "}
              · {step}/5
            </p>
            <h1 className="text-4xl md:text-5xl mt-3 mb-7">{titles[step]}</h1>
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                next();
              }}
              className={cyesSurfaceClasses + " nomination-fields p-5 md:p-8 space-y-6"}
            >
              {keys
                .filter((k) => stage(k) === step)
                .map((k) => {
                  const props = {
                    id: k,
                    value: a[k] || "",
                    onChange: (e: { target: { value: string } }) =>
                      change(k, e.target.value),
                    "aria-invalid": error === k,
                  };
                  return (
                    <div key={k}>
                      <label htmlFor={k} className="font-semibold">
                        {labels[k]}
                      </label>
                      {hints[k] && <p className="text-sm">{hints[k]}</p>}
                      {["award", "recognition"].includes(k) ? (
                        <select
                          {...props}
                          className={cyesInputClasses + " w-full px-3 border"}
                        >
                          <option value="">{t("Choose", "Choisir")}</option>
                          {k === "award" ? (
                            groups.map((g) => (
                              <optgroup key={g[0]} label={g[Number(fr)]}>
                                {g[2].map((x) => (
                                  <option key={x[0]} value={x[0]}>
                                    {names[x[0]]}
                                  </option>
                                ))}
                              </optgroup>
                            ))
                          ) : (
                            <>
                              <option value="yes">{yes}</option>
                              <option value="no">{no}</option>
                            </>
                          )}
                        </select>
                      ) : limits[k] || k === "links" ? (
                        <textarea
                          {...props}
                          className={cyesTextareaClasses + " w-full border p-3"}
                        />
                      ) : (
                        <input
                          {...props}
                          type={
                            k === "email"
                              ? "email"
                              : k === "phone"
                                ? "tel"
                                : "text"
                          }
                          className={cyesInputClasses + " w-full border px-3"}
                        />
                      )}
                      {limits[k] && (
                        <small>
                          {words(a[k] || "")} / {limits[k].join("–")}{" "}
                          {t("words", "mots")}
                        </small>
                      )}
                      {error === k && (
                        <p role="alert" className="text-red-800">
                          {limits[k]
                            ? t(
                                "Check the word count.",
                                "Vérifiez le nombre de mots.",
                              )
                            : t(
                                "Please enter a valid answer.",
                                "Veuillez saisir une réponse valide.",
                              )}
                        </p>
                      )}
                    </div>
                  );
                })}
              {step === 4 && (
                <>
                  <p>
                    {t(
                      "PDF, JPG, PNG or WebP. Up to 10 MB per file.",
                      "PDF, JPG, PNG ou WebP. 10 Mo maximum par fichier.",
                    )}
                  </p>
                  {other ? (
                    upload(
                      t(
                        "Optional evidence (up to 5 files)",
                        "Justificatifs facultatifs (5 fichiers maximum)",
                      ),
                      types.join(","),
                      0,
                    )
                  ) : (
                    <>
                      {upload(
                        t(
                          "PDF portfolio with evidence of your work",
                          "Portfolio PDF avec preuves de vos réalisations",
                        ),
                        types[0],
                        0,
                      )}
                      {upload(
                        t("Your portrait", "Votre portrait"),
                        types.slice(1).join(","),
                        1,
                      )}
                    </>
                  )}
                  {error === "files" && (
                    <p role="alert" className="text-red-800">
                      {t(
                        "Check required files, formats and limits.",
                        "Vérifiez les fichiers requis, les formats et les limites.",
                      )}
                    </p>
                  )}
                </>
              )}
              {step === 5 && (
                <>
                  <dl className="break-words">
                    {keys.map((k) => (
                      <div key={k} className="mb-4">
                        <dt className="font-semibold">{labels[k]}</dt>
                        <dd className="whitespace-pre-wrap">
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
                  <p className="break-all">
                    {files.map((f) => f.name).join(", ")}
                  </p>
                  <p>
                    {t(
                      "Submitting does not guarantee shortlisting or an award.",
                      "Le dépôt ne garantit ni présélection ni prix.",
                    )}
                  </p>
                  <label className="block">
                    <input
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
              <div className="flex justify-between">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => move(step - 1)}
                >
                  ← {t("Back", "Retour")}
                </button>
                <button className={primary} disabled={busy}>
                  {busy
                    ? t("Sending…", "Envoi…")
                    : step === 5
                      ? t("Submit nomination", "Envoyer")
                      : t("Continue", "Continuer")}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
      <Footer variant="cyes" />
    </div>
  );
}
