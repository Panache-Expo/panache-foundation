// Keep form labels and allowed values identical in the browser and API.
const field = (key, en, fr, type = "text", optional = false) => ({
  key,
  en,
  fr,
  type,
  optional,
});
const section = (en, fr, ...fields) => ({ en, fr, fields });
const contact = section(
  "Your details",
  "Vos coordonnées",
  field("name", "Full name", "Nom complet"),
  field("email", "Email", "Adresse e-mail", "email"),
  field("phone", "WhatsApp number", "Numéro WhatsApp", "tel"),
  field("city", "City or town", "Ville"),
);
const work = field(
  "work",
  "Link to your work or supporting documents",
  "Lien vers vos réalisations ou justificatifs",
  "url",
  true,
);
const sector = field("sector", "Sector or trade", "Secteur ou métier");
const background = field(
  "background",
  "Relevant experience",
  "Expérience pertinente",
  "textarea",
);
const consent = section(
  "Confirmation",
  "Confirmation",
  field(
    "consent",
    "My answers are accurate. CIYES may use them to review my application and contact me about it.",
    "Mes réponses sont exactes. Le CIYES peut les utiliser pour étudier ma candidature et me contacter à ce sujet.",
    "check",
  ),
);
export const isTeamRole = (kind) =>
  kind === "ambassadors" || kind === "volunteers";
export const recruitmentClosed = (now = Date.now()) =>
  now >= Date.parse("2027-01-16T00:00:00+01:00");
export const multiChoice = (key) =>
  ["channels", "skills", "languages"].includes(key);
export const forms = {
  volunteers: [
    section(
      contact.en,
      contact.fr,
      ...contact.fields,
      field("adult", "I am 21 or older.", "J’ai au moins 21 ans.", "check"),
      field("languages", "Languages you speak", "Langues parlées", [
        ["English", "Anglais"],
        ["French", "Français"],
        ["Other", "Autre"],
      ]),
      field(
        "otherLanguage",
        "Which other languages?",
        "Quelles autres langues ?",
      ),
    ),
    section(
      "How you can help",
      "Votre contribution",
      field(
        "skills",
        "Where can you contribute?",
        "Dans quels domaines pouvez-vous aider ?",
        [
          [
            "Registration and event coordination",
            "Inscriptions et coordination",
          ],
          [
            "Communication and public relations",
            "Communication et relations publiques",
          ],
          [
            "Photography, video and content creation",
            "Photo, vidéo et création de contenu",
          ],
          ["IT and technical support", "Informatique et assistance technique"],
          [
            "Logistics, protocol and hospitality",
            "Logistique, protocole et accueil",
          ],
          ["Other", "Autre"],
        ],
      ),
      field(
        "otherSkill",
        "How else could you help?",
        "Quelle autre aide pouvez-vous apporter ?",
      ),
      field(
        "smartphone",
        "Do you have a smartphone for scanning tickets?",
        "Avez-vous un smartphone pour scanner les billets ?",
        [
          ["Yes", "Oui"],
          ["No", "Non"],
        ],
      ),
      field(
        "volunteerExperience",
        "Describe your volunteering or customer service experience in up to 100 words. If this is your first time, tell us how you’d help.",
        "En 100 mots maximum, décrivez votre expérience du bénévolat ou de l’accueil. Si vous débutez, expliquez comment vous pourriez aider.",
        "textarea",
      ),
    ),
    section(
      "Your availability",
      "Vos disponibilités",
      field(
        "funding",
        "Can you cover your transport and accommodation in Douala from 13 to 17 April 2027?",
        "Pouvez-vous couvrir vos frais de transport et d’hébergement à Douala du 13 au 17 avril 2027 ?",
        [
          ["Fully", "En totalité"],
          ["Partly", "En partie"],
          ["No", "Non"],
        ],
      ),
      field(
        "commit",
        "I can attend the mandatory training and all five Summit days. I’ll be punctual and professional.",
        "Je suis disponible pour la formation obligatoire et les cinq jours du sommet. Je m’engage à faire preuve de ponctualité et de professionnalisme.",
        "check",
      ),
      ...consent.fields,
    ),
  ],
  ambassadors: [
    section(
      contact.en,
      contact.fr,
      ...contact.fields,
      field("gender", "Gender", "Genre", [
        ["Male", "Homme"],
        ["Female", "Femme"],
      ]),
      field("age", "Age range", "Tranche d’âge", [
        ["Under 18", "Moins de 18 ans"],
        ["18–21"],
        ["22–25"],
        ["26–30"],
        ["31+"],
      ]),
    ),
    section(
      "Where you represent CIYES",
      "Votre zone de représentation",
      field("role", "Ambassador role", "Rôle souhaité", [
        ["Campus"],
        ["Regional", "Régional"],
        ["Either", "Les deux"],
      ]),
      field("region", "Region to represent", "Région à représenter", [
        ["Adamawa", "Adamaoua"],
        ["Centre"],
        ["East", "Est"],
        ["Far North", "Extrême-Nord"],
        ["Littoral"],
        ["North", "Nord"],
        ["Northwest", "Nord-Ouest"],
        ["South", "Sud"],
        ["Southwest", "Sud-Ouest"],
        ["West", "Ouest"],
      ]),
      field(
        "school",
        "University or higher institution",
        "Université ou établissement supérieur",
      ),
    ),
    section(
      "Your network",
      "Votre réseau",
      field(
        "lead",
        "Have you led a student group or organised a community activity?",
        "Avez-vous dirigé une association étudiante ou organisé une activité communautaire ?",
        [
          ["Yes", "Oui"],
          ["No", "Non"],
        ],
      ),
      field(
        "experience",
        "Role and organisation",
        "Fonction et organisation",
        "textarea",
        true,
      ),
      field(
        "channels",
        "How will you reach delegates?",
        "Comment allez-vous mobiliser les délégués ?",
        [
          ["Campus WhatsApp groups", "Groupes WhatsApp universitaires"],
          ["Student clubs and events", "Clubs et événements étudiants"],
          ["Social media", "Réseaux sociaux"],
          [
            "Youth networks, NGOs or entrepreneur hubs",
            "Réseaux de jeunes, ONG ou incubateurs",
          ],
          ["Personal outreach", "Discussions individuelles"],
        ],
      ),
      field(
        "motivation",
        "Why this role? How many delegates can you realistically bring to the Summit?",
        "Pourquoi ce rôle ? Combien de délégués pensez-vous pouvoir mobiliser ?",
        "textarea",
      ),
    ),
    section(
      "Your commitment",
      "Votre engagement",
      field(
        "funding",
        "Can you cover travel, accommodation and personal costs in Douala from 13 to 17 April 2027?",
        "Pouvez-vous couvrir vos frais de transport, de séjour et vos dépenses à Douala du 13 au 17 avril 2027 ?",
        [
          ["Fully", "Oui, en totalité"],
          ["Partly, with support", "En partie, avec un soutien"],
          ["No", "Non"],
        ],
      ),
      field(
        "commit",
        "I will promote CIYES 2027 in line with the organisers’ guidelines.",
        "Je m’engage à promouvoir le CIYES 2027 selon les consignes du comité.",
        "check",
      ),
      ...consent.fields,
    ),
  ],
  workshop: [
    contact,
    section(
      "Your work",
      "Votre activité",
      field(
        "business",
        "Business or organisation",
        "Entreprise ou organisation",
        "text",
        true,
      ),
      sector,
      background,
      work,
    ),
    section(
      "Your session",
      "Votre atelier",
      field("title", "Session title", "Titre de l’atelier"),
      field(
        "demo",
        "What will you show or make during the live demonstration?",
        "Que présenterez-vous ou fabriquerez-vous en direct ?",
        "textarea",
      ),
      field(
        "practice",
        "What will participants practise in your small group?",
        "Que feront les participants en petit groupe ?",
        "textarea",
      ),
      field(
        "needs",
        "Equipment and space needed",
        "Matériel et espace nécessaires",
        "textarea",
        true,
      ),
      field(
        "followup",
        "Training, mentoring or other opportunities you can share",
        "Formations, mentorat ou autres possibilités à proposer",
        "textarea",
        true,
      ),
      ...consent.fields,
    ),
  ],
  pitch: [
    section(
      contact.en,
      contact.fr,
      ...contact.fields,
      field("age", "Age in years", "Âge en années", "number"),
      field("role", "Applying as", "Type de candidature", [
        ["Individual", "Individuelle"],
        ["Team", "Équipe"],
      ]),
      background,
    ),
    section(
      "Your venture",
      "Votre projet",
      field(
        "business",
        "Business or project name, if named",
        "Nom du projet ou de l’entreprise",
        "text",
        true,
      ),
      field("stage", "Business stage", "Stade du projet", [
        ["Idea", "Idée"],
        ["In development", "En développement"],
        ["Operating", "En activité"],
      ]),
      sector,
      field(
        "description",
        "Describe your idea or business",
        "Présentez votre idée ou entreprise",
        "textarea",
      ),
      field(
        "problem",
        "Which problem are you solving?",
        "Quel problème résolvez-vous ?",
        "textarea",
      ),
      field(
        "solution",
        "What product or service do you offer?",
        "Quel produit ou service proposez-vous ?",
        "textarea",
      ),
    ),
    section(
      "Your market",
      "Votre marché",
      field(
        "customers",
        "Who are your customers and where are they?",
        "Qui sont vos clients et où se trouvent-ils ?",
        "textarea",
      ),
      field(
        "revenue",
        "How do you earn revenue?",
        "Comment générez-vous des revenus ?",
        "textarea",
      ),
      field(
        "alternatives",
        "What alternatives exist and how do you differ?",
        "Quelles solutions existent déjà et que proposez-vous de différent ?",
        "textarea",
      ),
      field(
        "progress",
        "Progress so far and next steps",
        "Avancement et prochaines étapes",
        "textarea",
      ),
    ),
    section(
      "Funding and impact",
      "Financement et impact",
      field(
        "funding",
        "Amount needed in FCFA and how you would use it",
        "Montant nécessaire en FCFA et utilisation prévue",
        "textarea",
        true,
      ),
      field(
        "impact",
        "Expected social, economic or environmental impact",
        "Retombées sociales, économiques ou environnementales",
        "textarea",
      ),
      field(
        "growth",
        "How will you sustain and grow the business?",
        "Comment assurer la pérennité et la croissance de votre entreprise ?",
        "textarea",
      ),
      work,
      ...consent.fields,
    ),
  ],
};
export function visible(key, a) {
  if (key === "otherLanguage")
    return Array.isArray(a.languages) && a.languages.includes("Other");
  if (key === "otherSkill")
    return Array.isArray(a.skills) && a.skills.includes("Other");
  return key === "school"
    ? a.role !== "Regional"
    : key === "experience"
      ? a.lead === "Yes"
      : true;
}
export function valid(f, v) {
  if (f.type === "check") return v === true;
  if (multiChoice(f.key))
    return (
      Array.isArray(v) &&
      v.length > 0 &&
      new Set(v).size === v.length &&
      v.every((x) => f.type.some(([value]) => value === x))
    );
  if (f.optional && !v) return true;
  if (
    typeof v !== "string" ||
    !v.trim() ||
    v.length > (f.type === "textarea" ? 2500 : 500)
  )
    return false;
  if (f.key === "volunteerExperience")
    return v.trim().split(/\s+/).length <= 100;
  if (Array.isArray(f.type)) return f.type.some(([value]) => value === v);
  if (f.type === "email") return /^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]+$/.test(v);
  if (f.type === "tel")
    return /^\+?[\d ()-]+$/.test(v) && /^\d{8,15}$/.test(v.replace(/\D/g, ""));
  if (f.type === "number") return /^\d{1,3}$/.test(v) && +v > 0 && +v < 121;
  if (f.type === "url") return /^https?:\/\//i.test(v) && URL.canParse(v);
  return true;
}
