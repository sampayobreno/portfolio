import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/site/ContactForm";
import { getCases } from "@/lib/cases";
import { getT } from "@/lib/i18n";
import { BASE_LINE, EMAIL, GITHUB_URL, LANGUAGES_LINE, LINKEDIN_URL } from "@/lib/site";

export function HomeContent({ lang = "en" }) {
  const fr = lang === "fr";
  const prefix = fr ? "/fr" : "";
  const t = getT(lang);
  const cases = getCases(lang);

  return (
    <div className="atelier">
      <section className="atelier-hero" id="top" aria-labelledby="hero-title">
        <p className="atelier-kicker">{fr ? "Designer produit & Design engineer · Valence" : "Product Designer & Design Engineer · Valencia"}</p>
        <h1 id="hero-title">{fr ? <>Des produits complexes, <em>rendus opérables.</em></> : <>Complex products, <em>made operable.</em></>}</h1>
        <p className="atelier-lead">
          {fr
            ? "Je conçois et je construis des outils opérationnels, des design systems prêts pour l’IA et des teardowns SaaS. La preuve est le logiciel live sur chaque page de cas."
            : "I design and build operational tools, AI-ready design systems and surgical SaaS teardowns. The proof is the live software on each case page."}
        </p>
        <p className="atelier-meta">
          <span>{BASE_LINE[lang]}</span>
          <span>{LANGUAGES_LINE[lang]}</span>
        </p>
        <div className="atelier-actions">
          <Link href={`${prefix}/work`} className="atelier-btn">{fr ? "Voir les cas" : "View cases"} <span aria-hidden="true">↗</span></Link>
          <Link href={`${prefix}/about`} className="atelier-btn atelier-btn--ghost">{fr ? "À propos" : "About"} <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <section className="atelier-section" id="work" aria-labelledby="home-work-title">
        <div className="atelier-section__head">
          <div>
            <p className="atelier-kicker">01 / {fr ? "Cas" : "Selected work"}</p>
            <h2 id="home-work-title">{fr ? "Trois preuves live." : "Three live proofs."}</h2>
          </div>
          <p>{fr ? "Outil opérationnel, design system et teardown. Aucun employeur fictif, aucune métrique inventée." : "Live operational tool, design system and teardown. No fictional employers, no invented metrics."}</p>
        </div>
        <div className="case-grid">
          {cases.map((project, index) => (
            <Link key={project.slug} href={`${prefix}/work/${project.slug}`} className="case-card">
              <div className="case-card__media">
                <Image src={project.image} alt={`${project.title} — ${project.headline}`} width={1152} height={720} priority sizes="(max-width: 960px) 100vw, 1200px" />
              </div>
              <div className="case-card__meta">
                <span className="case-card__index">{project.index}</span>
                <div>
                  <h3>{project.title}</h3>
                  <p>{project.headline}</p>
                </div>
                <span className="case-card__label">{project.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="atelier-section" id="approach" aria-labelledby="approach-title">
        <div className="atelier-section__head">
          <div>
            <p className="atelier-kicker">02 / {fr ? "Workflow AI-native" : "AI-native workflow"}</p>
            <h2 id="approach-title">{fr ? "L’IA accélère. Le jugement reste ici." : "AI accelerates. Judgement stays here."}</h2>
          </div>
          <p>{fr ? "Cursor, Claude, Figma Variables / MCP, React, TypeScript, Tailwind CSS et WCAG 2.2 — avec les corrections visibles." : "Cursor, Claude, Figma Variables / MCP, React, TypeScript, Tailwind CSS and WCAG 2.2 — with the corrections left visible."}</p>
        </div>
        <div className="workflow-grid">
          <article>
            <h3>{fr ? "Prototyper en code" : "Prototype in code"}</h3>
            <p>{fr ? "Les états, le clavier et la reprise d’erreur se testent dans une interface réelle, pas dans une capture." : "States, keyboard flow and error recovery are tested in a working interface, not a screenshot."}</p>
          </article>
          <article>
            <h3>{fr ? "Tokens pour humains et agents" : "Tokens for humans and agents"}</h3>
            <p>{fr ? "Variables Figma → CSS → noms Tailwind, plus des règles de gouvernance pour Cursor et Claude." : "Figma Variables → CSS → Tailwind names, plus governance rules that keep Cursor and Claude on-system."}</p>
          </article>
          <article>
            <h3>{fr ? "Corriger ce que l’IA aplatit" : "Correct what AI flattens"}</h3>
            <p>{fr ? "Règles métier, contraste, focus et claims inventés sont relus avant publication." : "Business rules, contrast, focus order and invented claims are reviewed before anything ships."}</p>
          </article>
        </div>
      </section>

      <section className="atelier-section" id="about" aria-labelledby="about-title">
        <div className="atelier-section__head">
          <div>
            <p className="atelier-kicker">03 / {fr ? "À propos" : "About"}</p>
            <h2 id="about-title">{fr ? "Opérations d’abord. Produit ensuite." : "Operations first. Product after."}</h2>
          </div>
          <p>{fr ? "Huit ans d’opérations multilingues en France et en Espagne, puis design produit et design engineering." : "Eight years of multilingual operations in France and Spain, then product design and design engineering."}</p>
        </div>
        <p><Link href={`${prefix}/about`} className="atelier-btn atelier-btn--ghost">{fr ? "Lire le parcours" : "Read the background"} ↗</Link></p>
      </section>

      <section className="atelier-section" id="contact" aria-labelledby="contact-title" tabIndex={-1}>
        <div className="atelier-section__head">
          <div>
            <p className="atelier-kicker">04 / Contact</p>
            <h2 id="contact-title">{fr ? "Parlons d’un produit." : "Let’s talk product."}</h2>
          </div>
          <p>{fr ? "Postes Product Designer / Design Engineer · Remote EU / Spain / Hybrid Valencia." : "Product Designer / Design Engineer roles · Remote EU / Spain / Hybrid Valencia."}</p>
        </div>
        <div className="contact-grid">
          <div>
            <p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
            <p><a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></p>
            <p><a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub ↗</a></p>
            <p><a href={t.resume.href} download={t.resume.fileName}>{fr ? "Télécharger le CV" : "Download résumé"} ↓</a></p>
            <p>{BASE_LINE[lang]}</p>
          </div>
          <ContactForm lang={lang} />
        </div>
      </section>
    </div>
  );
}
