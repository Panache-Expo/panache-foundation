export const areas = [
  [
    "Smart Farming and Precision Agriculture",
    "Agriculture intelligente et de précision",
    "Monitor and manage farms digitally. Use affordable sensors to guide production, target inputs precisely and improve yields. AI can help monitor crops, identify pests and diseases and guide decisions in the field.",
    "Suivez les parcelles avec des outils numériques. Utilisez des capteurs abordables pour ajuster les apports et améliorer les rendements. L’IA peut aider à observer les cultures, à détecter ravageurs et maladies et à guider les décisions.",
  ],
  [
    "Post-Harvest Management, Food Preservation and Value Addition",
    "Gestion après récolte, conservation et valorisation des aliments",
    "Reduce losses between harvest and sale. Explore affordable storage, food preservation and processing, better packaging and transport, or digital tools for managing harvested produce.",
    "Réduisez les pertes entre la récolte et la vente. Explorez le stockage à faible coût, la conservation et la transformation, l’emballage, le transport ou le suivi numérique des récoltes.",
  ],
  [
    "Agricultural Market Access, Finance and Input Systems",
    "Accès aux marchés agricoles, financement et approvisionnement en intrants",
    "Connect farmers with buyers through digital marketplaces. Help producers coordinate supplies, find inputs and services, access financing or handle payments and trade online.",
    "Reliez les producteurs aux acheteurs grâce aux marchés en ligne. Facilitez la gestion des approvisionnements, l’accès aux intrants, aux services et au financement, ou les paiements et les ventes en ligne.",
  ],
  [
    "Climate-Smart Agriculture, Irrigation and Water Management",
    "Agriculture intelligente face au climat, irrigation et gestion de l’eau",
    "Design low-cost irrigation that uses less water. Use forecasts and early warnings to manage climate risks, protect soil and water, or help farms withstand drought and floods.",
    "Concevez une irrigation abordable et économe en eau. Utilisez les prévisions et les alertes précoces pour gérer les risques climatiques, préserver les sols et l’eau et résister aux sécheresses et aux inondations.",
  ],
  [
    "Food Traceability and Agricultural Supply-Chain Innovation",
    "Traçabilité alimentaire et innovation dans les chaînes d’approvisionnement agricoles",
    "Track produce digitally from farm to market. Monitor food safety and quality, coordinate transport and share reliable records so buyers can verify the origin and handling of their food.",
    "Suivez les produits de la ferme au marché. Contrôlez leur qualité et leur sécurité sanitaire, coordonnez la logistique et partagez des données fiables pour que les acheteurs puissent vérifier leur origine et leurs conditions de transport.",
  ],
];
export const theme =
  "AGRIHACK CIYES 2027: Innovating Today for the Agriculture of Tomorrow";
export function areaTitle(i: number, fr: boolean) {
  return areas[i]?.[fr ? 1 : 0];
}
