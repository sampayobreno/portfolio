import Link from "next/link";
import { CaseCover } from "@/components/site/CaseCover";
import { PmsComparator } from "@/components/cases/PmsComparator";
import { RelayOpsConsole } from "@/components/cases/RelayOpsConsole";
import { SystemPlayground } from "@/components/cases/SystemPlayground";
import { getCase, getCases } from "@/lib/cases";
import { FIGMA_SYSTEM_URL } from "@/lib/site";

export function CaseStudy({ slug, lang = "en" }) {
  const project = getCase(slug, lang);
  const fr = lang === "fr";
  const prefix = fr ? "/fr" : "";
  const all = getCases(lang);
  const next = all[(all.findIndex((item) => item.slug === slug) + 1) % all.length];

  return (
    <article className="atelier">
      <header className="case-hero">
        <p className="atelier-kicker">
          <Link href={`${prefix}/work`}>{fr ? "Projets" : "Work"}</Link>
          {" · "}
          {project.label}
        </p>
        <h1>{project.title}</h1>
        <p className="atelier-lead">{project.headline}</p>
        <p className="atelier-meta">
          <span>{project.role}</span>
          <span>{project.sector}</span>
          <span>{project.year}</span>
        </p>
      </header>

      <CaseCover src={project.image} alt={`${project.title} — ${project.headline}`} priority />

      <div className="case-layout">
        <div className="case-copy">
          <dl className="facts-grid">
            {project.snapshot.map(([term, value]) => (
              <div key={term}><dt>{term}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          <h2 style={{ marginTop: "2rem" }}>{fr ? "Problème opérationnel" : "Operational problem"}</h2>
          <p>{project.problem}</p>
          {slug === "system-to-code" && (
            <p>
              <a href={FIGMA_SYSTEM_URL} target="_blank" rel="noopener noreferrer">
                {fr ? "Fichier Figma live · 01 · Foundations & Tokens" : "Live Figma file · 01 · Foundations & Tokens"} ↗
              </a>
            </p>
          )}
        </div>
        <div className="case-tool">
          {slug === "relay-ops" && <RelayOpsConsole lang={lang} />}
          {slug === "system-to-code" && <SystemPlayground lang={lang} />}
          {slug === "pms-checkin" && <PmsComparator lang={lang} />}
        </div>
      </div>

      <section className="atelier-section">
        <p className="atelier-kicker">{fr ? "Trois compromis" : "Three hard trade-offs"}</p>
        <div className="tradeoff-grid">
          {project.tradeoffs.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p><strong>{fr ? "Choix" : "Choice"}:</strong> {item.choice}</p>
              <p><strong>{fr ? "Sacrifié" : "Sacrificed"}:</strong> {item.sacrificed}</p>
              <p><strong>{fr ? "Résultat" : "Outcome"}:</strong> {item.outcome}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="atelier-section">
        <p className="atelier-kicker">{fr ? "États limites" : "Edge-case states"}</p>
        <ul>
          {project.states.map((state) => <li key={state}>{state}</li>)}
        </ul>
        <h2>{fr ? "Workflow AI-native" : "AI-native build workflow"}</h2>
        <p className="atelier-lead">{project.workflow}</p>
      </section>

      <section className="atelier-section">
        <p className="atelier-kicker">{fr ? "Cas suivant" : "Next case"}</p>
        <Link href={`${prefix}/work/${next.slug}`} className="atelier-btn">{next.title} ↗</Link>
      </section>
    </article>
  );
}
