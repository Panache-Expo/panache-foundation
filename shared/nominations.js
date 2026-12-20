export const groups = [
  [
    "Entrepreneurship & Business Excellence",
    "Entrepreneuriat et excellence en affaires",
    [
      ["Youth Entrepreneur", "Jeune entrepreneur"],
      ["Startup", "Start-up", true],
      ["Woman Entrepreneur", "Femme entrepreneure"],
      ["SME", "PME", true],
      ["Fintech Entrepreneur", "Entrepreneur fintech"],
      ["Fintech Company", "Entreprise fintech", true],
      ["Creative Entrepreneur", "Entrepreneur créatif"],
    ],
  ],
  [
    "Agriculture & Agribusiness",
    "Agriculture et agro-industrie",
    [
      ["Outstanding Farmer", "Agriculteur d’exception"],
      ["Youth Agripreneur", "Jeune agripreneur"],
      ["Agricultural Innovator", "Innovateur agricole"],
      ["Woman in Agriculture", "Femme en agriculture"],
    ],
  ],
  [
    "Technology & Innovation",
    "Technologie et innovation",
    [["Technology Innovator", "Innovateur technologique"]],
  ],
  [
    "Community Development & Social Impact",
    "Développement communautaire et impact social",
    [
      ["Community Leader", "Leader communautaire"],
      ["NGO", "ONG", true],
      ["Empowerment Initiative", "Initiative d’autonomisation", true],
      ["Community Action", "Action communautaire", true],
    ],
  ],
  [
    "Health & Wellbeing",
    "Santé et bien-être",
    [["Health Impact Champion", "Champion de la santé"]],
  ],
  ["Sports", "Sport", [["Sports Personality", "Personnalité sportive"]]],
  [
    "Photography & Storytelling",
    "Photographie et récit",
    [
      ["Photographer & Visual Storyteller", "Photographe et narrateur visuel"],
      ["Journalist", "Journaliste"],
    ],
  ],
  [
    "Culture & Heritage",
    "Culture et patrimoine",
    [["Cultural Ambassador", "Ambassadeur culturel"]],
  ],
  [
    "Entertainment & Creative Arts",
    "Divertissement et arts créatifs",
    [
      ["Entertainer", "Artiste de spectacle"],
      ["Cultural Music Ambassador", "Ambassadeur de la musique culturelle"],
      ["Digital Content Creator", "Créateur de contenu numérique"],
      ["Creative Arts Excellence", "Excellence artistique"],
    ],
  ],
  [
    "Politics, Leadership & Governance",
    "Politique, leadership et gouvernance",
    [
      ["Youth in Politics", "Jeune en politique"],
      ["Youth Leader", "Jeune leader"],
    ],
  ],
  [
    "Diaspora & International Impact",
    "Diaspora et impact international",
    [["Cameroonian Diaspora Achiever", "Talent de la diaspora camerounaise"]],
  ],
  [
    "Environment & Sustainability",
    "Environnement et durabilité",
    [["Environmental Impact Champion", "Champion de l’environnement"]],
  ],
  [
    "Volunteerism & Community Service",
    "Bénévolat et service communautaire",
    [["Volunteer", "Bénévole"]],
  ],
];
export const awards = groups.flatMap((g) => g[2]);
export const organisation = (award) =>
  !!awards.find((a) => a[0] === award)?.[2];
export const limits = {
  about: [100, 150],
  impact: [150, 250],
  why: [100, 150],
};
export const words = (s) => s.trim().split(/\s+/).filter(Boolean).length;
export const types = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];
export const declarations = [
  [
    "I confirm that my information is accurate and verifiable by the CIYES 2027 Awards Committee. I consent to the use of my profile and approved materials for CIYES 2027 award communications and publicity.",
    "Je confirme que mes informations sont exactes et vérifiables par le comité des CIYES Awards 2027. J’autorise l’utilisation de mon profil et des documents approuvés pour la communication et la promotion des prix CIYES 2027.",
  ],
  [
    "I confirm that this information is accurate to the best of my knowledge. I understand the nominee will be contacted for consent before any profile or materials are used for publicity.",
    "Je confirme que ces informations sont exactes à ma connaissance. Je comprends que la personne proposée sera contactée pour donner son accord avant toute diffusion de son profil ou de ses documents.",
  ],
];
export function fields(a) {
  const other = a.path === "other";
  return [
    "name",
    "email",
    "phone",
    ...(other ? ["nominee", "relationship"] : []),
    "location",
    "award",
    ...(organisation(a.award) ? ["organisation"] : []),
    "about",
    ...(!other ? ["experience"] : []),
    "achievement1",
    "achievement2",
    "achievement3",
    "impact",
    ...(other
      ? ["why"]
      : ["recognition", ...(a.recognition === "yes" ? ["details"] : [])]),
    "links",
  ];
}
export function invalid(a) {
  if (!["self", "other"].includes(a.path) || !["en", "fr"].includes(a.lang))
    return "path";
  for (const key of fields(a)) {
    const v = a[key];
    if (
      typeof v !== "string" ||
      v.length > 5000 ||
      (!v.trim() && key !== "links")
    )
      return key;
    if (limits[key] && (words(v) < limits[key][0] || words(v) > limits[key][1]))
      return key;
    if (key === "email" && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(v))
      return key;
    if (key === "phone" && !/^\+?\d{7,15}$/.test(v.replace(/[ ().-]/g, "")))
      return key;
    if (key === "award" && !awards.some((x) => x[0] === v)) return key;
    if (key === "recognition" && !["yes", "no"].includes(v)) return key;
    if (
      key === "links" &&
      v.trim() &&
      !v
        .trim()
        .split(/\s+/)
        .every((s) => /^https?:\/\/[^\s]+$/i.test(s))
    )
      return key;
  }
  return a.consent === true ? "" : "consent";
}
export function validFiles(path, files) {
  return (
    Array.isArray(files) &&
    files.length <= 5 &&
    files.every((t) => types.includes(t)) &&
    (path === "other" ||
      (files.length === 2 &&
        files[0] === types[0] &&
        types.slice(1).includes(files[1])))
  );
}
