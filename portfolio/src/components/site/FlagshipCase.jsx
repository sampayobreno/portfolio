import Link from "next/link";
import shell from "./EditorialShell.module.css";
import caseStyles from "./CasePage.module.css";
import styles from "./FlagshipCase.module.css";
import { CaseGuide } from "./CaseGuide";
import { ProjectCover } from "./ProjectCover";
import { Words } from "./Words";
import { CodeViewer } from "@/components/cases/pms/CodeViewer";
import { PmsDesk } from "@/components/cases/pms/PmsDesk";
import { StateMachine } from "@/components/cases/pms/StateMachine";
import { TokenInspector } from "@/components/cases/pms/TokenInspector";
import { CASE_SECTIONS } from "@/lib/exampleProjects";
import { FIGMA_SYSTEM_URL } from "@/lib/site";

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
              <h1><Words lines={[project.title]} /></h1>
              <p className={caseStyles.lead}>{project.headline} {project.summary}</p>
            </div>
            <dl className={caseStyles.snapshot}>
              {project.snapshot.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
            </dl>
            <div className={styles.ctas}>
              <a href="#prototype">{fr ? "Lancer le prototype" : "Launch Interactive Prototype"}</a>
              <a href="#architecture">{fr ? "Architecture et états" : "Architecture & State Machine"}</a>
              <a href="#engineering">{fr ? "Ingénierie et code" : "Engineering & Code"}</a>
              <a href={FIGMA_SYSTEM_URL} target="_blank" rel="noopener noreferrer">{fr ? "Fichier Figma Foundations" : "Figma Foundations file"} ↗</a>
            </div>
          </div>
        </header>

        <figure className={caseStyles.cover}>
          <div className={caseStyles.inner}>
            <ProjectCover project={project} priority sizes="(max-width: 760px) 100vw, 1400px" />
            <figcaption>{fr ? "Couverture éditoriale" : "Editorial cover"}</figcaption>
          </div>
        </figure>

        <div className={`${caseStyles.inner} ${caseStyles.body}`}>
          <CaseGuide sections={sections} label={fr ? "Sections du cas" : "Case sections"} />
          <div className={caseStyles.sections}>
            <section id="problem" className={caseStyles.section}>
              <p className={caseStyles.sectionLabel}>02 / {fr ? "PROBLÈME" : "PROBLEM"}</p>
              <h2 className={caseStyles.sectionTitle}>{fr ? "Pourquoi le PMS hérité casse sous pression." : "Why legacy PMS UIs break under pressure."}</h2>
              <p className={caseStyles.text}>{fr ? "À l’heure de pointe, la réception partage son attention : client au comptoir, téléphone, radio housekeeping. Les chaînes de modales cachent l’état de la chambre. Une chambre sale peut rester silencieuse. Les grilles héritées demandent la souris." : "At peak hour the desk splits attention across the guest at the counter, the phone and the housekeeping radio. Modal chains hide room readiness. A dirty room can fail silently. Legacy grids stay mouse-heavy."}</p>
              <div className={styles.anatomy}>
                <figure>
                  <svg viewBox="0 0 320 180" role="img" aria-label={fr ? "Chaîne de 7 modales" : "Seven-modal chain"}>
                    {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={16 + i * 8} y={18 + i * 18} width="180" height="28" rx="8" fill="var(--c-surface)" stroke="var(--c-rule-strong)" />)}
                  </svg>
                  <figcaption>{fr ? "Avant · 7 modales, perte de contexte" : "Before · 7 modals, context loss"}</figcaption>
                </figure>
                <figure>
                  <svg viewBox="0 0 320 180" role="img" aria-label={fr ? "Bureau unique" : "Single-surface desk"}>
                    <rect x="16" y="24" width="120" height="132" rx="12" fill="var(--c-surface)" stroke="var(--c-rule-strong)" />
                    <rect x="148" y="24" width="156" height="132" rx="12" fill="var(--c-accent-soft)" stroke="var(--c-rule-strong)" />
                  </svg>
                  <figcaption>{fr ? "Après · file + dossier sur une surface" : "After · queue and stay on one surface"}</figcaption>
                </figure>
              </div>
            </section>

            <section id="prototype" className={caseStyles.section}>
              <p className={caseStyles.sectionLabel}>03 / PROTOTYPE</p>
              <h2 className={caseStyles.sectionTitle}>{fr ? "Le bureau interactif." : "The interactive desk."}</h2>
              <p className={caseStyles.text}>{fr ? "Huit arrivées européennes synthétiques. Clavier d’abord, palette ⌘K, collision de chambre, proposition IA avec validation humaine, et quatre scénarios live." : "Eight synthetic European arrivals. Keyboard first, ⌘K palette, room collision, explainable AI proposal with mandatory human approval, and four live scenarios."}</p>
              <PmsDesk lang={lang} />
            </section>

            <section id="explorations" className={caseStyles.section}>
              <p className={caseStyles.sectionLabel}>04 / EXPLORATIONS</p>
              <h2 className={caseStyles.sectionTitle}>{fr ? "Ce qui a été écarté, et pourquoi." : "What was discarded, and why."}</h2>
              <div className={styles.cards}>
                <article>
                  <svg viewBox="0 0 240 90" aria-hidden="true"><rect x="20" y="18" width="200" height="54" rx="10" fill="var(--c-surface)" stroke="var(--c-rule-strong)" /><path d="M40 45h160" stroke="var(--c-ink)" /></svg>
                  <h3>{fr ? "A · Assistant modal" : "A · Modal wizard"}</h3>
                  <p>{fr ? "Rejeté : détruit la visibilité de la file et du housekeeping." : "Rejected: destroys queue and housekeeping visibility."}</p>
                </article>
                <article>
                  <svg viewBox="0 0 240 90" aria-hidden="true"><circle cx="70" cy="45" r="22" fill="var(--c-surface)" stroke="var(--c-rule-strong)" /><circle cx="170" cy="45" r="22" fill="var(--c-accent-soft)" stroke="var(--c-rule-strong)" /></svg>
                  <h3>{fr ? "B · IA autonome" : "B · Silent AI swap"}</h3>
                  <p>{fr ? "Rejeté : casse la confiance et les préférences client. D’où la proposition explicable." : "Rejected: breaks desk trust and guest preferences. This drove the explainable proposal UI."}</p>
                </article>
                <article>
                  <svg viewBox="0 0 240 90" aria-hidden="true"><rect x="16" y="16" width="90" height="58" rx="10" fill="var(--c-surface)" stroke="var(--c-rule-strong)" /><rect x="120" y="16" width="104" height="58" rx="10" fill="var(--c-accent-soft)" stroke="var(--c-rule-strong)" /></svg>
                  <h3>{fr ? "C · Bureau livré" : "C · Shipped desk"}</h3>
                  <p>{fr ? "Retenu : surface partagée, tiroir de conflit, chorégraphie clavier déterministe." : "Shipped: split-surface desk, inline conflict drawer, deterministic keyboard choreography."}</p>
                </article>
              </div>
            </section>

            <section id="architecture" className={caseStyles.section}>
              <p className={caseStyles.sectionLabel}>05 / ARCHITECTURE</p>
              <h2 className={caseStyles.sectionTitle}>{fr ? "Machine à états." : "State machine."}</h2>
              <StateMachine lang={lang} />
            </section>

            <section id="engineering" className={caseStyles.section}>
              <p className={caseStyles.sectionLabel}>06 / {fr ? "INGÉNIERIE" : "ENGINEERING"}</p>
              <h2 className={caseStyles.sectionTitle}>{fr ? "Tokens, WCAG et code inspectable." : "Tokens, WCAG and inspectable code."}</h2>
              <div className={styles.anatomy}>
                <article className={styles.spec}>
                  <p className={styles.kicker}>{fr ? "Pastille d’état" : "Room status pill"}</p>
                  <span className={styles.pill}>408 · Dirty</span>
                  <p>{fr ? "Espacement 4/8, token de surface, anneau focus-visible, texte d’état en plus de la couleur." : "4/8 spacing, surface token, focus-visible ring, status text as well as colour."}</p>
                </article>
                <article className={styles.spec}>
                  <p className={styles.kicker}>{fr ? "Carte de conflit" : "Conflict action card"}</p>
                  <p>{fr ? "Région aria-live polite. La proposition n’assigne rien sans action humaine." : "aria-live polite region. The proposal assigns nothing without a human action."}</p>
                </article>
              </div>
              <div className={styles.pageTools}>
                <TokenInspector lang={lang} />
                <CodeViewer />
              </div>
            </section>

            <section id="retrospective" className={caseStyles.section}>
              <p className={caseStyles.sectionLabel}>07 / {fr ? "RÉTROSPECTIVE" : "RETROSPECTIVE"}</p>
              <h2 className={caseStyles.sectionTitle}>{fr ? "Où l’IA a aidé, où le jugement a tranché." : "Where AI helped, and where judgement overruled it."}</h2>
              <p className={caseStyles.text}>{fr ? "L’IA a accéléré l’exploration des états, les cas de stress synthétiques et les tests clavier WCAG. Le jugement humain a rejeté les échanges de chambre autonomes, conservé le retour de focus à la fermeture, et réglé la densité pour un moniteur de réception." : "AI accelerated state-space exploration, synthetic stress cases and WCAG keyboard checks. Human judgement rejected autonomous room swaps, preserved focus return on close, and tuned density for a real reception monitor."}</p>
            </section>
          </div>
        </div>
      </div>
    </article>
  );
}
