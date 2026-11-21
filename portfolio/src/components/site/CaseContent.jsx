import Link from "next/link";
import shell from "./EditorialShell.module.css";
import styles from "./CasePage.module.css";
import { CaseGuide } from "./CaseGuide";
import { ProjectCard } from "./ProjectCard";
import { ProjectCover } from "./ProjectCover";
import { RollText } from "./RollText";
import { Words } from "./Words";
import { CASE_SECTIONS, getPortfolioCases, getWorkLabels } from "@/lib/portfolioCases3";

const isExternal = (href) => /^https?:\/\//.test(href);

// Case study template (snapshot → problem → evidence → options → decisions → solution → outcomes →
// reflection) for the three concept projects. The case text is English; on /fr the page chrome is
// French, a short notice says so, and the English content carries lang="en".
export function CaseContent({ project, lang = "en" }) {
  const fr = lang === "fr";
  const prefix = fr ? "/fr" : "";
  const contentLang = project.contentLang && project.contentLang !== lang ? project.contentLang : undefined;
  const sections = CASE_SECTIONS.map(([id, label]) => ({ id, label }));
  const all = getPortfolioCases(lang);
  const links = [
    [project.demoHref, "Live demo"],
    [project.storybookHref, "Storybook"],
    [project.githubHref, "GitHub"],
  ].filter(([href]) => Boolean(href));
  const next = all[(all.findIndex((item) => item.slug === project.slug) + 1) % all.length];

  return (
    <article className={shell.shell}>
      <div className={styles.page}>
        <header className={styles.intro}>
          <div className={styles.inner}>
            <p className={styles.label} data-reveal style={{ "--d": 100 }}>
              <Link href={`${prefix}/work`} className={styles.back}><span aria-hidden="true">←</span> {fr ? "Projets" : "Work"}</Link>
              <span className={styles.badge}>{getWorkLabels(lang).badge}</span>
              <span lang={contentLang}>{project.sector}</span>
            </p>
            {project.notice && <p className={styles.notice} role="note" data-reveal style={{ "--d": 150 }}>{project.notice}</p>}
            <div className={styles.introGrid} data-lines="x" style={{ "--ld": 100 }} lang={contentLang}>
              <h1 data-reveal="words" style={{ "--d": 200 }}><Words lines={[project.title]} /></h1>
              <p className={styles.lead} data-reveal style={{ "--d": 400 }}>{project.headline} {project.summary}</p>
            </div>
            <dl className={styles.snapshot} data-reveal style={{ "--d": 550 }} lang={contentLang}>
              {project.snapshot.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
            </dl>
            {links.length > 0 && (
              <ul className={styles.links} data-reveal style={{ "--d": 600 }} lang={contentLang}>
                {links.map(([href, label]) => (
                  <li key={label}>
                    <a href={href} className={styles.link} {...(isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{label}<span aria-hidden="true"> ↗</span></a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </header>

        <figure className={styles.cover}>
          <div className={styles.inner}>
            <div data-reveal="mask" style={{ "--d": 200 }}><ProjectCover project={project} priority sizes="(max-width: 760px) 100vw, 1400px" /></div>
            <figcaption>{project.cover ? `${fr ? "Image d’ambiance" : "Mood image"} · ${project.cover.credit}` : fr ? "Esquisse d’interface, illustrative" : "Interface sketch, illustrative"}</figcaption>
          </div>
        </figure>

        <div className={`${styles.inner} ${styles.body}`}>
          <CaseGuide sections={sections} label={fr ? "Sections du cas" : "Case sections"} contentLang={contentLang} />
          <div className={styles.sections} lang={contentLang}>
            {sections.map(({ id, label }, i) => (
              <section key={id} id={id} className={styles.section} aria-labelledby={`${id}-title`}>
                <p className={styles.sectionLabel} data-reveal><span className="eyebrow-num">{String(i + 1).padStart(2, "0")}</span> / {label.toUpperCase()}</p>
                {id === "decisions" ? (
                  <>
                    <h2 id={`${id}-title`} className={styles.sectionTitle} data-reveal>What was decided, and why.</h2>
                    <ol className={styles.decisions}>
                      {project.sections.decisions.map(([title, body], n) => (
                        <li key={title} data-reveal style={{ "--d": n * 120 }}><span>{String(n + 1).padStart(2, "0")}</span><div><h3>{title}</h3><p>{body}</p></div></li>
                      ))}
                    </ol>
                  </>
                ) : (
                  <>
                    <h2 id={`${id}-title`} className={styles.srOnly}>{label}</h2>
                    <p className={id === "problem" ? `${styles.text} ${styles.textLead}` : styles.text} data-reveal>{project.sections[id]}</p>
                  </>
                )}
              </section>
            ))}
          </div>
        </div>

        <section className={styles.next} aria-labelledby="next-title">
          <div className={styles.inner}>
            <div className={styles.nextHead}>
              <h2 id="next-title" data-reveal="words"><Words lines={[fr ? "Projet suivant" : "Next project"]} /></h2>
              <Link href={`${prefix}/work`} className={styles.all}><RollText>{fr ? "Tous les projets" : "All work"}</RollText><span aria-hidden="true">↗</span></Link>
            </div>
            <ProjectCard project={next} index={all.indexOf(next)} lang={lang} size="large" />
          </div>
        </section>
      </div>
    </article>
  );
}
