import shell from "./EditorialShell.module.css";
import styles from "./WorkPage.module.css";
import { Words } from "@/components/site/Words";
import { ProjectCard } from "@/components/site/ProjectCard";
import { getExampleProjects } from "@/lib/exampleProjects";

export function WorkContent({ lang = "en" }) {
  const fr = lang === "fr";
  const projects = getExampleProjects(lang);
  return (
    <article className={shell.shell}>
      <div className={styles.page}>
        <header className={styles.intro}>
          <div className={styles.inner}>
            <p className={styles.label} data-reveal style={{ "--d": 100 }}>{fr ? "PROJETS CHOISIS" : "SELECTED WORK"} · PRODUCT DESIGN</p>
            <div className={styles.introGrid} data-lines="x" style={{ "--ld": 100 }}>
              <h1 data-reveal="words" style={{ "--d": 200 }}><Words lines={fr ? ["Le travail,", "en pratique."] : ["Selected work,", "in practice."]} /></h1>
              <p data-reveal style={{ "--d": 450 }}>{fr ? "Chaque projet suit le même fil : le problème, ce qui a été observé, les décisions et ce qui a changé." : "Each project follows the same thread: the problem, what was observed, the decisions and what changed."}</p>
            </div>
            <div className={styles.introFoot} data-lines="x-rev" data-reveal style={{ "--ld": 500, "--d": 600 }}><span>{fr ? `${projects.length} ÉTUDES DE CAS` : `${projects.length} STUDY CASES`}</span><span>{fr ? "PREUVES INTERACTIVES" : "INTERACTIVE PROOF"}</span></div>
          </div>
        </header>
        <section className={styles.projects} aria-labelledby="projects-title">
          <div className={styles.inner}>
            <h2 id="projects-title" className={styles.srOnly}>{fr ? "Projets" : "Projects"}</h2>
            <div className={styles.grid}>
              {projects.map((project, i) => <ProjectCard key={project.slug} project={project} index={i} lang={lang} priority={i < 2} />)}
            </div>
            <p className={styles.note}>{fr ? "Études de cas avec preuves interactives. Données opérationnelles synthétiques — aucun employeur, client ou métrique inventé." : "Study cases with interactive proof. Synthetic operational data — no invented employers, clients or metrics."}</p>
          </div>
        </section>
      </div>
    </article>
  );
}
