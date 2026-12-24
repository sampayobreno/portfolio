import { CASE_IMAGE_SLOTS, CASE_SLUGS } from "@/lib/site";

const shared = {
  "relay-ops": {
    slug: "relay-ops",
    year: "2026",
    image: CASE_IMAGE_SLOTS["relay-ops"],
    kind: "ops",
  },
  "system-to-code": {
    slug: "system-to-code",
    year: "2026",
    image: CASE_IMAGE_SLOTS["system-to-code"],
    kind: "system",
  },
  "pms-checkin": {
    slug: "pms-checkin",
    year: "2026",
    image: CASE_IMAGE_SLOTS["pms-checkin"],
    kind: "teardown",
  },
};

const en = {
  "relay-ops": {
    ...shared["relay-ops"],
    index: "01",
    title: "Relay Ops",
    headline: "A live operations console for multilingual shift handover.",
    label: "Live shipped interactive tool",
    sector: "Operational product · B2B workflows",
    role: "Product Designer & Design Engineer",
    summary: "The working console is the proof: a filterable EN/FR/ES/PT queue, keyboard control, recoverable handover collisions, and AI triage that never acts without a person.",
    snapshot: [
      ["Proof", "Live interactive console on this page"],
      ["Role", "Product design, interaction, React implementation"],
      ["Data", "Synthetic operational tickets — no client records"],
      ["Stack", "React · CSS tokens · WCAG 2.2 AA"],
    ],
    problem: "Shift handover fails when the next person inherits fragments: a chat, a PMS note, a verbal aside. The operational problem is ownership, language and the next action — not another dashboard of counts.",
    tradeoffs: [
      {
        title: "One queue vs. four language inboxes",
        choice: "One multilingual queue with the original language kept visible.",
        sacrificed: "Language-team isolation and a quieter inbox per locale.",
        outcome: "Handover no longer depends on who happened to read which channel.",
      },
      {
        title: "Keyboard speed vs. accidental resolve",
        choice: "J/K/E shortcuts, with resolve requiring an explicit owner and next action.",
        sacrificed: "One-key closure during a rush.",
        outcome: "Speed stays, incomplete work cannot disappear as “done”.",
      },
      {
        title: "AI ranking vs. silent automation",
        choice: "AI suggests the next step, shows confidence, and waits for a human override.",
        sacrificed: "Unattended auto-assignment.",
        outcome: "Triage is faster without hiding uncertainty or the audit trail.",
      },
    ],
    states: [
      "Empty queue after filters",
      "Search with no match",
      "Handover collision with a recovery path",
      "AI triage open, including low-confidence review",
    ],
    workflow: "Cursor and Claude accelerated queue states, keyboard maps and copy variants. I corrected ranking rules, focus order, collision recovery and every claim the model tried to invent about live operations.",
  },
  "system-to-code": {
    ...shared["system-to-code"],
    index: "02",
    title: "System-to-Code",
    headline: "An AI-ready design system with tokens you can switch live.",
    label: "Design system · Figma ↔ Code",
    sector: "Design tokens · Component library",
    role: "Product Designer & Design Engineer",
    summary: "Theme, density and contrast are live CSS custom properties. The same tokens are written so a coding agent can stay on-system.",
    snapshot: [
      ["Proof", "Interactive token inspector and component states"],
      ["Role", "Token architecture, component states, governance rules"],
      ["Figma", "01 · Foundations & Tokens — live file linked below"],
      ["A11y", "AA and AAA contrast switches, visible focus"],
    ],
    problem: "AI coding agents drift when the system lives only in a Figma file. The operational problem is keeping generated UI on the same tokens, states and accessibility rules a human designer already decided.",
    tradeoffs: [
      {
        title: "Semantic tokens vs. raw hex in components",
        choice: "Components consume semantic CSS variables only.",
        sacrificed: "One-off colour tweaks inside a single screen.",
        outcome: "Theme, density and contrast can change without rewriting components.",
      },
      {
        title: "Compact density vs. touch comfort",
        choice: "Two density modes, with 44px targets preserved in comfortable.",
        sacrificed: "A single spacing scale for every context.",
        outcome: "Ops consoles can tighten; public forms stay usable.",
      },
      {
        title: "Agent speed vs. visual drift",
        choice: "Copyable governance rules that forbid invented colours, radii and unnamed states.",
        sacrificed: "Letting an agent “improve” the look per prompt.",
        outcome: "Generated UI stays inspectable against the same token table.",
      },
    ],
    states: [
      "Button: default, hover, focus, loading, disabled",
      "Input: empty, invalid, recoverable error",
      "Alert banner with status text, not colour alone",
      "Command palette and handover card",
    ],
    workflow: "Figma Variables / MCP informed the token names. Cursor and Claude generated component drafts; I rejected off-token values, missing focus rings and disabled states that failed contrast.",
  },
  "pms-checkin": {
    ...shared["pms-checkin"],
    index: "03",
    title: "PMS Check-in",
    headline: "A surgical teardown of a high-stakes hospitality exception flow.",
    label: "Surgical B2B SaaS teardown + functional redesign",
    sector: "Hospitality PMS · Exception handling",
    role: "Product Designer & Design Engineer",
    summary: "Compare the fragmented legacy check-in path with a single-surface recoverable redesign. Step count and error recovery are visible, not claimed as client metrics.",
    snapshot: [
      ["Proof", "Interactive before / after comparator"],
      ["Role", "UX audit, WCAG 2.2 review, functional redesign"],
      ["Scope", "Check-in, room reassignment, late arrival"],
      ["Honesty", "Independent teardown — no employer or PMS vendor named"],
    ],
    problem: "European hotel check-in breaks on exceptions: late arrival, overbooking, a room that is not ready. Legacy PMS flows scatter those decisions across modals, so the receptionist loses the guest, the room state and the recovery path.",
    tradeoffs: [
      {
        title: "Keep the vendor modal chain vs. one recoverable surface",
        choice: "One surface that holds guest, room, exception and next action together.",
        sacrificed: "Familiar multi-window muscle memory.",
        outcome: "The receptionist can reverse a step without restarting the stay.",
      },
      {
        title: "Auto-assign the next clean room vs. explicit reassignment",
        choice: "Show candidate rooms, constraints and the reason a room is blocked.",
        sacrificed: "A faster silent assignment.",
        outcome: "Overbooking stays auditable; the guest is not moved without a reason.",
      },
      {
        title: "Hide PMS errors vs. recoverable conflict states",
        choice: "Name the conflict, keep the draft, offer one recovery action.",
        sacrificed: "A quieter success-only demo path.",
        outcome: "Late arrival and dirty-room exceptions can be finished, not abandoned.",
      },
    ],
    states: [
      "Late arrival with a held room",
      "Overbooking with blocked assignment",
      "Room not ready — reassignment required",
      "Recoverable save conflict",
    ],
    workflow: "AI accelerated the first flow map and WCAG checklist. I corrected business rules it flattened (room status, overbooking authority, late-arrival hold), restored keyboard order, and removed invented occupancy metrics.",
  },
};

const fr = {
  "relay-ops": {
    ...en["relay-ops"],
    headline: "Une console opérationnelle en direct pour la relève multilingue.",
    label: "Outil interactif livré et utilisable",
    sector: "Produit opérationnel · Parcours B2B",
    role: "Designer produit & Design engineer",
    summary: "La console fonctionnelle est la preuve : file EN/FR/ES/PT filtrable, clavier, collision de relève récupérable, et un triage IA qui n’agit jamais sans une personne.",
    snapshot: [
      ["Preuve", "Console interactive sur cette page"],
      ["Rôle", "Design produit, interaction, implémentation React"],
      ["Données", "Tickets opérationnels synthétiques — aucun dossier client"],
      ["Stack", "React · tokens CSS · WCAG 2.2 AA"],
    ],
    problem: "La relève échoue lorsque la personne suivante hérite de fragments : un chat, une note PMS, un aparté oral. Le problème opérationnel est la responsabilité, la langue et la prochaine action — pas un tableau de compteurs.",
    tradeoffs: [
      {
        title: "Une file vs. quatre boîtes par langue",
        choice: "Une file multilingue, avec la langue d’origine toujours visible.",
        sacrificed: "L’isolement par équipe linguistique et une boîte plus calme par locale.",
        outcome: "La relève ne dépend plus du canal lu par hasard.",
      },
      {
        title: "Vitesse clavier vs. résolution accidentelle",
        choice: "Raccourcis J/K/E, avec résolution bloquée sans responsable et prochaine action.",
        sacrificed: "La clôture en une touche pendant un pic.",
        outcome: "La vitesse reste, un travail incomplet ne disparaît pas comme « terminé ».",
      },
      {
        title: "Classement IA vs. automatisation silencieuse",
        choice: "L’IA propose la prochaine étape, affiche la confiance et attend une correction humaine.",
        sacrificed: "L’affectation automatique sans relecture.",
        outcome: "Le triage accélère sans masquer l’incertitude ni la piste d’audit.",
      },
    ],
    states: [
      "File vide après filtres",
      "Recherche sans résultat",
      "Collision de relève avec chemin de reprise",
      "Triage IA ouvert, y compris confiance faible",
    ],
    workflow: "Cursor et Claude ont accéléré les états de file, la carte clavier et les variantes de texte. J’ai corrigé les règles de classement, l’ordre de focus, la reprise après collision et toute affirmation inventée sur des opérations réelles.",
  },
  "system-to-code": {
    ...en["system-to-code"],
    headline: "Un design system prêt pour l’IA, avec des tokens commutables en direct.",
    label: "Design system · Figma ↔ Code",
    sector: "Design tokens · Bibliothèque de composants",
    role: "Designer produit & Design engineer",
    summary: "Thème, densité et contraste sont des propriétés CSS live. Les mêmes tokens sont écrits pour qu’un agent de code reste dans le système.",
    snapshot: [
      ["Preuve", "Inspecteur de tokens et états de composants"],
      ["Rôle", "Architecture de tokens, états, règles de gouvernance"],
      ["Figma", "01 · Foundations & Tokens — fichier live lié ci-dessous"],
      ["A11y", "Contraste AA et AAA, focus visible"],
    ],
    problem: "Les agents de code dérivent lorsque le système n’existe que dans un fichier Figma. Le problème opérationnel est de garder l’UI générée sur les mêmes tokens, états et règles d’accessibilité déjà décidés.",
    tradeoffs: [
      {
        title: "Tokens sémantiques vs. hexadécimal brut",
        choice: "Les composants consomment uniquement des variables CSS sémantiques.",
        sacrificed: "Les retouches de couleur isolées dans un écran.",
        outcome: "Thème, densité et contraste changent sans réécrire les composants.",
      },
      {
        title: "Densité compacte vs. confort tactile",
        choice: "Deux densités, avec des cibles de 44 px conservées en confortable.",
        sacrificed: "Une seule échelle d’espacement pour tous les contextes.",
        outcome: "Les consoles ops peuvent se resserrer ; les formulaires restent utilisables.",
      },
      {
        title: "Vitesse de l’agent vs. dérive visuelle",
        choice: "Des règles de gouvernance copiables qui interdisent couleurs, rayons et états inventés.",
        sacrificed: "Laisser un agent « améliorer » le rendu à chaque prompt.",
        outcome: "L’UI générée reste vérifiable contre la même table de tokens.",
      },
    ],
    states: [
      "Bouton : défaut, survol, focus, chargement, désactivé",
      "Champ : vide, invalide, erreur récupérable",
      "Bannière d’alerte avec texte d’état, pas seulement la couleur",
      "Palette de commandes et carte de relève",
    ],
    workflow: "Les Variables / MCP Figma ont guidé les noms de tokens. Cursor et Claude ont proposé des brouillons ; j’ai rejeté les valeurs hors tokens, les focus manquants et les états désactivés hors contraste.",
  },
  "pms-checkin": {
    ...en["pms-checkin"],
    headline: "Un teardown chirurgical d’un parcours d’exception hôtelier à fort enjeu.",
    label: "Teardown SaaS B2B + redesign fonctionnel",
    sector: "PMS hôtellerie · Gestion d’exceptions",
    role: "Designer produit & Design engineer",
    summary: "Comparez le parcours fragmenté d’enregistrement et le redesign récupérable sur une seule surface. Le nombre d’étapes et la reprise d’erreur sont visibles, sans métrique client inventée.",
    snapshot: [
      ["Preuve", "Comparateur interactif avant / après"],
      ["Rôle", "Audit UX, revue WCAG 2.2, redesign fonctionnel"],
      ["Périmètre", "Enregistrement, réattribution, arrivée tardive"],
      ["Honnêteté", "Teardown indépendant — aucun employeur ni éditeur PMS nommé"],
    ],
    problem: "L’enregistrement hôtelier européen casse sur les exceptions : arrivée tardive, surréservation, chambre non prête. Les PMS hérités dispersent ces décisions dans des modales ; la réception perd le client, l’état de la chambre et le chemin de reprise.",
    tradeoffs: [
      {
        title: "Garder la chaîne de modales vs. une surface récupérable",
        choice: "Une surface qui tient ensemble client, chambre, exception et prochaine action.",
        sacrificed: "La mémoire musculaire des fenêtres multiples.",
        outcome: "La réception peut revenir en arrière sans recommencer le séjour.",
      },
      {
        title: "Assigner tout seul la prochaine chambre propre vs. réattribution explicite",
        choice: "Montrer les chambres candidates, les contraintes et la raison d’un blocage.",
        sacrificed: "Une assignation silencieuse plus rapide.",
        outcome: "La surréservation reste auditable ; le client n’est pas déplacé sans motif.",
      },
      {
        title: "Masquer les erreurs PMS vs. conflits récupérables",
        choice: "Nommer le conflit, conserver le brouillon, offrir une action de reprise.",
        sacrificed: "Un parcours de démo uniquement heureux.",
        outcome: "Arrivée tardive et chambre sale peuvent être terminées, pas abandonnées.",
      },
    ],
    states: [
      "Arrivée tardive avec chambre tenue",
      "Surréservation avec assignation bloquée",
      "Chambre non prête — réattribution requise",
      "Conflit d’enregistrement récupérable",
    ],
    workflow: "L’IA a accéléré la première carte de flux et la checklist WCAG. J’ai corrigé les règles métier qu’elle aplatissait (état de chambre, autorité de surréservation, tenue d’arrivée tardive), rétabli l’ordre clavier et retiré les métriques d’occupation inventées.",
  },
};

export function getCases(lang = "en") {
  const source = lang === "fr" ? fr : en;
  return CASE_SLUGS.map((slug) => source[slug]);
}

export function getCase(slug, lang = "en") {
  return getCases(lang).find((item) => item.slug === slug) || null;
}

export { CASE_SLUGS };
