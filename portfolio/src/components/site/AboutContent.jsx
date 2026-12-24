import Image from "next/image";
import Link from "next/link";
import { getT } from "@/lib/i18n";
import { BASE_LINE, LANGUAGES_LINE } from "@/lib/site";

export function AboutContent({ lang = "en" }) {
  const fr = lang === "fr";
  const prefix = fr ? "/fr" : "";
  const t = getT(lang);

  const trajectory = fr
    ? [
        ["2017 — 2020", "Réception · ibis, ibis Styles & ibis budget, Rennes", "Soutien client multilingue, exactitude des réservations, relèves de quart et systèmes opérationnels Accor."],
        ["2020 — 2023", "Designer UX/UI indépendant · France", "Cadrage, architecture de l’information, prototypes et décisions expliquées directement aux clients."],
        ["2023 — 2024", "Services clients & opérations · Travelodge, Valence", "Dossiers multilingues en personne, par téléphone et par voie numérique, avec suivi des actions ouvertes."],
        ["2024 — 2026", "Réception et back-office · Moontels, Valence", "Écarts de réservation, facturation et service dans ICNEA, Salesforce et les outils internes."],
      ]
    : [
        ["2017 — 2020", "Front office · ibis, ibis Styles & ibis budget, Rennes", "Multilingual guest support, reservation accuracy, shift handovers and Accor operational systems."],
        ["2020 — 2023", "Freelance UX/UI designer · France", "Framing, information architecture, prototypes and design decisions explained directly to clients."],
        ["2023 — 2024", "Guest services & operations · Travelodge, Valencia", "Multilingual cases across in-person, phone and digital channels, with open-action follow-up."],
        ["2024 — 2026", "Front & back office · Moontels, Valencia", "Reservation, billing and service discrepancies across ICNEA, Salesforce and internal tools."],
      ];

  return (
    <article className="atelier">
      <header className="atelier-hero" id="about-overview">
        <p className="atelier-kicker">{fr ? "À propos" : "About"}</p>
        <h1>{fr ? "Designer produit & Design engineer." : "Product Designer & Design Engineer."}</h1>
        <p className="atelier-lead">
          {fr
            ? "Je conçois pour le moment où une opération réelle devient une décision d’interface — puis je construis l’outil qui permet de la vérifier."
            : "I design for the moment a real operation becomes an interface decision — then I build the tool that lets someone verify it."}
        </p>
        <p className="atelier-meta">
          <span>{BASE_LINE[lang]}</span>
          <span>{LANGUAGES_LINE[lang]}</span>
        </p>
      </header>

      <figure className="case-cover" style={{ maxWidth: 420, aspectRatio: "4 / 5" }}>
        <Image src="/images/breno-portrait.png" alt={fr ? "Portrait de Breno Sampaio" : "Portrait of Breno Sampaio"} width={960} height={1200} priority sizes="420px" />
      </figure>

      <section className="atelier-section" id="perspective">
        <p className="atelier-kicker">01 / {fr ? "Perspective" : "Perspective"}</p>
        <h2>{fr ? "La clarté sous contrainte réelle." : "Clarity under real constraints."}</h2>
        <p className="atelier-lead">
          {fr
            ? "Les opérations m’ont montré où les produits cassent : information fragmentée, responsabilité floue, relève incomplète. Le design produit commence là."
            : "Operations showed me where products break: fragmented information, unclear ownership, incomplete handovers. Product design starts there."}
        </p>
      </section>

      <section className="atelier-section" id="timeline">
        <p className="atelier-kicker">02 / {fr ? "Parcours" : "Trajectory"}</p>
        <h2>{fr ? "Des faits, pas une légende." : "Facts, not a legend."}</h2>
        <div className="about-timeline">
          {trajectory.map(([dates, title, body]) => (
            <article key={dates}>
              <span className="muted">{dates}</span>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="atelier-section" id="practice">
        <p className="atelier-kicker">03 / {fr ? "Pratique" : "Practice"}</p>
        <h2>{fr ? "Design engineering, pas un carnet d’esquisses." : "Design engineering, with working software as proof."}</h2>
        <p className="atelier-lead">
          {fr
            ? "Je prototype en React, TypeScript et Tailwind CSS. Cursor, Claude et Figma Variables / MCP accélèrent l’exploration. Je corrige les règles métier, l’accessibilité WCAG 2.2 et tout claim que le modèle invente."
            : "I prototype in React, TypeScript and Tailwind CSS. Cursor, Claude and Figma Variables / MCP accelerate exploration. I correct business rules, WCAG 2.2 accessibility, and any claim the model invents."}
        </p>
        <p className="lang-line">{LANGUAGES_LINE[lang]}</p>
      </section>

      <section className="atelier-section" id="about-closing">
        <h2>{fr ? "Échangeons." : "Let’s talk."}</h2>
        <div className="atelier-actions">
          <Link href={fr ? "/fr#contact" : "/#contact"} className="atelier-btn">{fr ? "Contact" : "Start a conversation"}</Link>
          <a href={t.resume.href} download={t.resume.fileName} className="atelier-btn atelier-btn--ghost">{fr ? "CV" : "Résumé"}</a>
          <Link href={`${prefix}/work`} className="atelier-btn atelier-btn--ghost">{fr ? "Cas" : "Work"}</Link>
        </div>
      </section>
    </article>
  );
}
