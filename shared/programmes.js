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
export const forms = {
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
        "Can you cover travel, accommodation and personal costs in Douala?",
        "Pouvez-vous couvrir vos frais de transport, de séjour et vos dépenses à Douala ?",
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
  return key === "school"
    ? a.role !== "Regional"
    : key === "experience"
      ? a.lead === "Yes"
      : true;
}
export function valid(f, v) {
  if (f.type === "check") return v === true;
  if (f.key === "channels")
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
  if (Array.isArray(f.type)) return f.type.some(([value]) => value === v);
  if (f.type === "email") return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
  if (f.type === "tel")
    return /^\+?[\d ()-]+$/.test(v) && /^\d{8,15}$/.test(v.replace(/\D/g, ""));
  if (f.type === "number") return /^\d{1,3}$/.test(v) && +v > 0 && +v < 121;
  if (f.type === "url") return /^https?:\/\//i.test(v) && URL.canParse(v);
  return true;
}
