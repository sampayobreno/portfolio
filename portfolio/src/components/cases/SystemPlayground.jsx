"use client";

import { useMemo, useState } from "react";
import { FIGMA_SYSTEM_URL } from "@/lib/site";

const TOKENS = [
  ["color.surface.canvas", "#F6F6F4", "#0D0E10", "bg-canvas"],
  ["color.ink.primary", "#111214", "#F4F4F2", "text-ink"],
  ["color.accent.cobalt", "#2F5BFF", "#2F5BFF", "bg-accent"],
  ["space.1", "4px", "4px", "p-1"],
  ["space.4", "16px", "16px", "p-4"],
  ["font.sans", "Geist", "Geist", "font-sans"],
  ["font.mono", "Geist Mono", "Geist Mono", "font-mono"],
  ["layout.columns", "12", "12", "grid-cols-12"],
];

const RULES = `AI AGENT GOVERNANCE — System-to-Code
1. Use only semantic tokens from this table. Never invent hex, radius or spacing.
2. Surfaces: #F6F6F4 light / #0D0E10 dark. Ink: #111214 / #F4F4F2. Accent: #2F5BFF.
3. Type: Geist for UI, Geist Mono for labels and token names. 4px spacing grid. 12-column layout.
4. Every control needs default, hover, focus-visible, disabled and loading where the action is async.
5. Errors must be recoverable: keep the draft, name the problem, offer one next action.
6. Do not claim the Figma file contains components. It currently hosts 01 · Foundations & Tokens only.
7. Interactive components live in the React/TypeScript playground on this page.`;

const COPY = {
  en: {
    title: "System-to-Code · token inspector",
    figma: "Open live Figma Design System",
    note: "The Figma file currently hosts 01 · Foundations & Tokens (54 primitives, 41 semantic tokens, Light + parallel Dark). Interactive components live in this React/TypeScript playground.",
    theme: "Theme",
    density: "Density",
    contrast: "Contrast",
    copy: "Copy governance rules",
    copied: "Copied",
    button: "Save handover",
    loading: "Saving…",
    input: "Room number",
    error: "Room 318 is still occupied. Draft kept — choose another room or hold.",
    retry: "Keep draft and retry",
    alert: "Status: late arrival hold is active.",
    palette: "Command palette preview",
    card: "Operational handover card",
  },
  fr: {
    title: "System-to-Code · inspecteur de tokens",
    figma: "Ouvrir le Design System Figma live",
    note: "Le fichier Figma héberge actuellement 01 · Foundations & Tokens (54 primitives, 41 tokens sémantiques, Light + collection Dark parallèle). Les composants interactifs vivent dans ce playground React/TypeScript.",
    theme: "Thème",
    density: "Densité",
    contrast: "Contraste",
    copy: "Copier les règles de gouvernance",
    copied: "Copié",
    button: "Enregistrer la relève",
    loading: "Enregistrement…",
    input: "Numéro de chambre",
    error: "La chambre 318 est encore occupée. Brouillon conservé — choisir une autre chambre ou maintenir.",
    retry: "Conserver le brouillon et réessayer",
    alert: "État : la tenue d’arrivée tardive est active.",
    palette: "Aperçu de la palette de commandes",
    card: "Carte de relève opérationnelle",
  },
};

export function SystemPlayground({ lang = "en" }) {
  const t = COPY[lang] || COPY.en;
  const [theme, setTheme] = useState("light");
  const [density, setDensity] = useState("comfortable");
  const [contrast, setContrast] = useState("aa");
  const [loading, setLoading] = useState(false);
  const [room, setRoom] = useState("318");
  const [invalid, setInvalid] = useState(true);
  const [copied, setCopied] = useState(false);

  const previewStyle = useMemo(() => ({
    background: theme === "dark" ? "#0D0E10" : "#F6F6F4",
    color: theme === "dark" ? "#F4F4F2" : "#111214",
  }), [theme]);

  return (
    <div className="tool-shell sys-playground">
      <div className="tool-bar">
        <strong>{t.title}</strong>
        <a href={FIGMA_SYSTEM_URL} target="_blank" rel="noopener noreferrer">{t.figma} ↗</a>
      </div>
      <p className="banner">{t.note}</p>
      <div className="sys-toolbar" role="group" aria-label="Token switches">
        <button type="button" className="switch" aria-pressed={theme === "light"} onClick={() => setTheme("light")}>{t.theme}: light</button>
        <button type="button" className="switch" aria-pressed={theme === "dark"} onClick={() => setTheme("dark")}>{t.theme}: dark</button>
        <button type="button" className="switch" aria-pressed={density === "compact"} onClick={() => setDensity("compact")}>{t.density}: compact</button>
        <button type="button" className="switch" aria-pressed={density === "comfortable"} onClick={() => setDensity("comfortable")}>{t.density}: comfortable</button>
        <button type="button" className="switch" aria-pressed={contrast === "aa"} onClick={() => setContrast("aa")}>{t.contrast}: AA</button>
        <button type="button" className="switch" aria-pressed={contrast === "aaa"} onClick={() => setContrast("aaa")}>{t.contrast}: AAA</button>
      </div>
      <div className="sys-grid">
        <div>
          <div className="token-scroll">
          <table className="token-table">
            <caption className="muted">Figma Variables → CSS custom properties → Tailwind names</caption>
            <thead>
              <tr><th>Token</th><th>Light</th><th>Dark</th><th>Tailwind</th></tr>
            </thead>
            <tbody>
              {TOKENS.map((row) => (
                <tr key={row[0]}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
          </div>
          <p className="muted">Documented scale: 54 primitives · 41 semantic tokens · Geist & Geist Mono · 4px grid · 12 columns.</p>
        </div>
        <div className="sys-preview" data-theme={theme} data-density={density} data-contrast={contrast} style={previewStyle}>
          <div className="atelier-actions">
            <button type="button" className="sys-btn" disabled={loading} onClick={() => { setLoading(true); window.setTimeout(() => setLoading(false), 900); }}>
              {loading ? t.loading : t.button}
            </button>
            <button type="button" className="sys-btn" disabled>{lang === "fr" ? "Désactivé" : "Disabled"}</button>
          </div>
          <label htmlFor="sys-room">{t.input}</label>
          <input id="sys-room" className="sys-input" value={room} aria-invalid={invalid} aria-describedby={invalid ? "sys-room-error" : undefined} onChange={(event) => { setRoom(event.target.value); setInvalid(event.target.value === "318"); }} />
          {invalid && (
            <div className="banner" data-tone="alert" id="sys-room-error" role="alert">
              <p>{t.error}</p>
              <button type="button" onClick={() => setInvalid(true)}>{t.retry}</button>
            </div>
          )}
          <p className="alert-banner" role="status">{t.alert}</p>
          <div className="palette">
            <strong>{t.palette}</strong>
            <p className="muted">⌘K · Assign room · Hold late arrival · Escalate overbooking</p>
          </div>
          <article className="handover-card">
            <strong>{t.card}</strong>
            <p>OPS-1842 · Night desk → Morning desk</p>
            <p className="muted">Owner, next action and language stay on the card.</p>
          </article>
        </div>
      </div>
      <div className="sys-rules">
        <pre className="banner" tabIndex={0}>{RULES}</pre>
        <button type="button" className="atelier-btn" onClick={async () => {
          try {
            await navigator.clipboard.writeText(RULES);
            setCopied(true);
          } catch {
            setCopied(false);
          }
        }}>{copied ? t.copied : t.copy}</button>
      </div>
    </div>
  );
}
