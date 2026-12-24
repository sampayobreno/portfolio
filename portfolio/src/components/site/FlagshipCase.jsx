import Link from "next/link";
import shell from "./EditorialShell.module.css";
import caseStyles from "./CasePage.module.css";
import styles from "./FlagshipCase.module.css";
import { CaseGuide } from "./CaseGuide";
import { FigmaFrame } from "./FigmaFrame";
import { Words } from "./Words";
import { CASE_SECTIONS } from "@/lib/exampleProjects";
import { FIGMA_FRAMES, PMS_DEMO_PATH } from "@/lib/site";

const SCREENS = {
  audit: { src: "/images/work/pms-check-in/01-before-after.png", width: 2880, height: 1800, figmaHref: FIGMA_FRAMES.audit },
  desk: { src: "/images/work/pms-check-in/02-arrivals-desk.png", width: 2880, height: 1800, figmaHref: FIGMA_FRAMES.desk },
  collision: { src: "/images/work/pms-check-in/03-collision-recovery.png", width: 2880, height: 1800, figmaHref: FIGMA_FRAMES.collision },
  keyboard: { src: "/images/work/pms-check-in/04-command-palette.png", width: 2880, height: 1800, figmaHref: FIGMA_FRAMES.keyboard },
  system: { src: "/images/work/pms-check-in/05-design-system.png", width: 2880, height: 2080, figmaHref: FIGMA_FRAMES.system },
};

export function FlagshipCase({ project, lang = "en" }) {
  const fr = lang === "fr";
  const prefix = fr ? "/fr" : "";
  const sections = CASE_SECTIONS[fr ? "fr" : "en"].map(([id, label]) => ({ id, label }));

  return (
    <article className={shell.shell}>
      <div className={caseStyles.page}>
        <header className={caseStyles.intro} id="brief">
          <div className={caseStyles.inner}>
            <p className={caseStyles.label}>
              <Link href={`${prefix}/work`} className={caseStyles.back}><span aria-hidden="true">←</span> {fr ? "Projets" : "Work"}</Link>
              <span className={caseStyles.badge}>{project.badge}</span>
              <span>{fr ? "Étude indépendante · données synthétiques" : "Independent case · synthetic data"}</span>
            </p>
            <div className={caseStyles.introGrid}>
              <h1><Words lines={fr ? ["PMS Check-in", "& attribution des chambres"] : ["PMS Check-in", "& Room Assignment"]} /></h1>
              <p className={caseStyles.lead}>{project.headline}</p>
            </div>
            <dl className={caseStyles.snapshot}>
              {project.snapshot.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
            </dl>
            <div className={styles.ctas}>
              <Link className={styles.primaryCta} href={PMS_DEMO_PATH}>{fr ? "Prototype live" : "Live Prototype"} ↗</Link>
              <a href={FIGMA_FRAMES.desk} target="_blank" rel="noopener noreferrer">{fr ? "Inspecter dans Figma" : "Inspect in Figma"} ↗</a>
            </div>
          </div>
        </header>

        <div className={caseStyles.cover}>
          <div className={caseStyles.inner}>
            <FigmaFrame
              {...SCREENS.desk}
              lang={lang}
              priority
              sizes="(max-width: 760px) 100vw, 1400px"
              alt={fr ? "Bureau des arrivées en direct, file et inspecteur sur une seule surface" : "Live arrivals desk with the queue and guest inspector on one surface"}
              caption={fr ? "Cadre Figma · Bureau des arrivées" : "Figma frame · Live Arrivals Desk"}
            />
          </div>
        </div>

        <div className={`${caseStyles.inner} ${caseStyles.body}`}>
          <CaseGuide sections={sections} label={fr ? "Sections du cas" : "Case sections"} />
          <div className={caseStyles.sections}>
            <section id="audit" className={caseStyles.section}>
              <p className={caseStyles.sectionLabel}>01 / {fr ? "AUDIT OPÉRATIONNEL" : "OPERATIONAL AUDIT"}</p>
              <h2 className={caseStyles.sectionTitle}>{fr ? "Avant / après : sortir du ping-pong modal." : "Before vs. after: leaving the modal ping-pong."}</h2>
              <p className={caseStyles.text}>{fr ? "Le flux hérité de Hotel Valencia Centro demandait cinq sauts : rechercher le client, assigner une chambre sans statut housekeeping, changer d’onglet, revenir sur une erreur « Room Dirty », puis chasser une chambre propre dans le Room Rack. Chaque bascule cachait l’état réel de la chambre." : "The legacy Hotel Valencia Centro flow took five hops: search the guest, assign a room with no housekeeping status, switch tabs, return to a “Room Dirty” blocking error, then hunt the Room Rack for a clean room. Every switch hid the real room state."}</p>
              <p className={`${caseStyles.text} ${styles.follow}`}>{fr ? "Le compromis retenu : densifier une seule surface plutôt que d’ajouter un assistant. Contrainte d’ingénierie : le statut housekeeping doit voyager avec la ligne d’arrivée, sinon la réception découvre le conflit trop tard, devant le client." : "The trade-off: densify one surface rather than add a wizard. Engineering constraint: housekeeping status has to travel with the arrival row, otherwise the desk discovers the conflict too late, with the guest already at the counter."}</p>
              <FigmaFrame
                {...SCREENS.audit}
                lang={lang}
                alt={fr ? "Audit avant/après du flux PMS hérité et du bureau unique" : "Before and after audit of the legacy PMS flow and the single-surface desk"}
                caption={fr ? "01 · Audit opérationnel — avant / après" : "01 · Operational Audit — Before vs. After"}
              />
            </section>

            <section id="desk" className={caseStyles.section}>
              <p className={caseStyles.sectionLabel}>02 / {fr ? "BUREAU DES ARRIVÉES" : "LIVE ARRIVALS DESK"}</p>
              <h2 className={caseStyles.sectionTitle}>{fr ? "File, inspecteur et actions sur une surface." : "Queue, inspector and actions on one surface."}</h2>
              <p className={caseStyles.text}>{fr ? "Le bureau montre 18 arrivées, 12 chambres inspectées et 2 collisions sales. La file reste visible pendant que l’inspecteur affiche le séjour, la chambre assignée et le pré-check-in. Les actions Ready, Hold et Resolve restent sur la ligne." : "The desk shows 18 arrivals, 12 inspected rooms and 2 dirty collisions. The queue stays visible while the inspector holds the stay, assigned room and pre-check-in. Ready, Hold and Resolve stay on the row."}</p>
              <p className={`${caseStyles.text} ${styles.follow}`}>{fr ? "Compromis : densité d’un moniteur de réception contre lisibilité. Contrainte : statut en texte et en couleur, tri par ETA, et raccourcis clavier visibles sans quitter la file." : "Trade-off: reception-monitor density against scanability. Constraint: status in text as well as colour, ETA sort, and visible keyboard shortcuts that never leave the queue."}</p>
              <FigmaFrame
                {...SCREENS.desk}
                lang={lang}
                alt={fr ? "Bureau des arrivées en direct avec file, KPI et inspecteur client" : "Live arrivals desk with queue, KPI strip and guest inspector"}
                caption={fr ? "02 · Bureau des arrivées en direct" : "02 · Single-Surface Live Arrivals Desk"}
              />
            </section>

            <section id="collision" className={caseStyles.section}>
              <p className={caseStyles.sectionLabel}>03 / {fr ? "COLLISION DE CHAMBRE" : "COLLISION RECOVERY"}</p>
              <h2 className={caseStyles.sectionTitle}>{fr ? "Récupération humaine, jamais d’échange silencieux." : "Human-in-the-loop recovery, never a silent swap."}</h2>
              <p className={caseStyles.text}>{fr ? "Marcus Lindqvist arrive sur la 308, encore sale. Housekeeping est à l’étage 3, prêt estimé dans 25 minutes. Le système propose deux chambres inspectées, 312 et 405, avec le score de préférence — et n’assigne rien sans « Approve & Reassign »." : "Marcus Lindqvist arrives to room 308, still dirty. Housekeeping is on floor 3, estimated ready in 25 minutes. The system proposes two inspected rooms, 312 and 405, with preference match — and assigns nothing without “Approve & Reassign”."}</p>
              <p className={`${caseStyles.text} ${styles.follow}`}>{fr ? "Compromis : vitesse d’un échange automatique contre confiance et préférences client. Contrainte : flux housekeeping live, journal d’audit de la suggestion, et focus clavier qui revient à la file après validation." : "Trade-off: auto-swap speed against desk trust and guest preference. Constraint: a live housekeeping feed, an audit of the suggestion, and keyboard focus that returns to the queue after approval."}</p>
              <FigmaFrame
                {...SCREENS.collision}
                lang={lang}
                alt={fr ? "Récupération de collision : chambre 308 sale et proposition 312" : "Collision recovery: dirty room 308 and the proposed reassignment to 312"}
                caption={fr ? "03 · Récupération de collision — humain dans la boucle" : "03 · Dirty-Room Collision Recovery (Human-in-the-Loop)"}
              />
            </section>

            <section id="keyboard" className={caseStyles.section}>
              <p className={caseStyles.sectionLabel}>04 / {fr ? "OPÉRATIONS CLAVIER" : "KEYBOARD-FIRST OPERATIONS"}</p>
              <h2 className={caseStyles.sectionTitle}>{fr ? "La palette ⌘K garde le contexte de la file." : "The ⌘K palette keeps the queue in context."}</h2>
              <p className={caseStyles.text}>{fr ? "À l’heure de pointe, la souris est trop lente. ⌘K ouvre collisions, filtres, encodage de carte et ping housekeeping. La requête « dirty » remonte d’abord les deux collisions, puis les filtres et les actions de bureau." : "At peak hour the mouse is too slow. ⌘K opens collisions, filters, keycard encoding and a housekeeping ping. The query “dirty” surfaces the two collisions first, then filters and desk actions."}</p>
              <p className={`${caseStyles.text} ${styles.follow}`}>{fr ? "Compromis : vitesse experte contre découvrabilité. Contrainte : carte clavier visible, Échap pour fermer, et retour du focus à l’élément d’origine." : "Trade-off: expert speed against discoverability. Constraint: a visible keyboard map, Esc to close, and focus returning to the originating control."}</p>
              <FigmaFrame
                {...SCREENS.keyboard}
                lang={lang}
                alt={fr ? "Palette de commandes ⌘K ouverte sur la requête dirty" : "Command palette opened with the query dirty over the arrivals desk"}
                caption={fr ? "04 · Opérations clavier — palette ⌘K" : "04 · Keyboard-First Operations (⌘K Command Palette)"}
              />
            </section>

            <section id="system" className={caseStyles.section}>
              <p className={caseStyles.sectionLabel}>05 / {fr ? "SYSTÈME DE DESIGN" : "DESIGN SYSTEM"}</p>
              <h2 className={caseStyles.sectionTitle}>{fr ? "Tokens, états de composants et WCAG 2.2." : "Tokens, component states and WCAG 2.2 foundations."}</h2>
              <p className={caseStyles.text}>{fr ? "Le fichier Figma fixe les tokens sémantiques, l’échelle typographique 8 px, les quatre variantes de bouton et la matrice d’états : inspecté, sale, nettoyage, occupé, enregistré. Chaque pastille porte un libellé, pas seulement une couleur." : "The Figma file locks semantic tokens, an 8 px type scale, four button variants and the state matrix: inspected, dirty, cleaning, occupied, checked-in. Every pill carries a label, not colour alone."}</p>
              <p className={`${caseStyles.text} ${styles.follow}`}>{fr ? "Compromis : couleur d’état contre contraste mesuré. Contrainte WCAG 2.2 : texte 4,5:1, cibles 36 px, anneau de focus visible, et carte d’aide à la décision sans validation automatique." : "Trade-off: status colour against measured contrast. WCAG 2.2 constraint: 4.5:1 text, 36 px targets, a visible focus ring, and an assisted-decision card that never auto-commits."}</p>
              <FigmaFrame
                {...SCREENS.system}
                lang={lang}
                alt={fr ? "Fondations du système de design Relay PMS : tokens, typographie, boutons et états" : "Relay PMS design-system foundations: tokens, type, buttons and component states"}
                caption={fr ? "05 · Système de design, états et WCAG 2.2" : "05 · Design System, Component States & WCAG 2.2 Foundations"}
              />
            </section>

            <section id="close" className={caseStyles.section}>
              <p className={caseStyles.sectionLabel}>06 / FIGMA</p>
              <h2 className={caseStyles.sectionTitle}>{fr ? "Ouvrir le prototype et le fichier source." : "Open the prototype and the source file."}</h2>
              <p className={caseStyles.text}>{fr ? "Les chiffres opérationnels de Hotel Valencia Centro sont des données synthétiques réalistes, calées sur les contraintes d’une réception : arrivées, statuts housekeeping, collisions et SLA. Aucun employeur, client ou résultat commercial n’est inventé." : "Hotel Valencia Centro operational numbers are realistic synthetic data, modelled on front-desk constraints: arrivals, housekeeping status, collisions and SLA. No employer, client or business outcome is invented."}</p>
              <div className={styles.ctas}>
                <Link className={styles.primaryCta} href={PMS_DEMO_PATH}>{fr ? "Prototype live" : "Live Prototype"} ↗</Link>
                <a href={FIGMA_FRAMES.desk} target="_blank" rel="noopener noreferrer">{fr ? "Inspecter dans Figma" : "Inspect in Figma"} ↗</a>
              </div>
            </section>
          </div>
        </div>
      </div>
    </article>
  );
}
