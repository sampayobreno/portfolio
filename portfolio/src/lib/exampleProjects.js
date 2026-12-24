/*
 * One flagship study case on the existing Selected work / Work / case routes.
 * Independent Design Engineering case. Synthetic operational data only.
 * No employers, clients or metrics are invented.
 */

const covers = {
  "pms-check-in": {
    src: "/images/work/pms-check-in/02-arrivals-desk.png",
    credit: "Figma · Live Arrivals Desk",
    editorial: true,
    width: 2880,
    height: 1800,
  },
};

const en = [
  {
    slug: "pms-check-in",
    title: "PMS Check-in & Room Assignment",
    headline: "A single-surface front desk that keeps room readiness, collisions and human approval in one view.",
    sector: "Hospitality PMS · Independent case",
    year: "2026",
    role: "Design Engineer",
    badge: "Flagship case",
    summary: "Independent Design Engineering case. Figma system and front-desk flows for Hotel Valencia Centro, built on a realistic synthetic dataset.",
    snapshot: [
      ["Role", "Design Engineer"],
      ["Domain", "Hospitality PMS"],
      ["Deliverable", "Figma System & Front-Desk Flows"],
      ["Data", "Realistic synthetic dataset"],
    ],
    sections: {},
  },
];

const fr = [
  {
    ...en[0],
    headline: "Un bureau de réception unique qui garde la disponibilité des chambres, les collisions et l’accord humain dans une seule vue.",
    sector: "PMS hôtellerie · Cas indépendant",
    role: "Design Engineer",
    badge: "Cas phare",
    summary: "Cas indépendant de Design Engineering. Système Figma et flux de réception pour Hotel Valencia Centro, sur un jeu de données synthétiques réaliste.",
    snapshot: [
      ["Rôle", "Design Engineer"],
      ["Domaine", "PMS hôtellerie"],
      ["Livrable", "Système Figma et flux de réception"],
      ["Données", "Jeu synthétique réaliste"],
    ],
  },
];

export const CASE_SECTIONS = {
  en: [
    ["brief", "Overview"],
    ["audit", "Audit"],
    ["desk", "Desk"],
    ["collision", "Collision"],
    ["keyboard", "Keyboard"],
    ["system", "System"],
    ["close", "Figma"],
  ],
  fr: [
    ["brief", "Aperçu"],
    ["audit", "Audit"],
    ["desk", "Bureau"],
    ["collision", "Collision"],
    ["keyboard", "Clavier"],
    ["system", "Système"],
    ["close", "Figma"],
  ],
};

export function getExampleProjects(lang = "en") {
  return (lang === "fr" ? fr : en).map((project) => ({ ...project, cover: covers[project.slug] }));
}

export function getExampleProject(slug, lang = "en") {
  return getExampleProjects(lang).find((project) => project.slug === slug);
}

export const EXAMPLE_SLUGS = en.map((project) => project.slug);
