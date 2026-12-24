import Image from "next/image";
import Link from "next/link";
import { getCases } from "@/lib/cases";

export function WorkContent({ lang = "en" }) {
  const fr = lang === "fr";
  const prefix = fr ? "/fr" : "";
  const cases = getCases(lang);

  return (
    <article className="atelier">
      <header className="atelier-hero">
        <p className="atelier-kicker">{fr ? "Cas sélectionnés" : "Selected work"}</p>
        <h1>{fr ? "Le logiciel live est la preuve." : "The live software is the proof."}</h1>
        <p className="atelier-lead">
          {fr
            ? "Trois cas honnêtes : un outil opérationnel livré, un design system Figma ↔ code, un teardown PMS avec redesign fonctionnel."
            : "Three honest cases: a shipped operational tool, a Figma ↔ code design system, and a PMS teardown with a functional redesign."}
        </p>
      </header>
      <div className="case-grid">
        {cases.map((project, index) => (
          <Link key={project.slug} href={`${prefix}/work/${project.slug}`} className="case-card">
            <div className="case-card__media">
              <Image src={project.image} alt={`${project.title} — ${project.headline}`} width={1152} height={720} priority sizes="(max-width: 960px) 100vw, 1200px" />
            </div>
            <div className="case-card__meta">
              <span className="case-card__index">{project.index}</span>
              <div>
                <h2>{project.title}</h2>
                <p>{project.headline}</p>
              </div>
              <span className="case-card__label">{project.label}</span>
            </div>
          </Link>
        ))}
      </div>
    </article>
  );
}
