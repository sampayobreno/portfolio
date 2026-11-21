import shell from "./EditorialShell.module.css";
import styles from "./WorkPage.module.css";
import { Words } from "@/components/site/Words";
import { ProjectCard } from "@/components/site/ProjectCard";
import { getPortfolioCases, getWorkLabels } from "@/lib/portfolioCases3";

export function WorkContent({ lang = "en" }) {
  const fr = lang === "fr";
  const projects = getPortfolioCases(lang);
  const labels = getWorkLabels(lang);
  return (
    <article className={shell.shell}>
      <div className={styles.page}>
        <header className={styles.intro}>
          <div className={styles.inner}>
            <p className={styles.label} data-reveal style={{ "--d": 100 }}>{fr ? "PROJETS CHOISIS" : "SELECTED WORK"} · PRODUCT DESIGN</p>
            <div className={styles.introGrid} data-lines="x" style={{ "--ld": 100 }}>
              <h1 data-reveal="words" style={{ "--d": 200 }}><Words lines={fr ? ["Le travail,", "en pratique."] : ["Selected work,", "in practice."]} /></h1>
              <p data-reveal style={{ "--d": 450 }}>{fr ? "Trois projets conceptuels indépendants, aux données fictives, qui suivent le même fil : le problème, les options, les décisions et ce qui a été vérifié." : "Three independent concept projects with fictional data, following the same thread: the problem, the options, the decisions and what was checked."}</p>
            </div>
            <div className={styles.introFoot} data-lines="x-rev" data-reveal style={{ "--ld": 500, "--d": 600 }}><span>{labels.count(projects.length)}</span><span>{labels.tag}</span></div>
          </div>
        </header>
        <section className={styles.projects} aria-labelledby="projects-title">
          <div className={styles.inner}>
            <h2 id="projects-title" className={styles.srOnly}>{fr ? "Projets" : "Projects"}</h2>
            <div className={styles.grid}>
              {projects.map((project, i) => <ProjectCard key={project.slug} project={project} index={i} lang={lang} priority={i < 2} />)}
            </div>
            <p className={styles.note}>{labels.note}</p>
          </div>
        </section>
      </div>
    </article>
  );
}
