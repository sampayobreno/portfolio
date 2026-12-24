/*
 * Study cases slotted into the existing Selected work / Work / case-study routes.
 * These are live interactive proofs with synthetic operational data.
 * No employers, clients or metrics are invented.
 */

const covers = {
  "relay-ops": { src: "/images/case-1-ops.png", credit: "Editorial cover", editorial: true },
  "system-to-code": { src: "/images/case-2-system.png", credit: "Editorial cover", editorial: true },
  "pms-checkin": { src: "/images/case-3-teardown.png", credit: "Editorial cover", editorial: true },
};

const en = [
  {
    slug: "relay-ops",
    title: "Relay Ops",
    headline: "A live operations console for multilingual shift handover.",
    sector: "Live operational tool · B2B workflows",
    year: "2026",
    role: "Product design · interaction · React",
    badge: "Study case",
    mock: "queue",
    summary: "The working console is the proof: a filterable EN/FR/ES/PT queue, keyboard control, recoverable handover collisions, and AI triage that waits for a person. Tickets are synthetic.",
    snapshot: [["Proof", "Live interactive console"], ["Role", "Product design and React implementation"], ["Data", "Synthetic operational tickets"], ["Stack", "React · WCAG 2.2 AA"]],
    sections: {
      problem: "Shift handover fails when the next person inherits fragments: a chat, a PMS note, a verbal aside. The operational problem is ownership, language and the next action.",
      evidence: "The console uses synthetic tickets only. No client records, employers or performance metrics are claimed. The live interface is the evidence a reviewer can operate.",
      options: "A language-split inbox, a silent auto-assigner, or one multilingual queue with visible original language and a human gate on AI suggestions.",
      decisions: [
        ["One multilingual queue", "Original language stays visible so handover does not depend on who read which channel."],
        ["Keyboard speed with a resolve gate", "J/K/E stay fast, but resolve still needs an owner and next action."],
        ["AI suggests, a person decides", "Confidence, override and the audit trail stay visible."],
      ],
      solution: "A usable queue with search, language filters, AI triage, and a recoverable handover-collision path. Use the live console below.",
      outcomes: "No client metrics are claimed. Observable proof is the working console: filters, shortcuts, empty search, collision recovery and human override.",
      reflection: "Cursor and Claude accelerated states and copy. Ranking rules, focus order, collision recovery and invented operational claims were corrected by hand.",
    },
  },
  {
    slug: "system-to-code",
    title: "System-to-Code",
    headline: "An AI-ready design system with tokens you can switch live.",
    sector: "Design system · Figma ↔ Code",
    year: "2026",
    role: "Token architecture · component states",
    badge: "Study case",
    mock: "tokens",
    summary: "Theme, density and contrast switch live. The Figma file hosts Foundations & Tokens; interactive components live in the React playground on this page.",
    snapshot: [["Proof", "Token inspector and component states"], ["Figma", "Live Foundations & Tokens file"], ["Scale", "54 primitives · 41 semantic tokens"], ["A11y", "AA / AAA switches and visible focus"]],
    sections: {
      problem: "AI coding agents drift when the system lives only in a Figma file. Generated UI needs the same tokens, states and accessibility rules.",
      evidence: "The live Figma file is https://www.figma.com/design/E9Z4ISwMJGTSwizALK0QcM. It currently hosts 01 · Foundations & Tokens. Components are demonstrated in the playground, not claimed as published Figma components.",
      options: "Raw hex in components, a screenshot gallery, or semantic tokens plus copyable governance rules for Cursor and Claude.",
      decisions: [
        ["Semantic tokens only", "Theme, density and contrast can change without rewriting components."],
        ["Two density modes", "Compact for ops consoles; comfortable keeps larger targets."],
        ["Governance rules for agents", "No invented colours, radii or unnamed states."],
      ],
      solution: "An interactive inspector and WCAG 2.2 component states, wired to the live Figma file. Use the playground below.",
      outcomes: "No adoption metrics are claimed. Proof is the live token switches, recoverable input error, and copyable agent rules.",
      reflection: "Figma Variables informed the token names. Off-token values, missing focus rings and weak disabled contrast were corrected by hand.",
    },
  },
  {
    slug: "pms-checkin",
    title: "PMS Check-in",
    headline: "A surgical teardown of a high-stakes hospitality exception flow.",
    sector: "Hospitality PMS · Exception handling",
    year: "2026",
    role: "UX audit · WCAG 2.2 · functional redesign",
    badge: "Study case",
    mock: "booking",
    summary: "Compare a fragmented legacy check-in path with a single-surface recoverable redesign. Step counts are prototype interactions, not client metrics. No vendor or employer is named.",
    snapshot: [["Proof", "Before / after comparator"], ["Scope", "Check-in, reassignment, late arrival"], ["Honesty", "Independent teardown"], ["A11y", "WCAG 2.2 review"]],
    sections: {
      problem: "Hotel check-in breaks on exceptions: late arrival, overbooking, a room that is not ready. Legacy flows scatter those decisions across modals.",
      evidence: "This is an independent teardown. No PMS vendor, employer or occupancy metric is named or invented. The comparator reports only prototype step counts.",
      options: "Keep the modal chain, auto-assign the next clean room, or hold guest, room, exception and recovery on one surface.",
      decisions: [
        ["One recoverable surface", "The receptionist can reverse a step without restarting the stay."],
        ["Explicit reassignment", "Blocked rooms and reasons stay visible."],
        ["Named conflict recovery", "The draft stays; one recovery action is offered."],
      ],
      solution: "An interactive before/after comparator with click counts and error-recovery comparison. Use the tool below.",
      outcomes: "No client metrics are claimed. The after path finishes in fewer steps and keeps the draft when a conflict appears.",
      reflection: "AI accelerated the first flow map and WCAG checklist. Room-status rules, overbooking authority, focus order and invented metrics were corrected by hand.",
    },
  },
];

const fr = [
  {
    ...en[0],
    headline: "Une console opérationnelle en direct pour la relève multilingue.",
    sector: "Outil opérationnel live · Parcours B2B",
    role: "Design produit · interaction · React",
    badge: "Étude de cas",
    summary: "La console fonctionnelle est la preuve : file EN/FR/ES/PT filtrable, clavier, collision de relève récupérable, et un triage IA qui attend une personne. Les tickets sont synthétiques.",
    snapshot: [["Preuve", "Console interactive live"], ["Rôle", "Design produit et implémentation React"], ["Données", "Tickets opérationnels synthétiques"], ["Stack", "React · WCAG 2.2 AA"]],
    sections: {
      problem: "La relève échoue lorsque la personne suivante hérite de fragments : un chat, une note PMS, un aparté oral. Le problème est la responsabilité, la langue et la prochaine action.",
      evidence: "La console utilise uniquement des tickets synthétiques. Aucun dossier client, employeur ou métrique de performance n’est revendiqué. L’interface live est la preuve.",
      options: "Une boîte par langue, une affectation automatique silencieuse, ou une file multilingue avec langue d’origine visible et validation humaine des suggestions IA.",
      decisions: [
        ["Une file multilingue", "La langue d’origine reste visible pour que la relève ne dépende pas du canal lu."],
        ["Vitesse clavier avec garde-fou", "J/K/E restent rapides, mais résoudre exige un responsable et une prochaine action."],
        ["L’IA propose, une personne décide", "Confiance, correction et piste d’audit restent visibles."],
      ],
      solution: "Une file utilisable avec recherche, filtres de langue, triage IA et reprise après collision de relève. Utilisez la console ci-dessous.",
      outcomes: "Aucune métrique client n’est revendiquée. La preuve observable est la console : filtres, raccourcis, recherche vide, reprise de collision et correction humaine.",
      reflection: "Cursor et Claude ont accéléré les états et les textes. Les règles de classement, l’ordre de focus, la reprise de collision et les affirmations inventées ont été corrigés à la main.",
    },
  },
  {
    ...en[1],
    headline: "Un design system prêt pour l’IA, avec des tokens commutables en direct.",
    sector: "Design system · Figma ↔ Code",
    role: "Architecture de tokens · états de composants",
    badge: "Étude de cas",
    summary: "Thème, densité et contraste commutent en direct. Le fichier Figma héberge Foundations & Tokens ; les composants interactifs vivent dans le playground React de cette page.",
    snapshot: [["Preuve", "Inspecteur de tokens et états"], ["Figma", "Fichier live Foundations & Tokens"], ["Échelle", "54 primitives · 41 tokens sémantiques"], ["A11y", "Commutateurs AA / AAA et focus visible"]],
    sections: {
      problem: "Les agents de code dérivent lorsque le système n’existe que dans un fichier Figma. L’UI générée doit garder les mêmes tokens, états et règles d’accessibilité.",
      evidence: "Le fichier Figma live est https://www.figma.com/design/E9Z4ISwMJGTSwizALK0QcM. Il héberge actuellement 01 · Foundations & Tokens. Les composants sont démontrés dans le playground, pas revendiqués comme composants Figma publiés.",
      options: "Hexadécimal brut, galerie de captures, ou tokens sémantiques plus règles de gouvernance copiables pour Cursor et Claude.",
      decisions: [
        ["Tokens sémantiques uniquement", "Thème, densité et contraste changent sans réécrire les composants."],
        ["Deux densités", "Compact pour les consoles ops ; confortable garde des cibles plus grandes."],
        ["Règles de gouvernance pour les agents", "Pas de couleurs, rayons ou états inventés."],
      ],
      solution: "Un inspecteur interactif et des états WCAG 2.2, reliés au fichier Figma live. Utilisez le playground ci-dessous.",
      outcomes: "Aucune métrique d’adoption n’est revendiquée. La preuve est les commutateurs live, l’erreur de champ récupérable et les règles agents copiables.",
      reflection: "Les Variables Figma ont guidé les noms de tokens. Les valeurs hors tokens, focus manquants et contrastes désactivés faibles ont été corrigés à la main.",
    },
  },
  {
    ...en[2],
    headline: "Un teardown chirurgical d’un parcours d’exception hôtelier à fort enjeu.",
    sector: "PMS hôtellerie · Gestion d’exceptions",
    role: "Audit UX · WCAG 2.2 · redesign fonctionnel",
    badge: "Étude de cas",
    summary: "Comparez un enregistrement hérité fragmenté et un redesign récupérable sur une seule surface. Les comptes d’étapes sont des interactions de prototype, pas des métriques client. Aucun éditeur ni employeur n’est nommé.",
    snapshot: [["Preuve", "Comparateur avant / après"], ["Périmètre", "Enregistrement, réattribution, arrivée tardive"], ["Honnêteté", "Teardown indépendant"], ["A11y", "Revue WCAG 2.2"]],
    sections: {
      problem: "L’enregistrement hôtelier casse sur les exceptions : arrivée tardive, surréservation, chambre non prête. Les parcours hérités dispersent ces décisions dans des modales.",
      evidence: "Teardown indépendant. Aucun éditeur PMS, employeur ou métrique d’occupation n’est nommé ou inventé. Le comparateur ne rapporte que des comptes d’étapes du prototype.",
      options: "Garder la chaîne de modales, assigner tout seul la prochaine chambre propre, ou tenir client, chambre, exception et reprise sur une seule surface.",
      decisions: [
        ["Une surface récupérable", "La réception peut revenir en arrière sans recommencer le séjour."],
        ["Réattribution explicite", "Les chambres bloquées et leurs motifs restent visibles."],
        ["Reprise de conflit nommée", "Le brouillon reste ; une action de reprise est proposée."],
      ],
      solution: "Un comparateur avant/après interactif avec comptes de clics et reprise d’erreur. Utilisez l’outil ci-dessous.",
      outcomes: "Aucune métrique client n’est revendiquée. Le parcours après termine en moins d’étapes et conserve le brouillon en cas de conflit.",
      reflection: "L’IA a accéléré la première carte de flux et la checklist WCAG. Les règles d’état de chambre, l’autorité de surréservation, l’ordre de focus et les métriques inventées ont été corrigés à la main.",
    },
  },
];

export const CASE_SECTIONS = {
  en: [["problem", "Problem"], ["evidence", "Evidence"], ["options", "Options"], ["decisions", "Key decisions"], ["solution", "Solution"], ["outcomes", "Outcomes"], ["reflection", "Reflection"]],
  fr: [["problem", "Problème"], ["evidence", "Observations"], ["options", "Options"], ["decisions", "Décisions clés"], ["solution", "Solution"], ["outcomes", "Résultats"], ["reflection", "Réflexion"]],
};

export function getExampleProjects(lang = "en") {
  return (lang === "fr" ? fr : en).map((project) => ({ ...project, cover: covers[project.slug] }));
}

export function getExampleProject(slug, lang = "en") {
  return getExampleProjects(lang).find((project) => project.slug === slug);
}

export const EXAMPLE_SLUGS = en.map((project) => project.slug);
