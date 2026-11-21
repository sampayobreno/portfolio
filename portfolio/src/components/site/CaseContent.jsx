import Image from "next/image";
import Link from "next/link";
import shell from "./EditorialShell.module.css";
import styles from "./CasePage.module.css";
import { CaseGuide } from "./CaseGuide";
import { ProjectCard } from "./ProjectCard";
import { ProjectCover } from "./ProjectCover";
import { RollText } from "./RollText";
import { ScrollRegion } from "./ScrollRegion";
import { Words } from "./Words";
import { getCaseSections, getPortfolioCases, getWorkLabels } from "@/lib/portfolioCases3";

const isExternal = (href) => /^https?:\/\//.test(href);
const FIGURE_SIZES = "(max-width: 900px) 100vw, 62vw";

// Section text: a string, or paragraphs where an item may be { list: [...] }. The first section opens with a lead.
function SectionText({ value, lead }) {
  const blocks = Array.isArray(value) ? value : [value];
  return blocks.map((block, i) => {
    if (block && typeof block === "object") {
      return <ul key={i} className={styles.list} data-reveal>{block.list.map((item) => <li key={item}>{item}</li>)}</ul>;
    }
    return <p key={i} className={lead && i === 0 ? `${styles.text} ${styles.textLead}` : styles.text} data-reveal>{block}</p>;
  });
}

// One figure: an image with its alt text and caption, or a short code excerpt. Diagrams and wide grids
// ("scroll") keep a readable size on small screens and scroll sideways inside their own region, which is only focusable
// and named while it actually overflows.
function CaseFigure({ figure, number }) {
  if (figure.code) {
    return (
      <figure className={`${styles.figure} ${styles.codeFigure}`} data-reveal>
        {/* A named, focusable region only while the excerpt is wider than its box (see ScrollRegion). */}
        <ScrollRegion as="pre" className={styles.code} label={`Code excerpt: ${figure.caption}`}><code data-language={figure.language}>{figure.code}</code></ScrollRegion>
        <figcaption className={styles.caption}>{figure.caption}</figcaption>
      </figure>
    );
  }
  const layout = figure.layout === "narrow" ? styles.figureNarrow : "";
  const image = <Image src={figure.src} alt={figure.alt} width={figure.width} height={figure.height} sizes={figure.layout === "narrow" ? "(max-width: 560px) 100vw, 28rem" : FIGURE_SIZES} className={styles.figureImage} />;
  return (
    <figure className={`${styles.figure} ${layout}`} data-reveal>
      {figure.layout === "scroll"
        ? <ScrollRegion className={styles.figureScroll} style={{ "--scroll-width": `${figure.scrollWidth ?? 40}rem` }} label={`Figure ${number}, scrolls sideways`}>{image}</ScrollRegion>
        : image}
      <figcaption className={styles.caption}><span className={styles.figureNumber}>Fig. {number}</span> {figure.caption}</figcaption>
    </figure>
  );
}

// Case study template for the three concept projects. Cases 1 and 2 use the shared sections (problem →
// evidence → options → decisions → solution → outcomes → reflection); a case may bring its own order
// (`sectionOrder`). Figures follow the text of their section. The case text is English; on /fr the page
// chrome is French, a short notice says so, and the English content carries lang="en".
export function CaseContent({ project, lang = "en" }) {
  const fr = lang === "fr";
  const prefix = fr ? "/fr" : "";
  const contentLang = project.contentLang && project.contentLang !== lang ? project.contentLang : undefined;
  const sections = getCaseSections(project).map(([id, label]) => ({ id, label }));
  // Image figures are numbered in reading order; code excerpts are not.
  let figureCount = 0;
  const figuresFor = (id) => (project.figures?.[id] ?? []).map((figure) => ({ figure, number: figure.code ? undefined : ++figureCount }));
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
            <div data-reveal="mask" style={{ "--d": 200 }} lang={contentLang}><ProjectCover project={project} priority alt={project.cover?.alt} sizes="(max-width: 760px) 100vw, 1400px" /></div>
            {project.cover
              ? <figcaption lang={contentLang}>{project.cover.credit}</figcaption>
              : <figcaption>{fr ? "Esquisse d’interface, illustrative" : "Interface sketch, illustrative"}</figcaption>}
          </div>
        </figure>

        <div className={`${styles.inner} ${styles.body}`}>
          <CaseGuide sections={sections} label={fr ? "Sections du cas" : "Case sections"} contentLang={contentLang} />
          <div className={styles.sections} lang={contentLang}>
            {sections.map(({ id, label }, i) => {
              const figures = figuresFor(id);
              return (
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
                      <div className={styles.prose}><SectionText value={project.sections[id]} lead={i === 0} /></div>
                    </>
                  )}
                  {figures.length > 0 && (
                    <div className={styles.figures}>
                      {figures.map(({ figure, number }) => <CaseFigure key={figure.src ?? figure.caption} figure={figure} number={number} />)}
                    </div>
                  )}
                </section>
              );
            })}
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
