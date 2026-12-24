/*
 * One flagship study case on the existing Selected work / Work / case routes.
 * Independent Design Engineering case. Synthetic operational data only.
 * No employers, clients or metrics are invented.
 */

const covers = {
  "pms-check-in": { src: "/images/case-3-teardown.png", credit: "Editorial cover", editorial: true },
};

const en = [
  {
    slug: "pms-check-in",
    title: "PMS Check-in",
    headline: "A single-surface desk for room assignment under peak-hour pressure.",
    sector: "B2B Hospitality SaaS · Independent case",
    year: "2026",
    role: "Product Designer & Design Engineer",
    badge: "Flagship case",
    mock: "booking",
    summary: "Independent Design Engineering case study. Synthetic arrivals, rooms and payment states. The proof is the interactive desk, not a client metric.",
    snapshot: [
      ["Role", "Product Designer & Design Engineer"],
      ["Scope", "Product Architecture · Interaction Systems · React"],
      ["Domain", "B2B Hospitality SaaS"],
      ["Data", "Synthetic operational records"],
    ],
    sections: {},
  },
];

const fr = [
  {
    ...en[0],
    headline: "Un bureau unique pour l’attribution des chambres sous pression de pointe.",
    sector: "SaaS hôtellerie B2B · Cas indépendant",
    role: "Designer produit & Design engineer",
    badge: "Cas phare",
    summary: "Étude de cas indépendante en Design Engineering. Arrivées, chambres et paiements synthétiques. La preuve est le bureau interactif, pas une métrique client.",
    snapshot: [
      ["Rôle", "Designer produit & Design engineer"],
      ["Périmètre", "Architecture produit · Systèmes d’interaction · React"],
      ["Domaine", "SaaS hôtellerie B2B"],
      ["Données", "Dossiers opérationnels synthétiques"],
    ],
  },
];

export const CASE_SECTIONS = {
  en: [["brief", "Brief"], ["problem", "Problem"], ["prototype", "Prototype"], ["explorations", "Explorations"], ["architecture", "Architecture"], ["engineering", "Engineering"], ["retrospective", "Retrospective"]],
  fr: [["brief", "Brief"], ["problem", "Problème"], ["prototype", "Prototype"], ["explorations", "Explorations"], ["architecture", "Architecture"], ["engineering", "Ingénierie"], ["retrospective", "Rétrospective"]],
};

export function getExampleProjects(lang = "en") {
  return (lang === "fr" ? fr : en).map((project) => ({ ...project, cover: covers[project.slug] }));
}

export function getExampleProject(slug, lang = "en") {
  return getExampleProjects(lang).find((project) => project.slug === slug);
}

export const EXAMPLE_SLUGS = en.map((project) => project.slug);
