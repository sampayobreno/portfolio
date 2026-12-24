"use client";

import { useMemo, useState } from "react";

const BEFORE = [
  { id: "b1", title: "Open reservation modal", clicks: 1 },
  { id: "b2", title: "Open guest profile modal", clicks: 1 },
  { id: "b3", title: "Open room assignment modal", clicks: 1 },
  { id: "b4", title: "Overbooking alert modal", clicks: 1 },
  { id: "b5", title: "Reassignment modal", clicks: 1 },
  { id: "b6", title: "Save — conflict toast, draft lost", clicks: 1, fail: true },
];

const AFTER = [
  { id: "a1", title: "Review guest, stay and exception on one surface", clicks: 1 },
  { id: "a2", title: "Compare candidate rooms and blocked reasons", clicks: 1 },
  { id: "a3", title: "Confirm reassignment", clicks: 1 },
  { id: "a4", title: "Conflict: keep draft and reload latest room state", clicks: 1, recover: true },
];

const COPY = {
  en: {
    title: "PMS check-in · before / after comparator",
    note: "Independent teardown of a high-stakes hospitality exception flow. No vendor or employer is named. Counts are interaction steps in this prototype, not client metrics.",
    before: "Legacy fragmented flow",
    after: "Redesigned recoverable flow",
    split: "Split view",
    onlyBefore: "Before only",
    onlyAfter: "After only",
    next: "Next step",
    reset: "Reset",
    clicks: "Clicks",
    recovery: "Error recovery",
    lost: "Draft lost — restart the stay",
    kept: "Draft kept — one recovery action",
    aiTitle: "AI workflow: where AI accelerated vs. where I corrected it",
    ai: [
      ["Accelerated", "First flow map, WCAG 2.2 checklist draft, and empty/error copy variants."],
      ["Corrected", "Room-status rules, overbooking authority, and late-arrival hold — the model flattened these into a single “assign next room” step."],
      ["Corrected", "Keyboard order and focus return after the conflict. The generated flow trapped focus in a success toast."],
      ["Removed", "Invented occupancy percentages and vendor claims. This teardown reports only observable prototype steps."],
    ],
  },
  fr: {
    title: "Enregistrement PMS · comparateur avant / après",
    note: "Teardown indépendant d’un parcours d’exception hôtelier à fort enjeu. Aucun éditeur ni employeur n’est nommé. Les comptes sont des étapes de ce prototype, pas des métriques client.",
    before: "Parcours hérité fragmenté",
    after: "Parcours redesigné et récupérable",
    split: "Vue partagée",
    onlyBefore: "Avant seulement",
    onlyAfter: "Après seulement",
    next: "Étape suivante",
    reset: "Réinitialiser",
    clicks: "Clics",
    recovery: "Reprise d’erreur",
    lost: "Brouillon perdu — recommencer le séjour",
    kept: "Brouillon conservé — une action de reprise",
    aiTitle: "Workflow IA : où l’IA a accéléré, où j’ai corrigé",
    ai: [
      ["Accéléré", "Première carte de flux, brouillon de checklist WCAG 2.2 et variantes de textes vides/erreur."],
      ["Corrigé", "Règles d’état de chambre, autorité de surréservation et tenue d’arrivée tardive — le modèle les avait aplaties en « assigner la chambre suivante »."],
      ["Corrigé", "Ordre clavier et retour du focus après le conflit. Le flux généré piégeait le focus dans un toast de succès."],
      ["Retiré", "Pourcentages d’occupation et affirmations éditeur inventés. Ce teardown ne rapporte que les étapes observables du prototype."],
    ],
  },
};

export function PmsComparator({ lang = "en" }) {
  const t = COPY[lang] || COPY.en;
  const [mode, setMode] = useState("split");
  const [beforeStep, setBeforeStep] = useState(0);
  const [afterStep, setAfterStep] = useState(0);

  const beforeClicks = useMemo(() => BEFORE.slice(0, beforeStep).reduce((sum, step) => sum + step.clicks, 0), [beforeStep]);
  const afterClicks = useMemo(() => AFTER.slice(0, afterStep).reduce((sum, step) => sum + step.clicks, 0), [afterStep]);

  return (
    <div className="tool-shell">
      <div className="tool-bar">
        <strong>{t.title}</strong>
        <div className="atelier-actions">
          <button type="button" className="chip" aria-pressed={mode === "split"} onClick={() => setMode("split")}>{t.split}</button>
          <button type="button" className="chip" aria-pressed={mode === "before"} onClick={() => setMode("before")}>{t.onlyBefore}</button>
          <button type="button" className="chip" aria-pressed={mode === "after"} onClick={() => setMode("after")}>{t.onlyAfter}</button>
        </div>
      </div>
      <p className="banner">{t.note}</p>
      <div className="pms-compare" style={mode === "split" ? undefined : { gridTemplateColumns: "1fr" }}>
        {mode !== "after" && (
          <section className="pms-pane" aria-labelledby="pms-before">
            <h3 id="pms-before">{t.before}</h3>
            <p>{t.clicks}: {beforeClicks} · {t.recovery}: {beforeStep >= BEFORE.length ? t.lost : "—"}</p>
            <div className="pms-steps">
              {BEFORE.map((step, index) => (
                <span key={step.id} className="chip" aria-pressed={index < beforeStep}>{index + 1}</span>
              ))}
            </div>
            <p>{beforeStep === 0 ? (lang === "fr" ? "Parcours non commencé" : "Flow not started") : BEFORE[beforeStep - 1].title}</p>
            {beforeStep >= BEFORE.length && <p className="banner" data-tone="alert" role="alert">{t.lost}</p>}
            <div className="atelier-actions">
              <button type="button" className="atelier-btn" disabled={beforeStep >= BEFORE.length} onClick={() => setBeforeStep((value) => Math.min(value + 1, BEFORE.length))}>{t.next}</button>
              <button type="button" onClick={() => setBeforeStep(0)}>{t.reset}</button>
            </div>
          </section>
        )}
        {mode !== "before" && (
          <section className="pms-pane" aria-labelledby="pms-after">
            <h3 id="pms-after">{t.after}</h3>
            <p>{t.clicks}: {afterClicks} · {t.recovery}: {afterStep >= AFTER.length ? t.kept : "—"}</p>
            <div className="pms-steps">
              {AFTER.map((step, index) => (
                <span key={step.id} className="chip" aria-pressed={index < afterStep}>{index + 1}</span>
              ))}
            </div>
            <p>{afterStep === 0 ? (lang === "fr" ? "Parcours non commencé" : "Flow not started") : AFTER[afterStep - 1].title}</p>
            {afterStep >= AFTER.length && <p className="banner" role="status">{t.kept}</p>}
            <div className="atelier-actions">
              <button type="button" className="atelier-btn" disabled={afterStep >= AFTER.length} onClick={() => setAfterStep((value) => Math.min(value + 1, AFTER.length))}>{t.next}</button>
              <button type="button" onClick={() => setAfterStep(0)}>{t.reset}</button>
            </div>
          </section>
        )}
      </div>
      <section className="pms-ai" aria-labelledby="ai-corrections">
        <h3 id="ai-corrections">{t.aiTitle}</h3>
        <div className="tradeoff-grid pms-ai-grid">
          {t.ai.map(([label, body]) => (
            <article key={label + body}>
              <h3>{label}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
