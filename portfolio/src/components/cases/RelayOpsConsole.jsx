"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const TICKETS = [
  { id: "OPS-1842", lang: "ES", channel: "WhatsApp", title: "Late arrival — room 318 still occupied", owner: "Night desk", status: "open", next: "Hold room and confirm 23:40 arrival", confidence: 0.86, suggestion: "Keep the hold, message housekeeping, confirm ETA with the guest." },
  { id: "OPS-1843", lang: "FR", channel: "Email", title: "Demande de départ tardif — note chambre en attente", owner: "Unassigned", status: "open", next: "", confidence: 0.61, suggestion: "Assign reception, ask housekeeping for a 14:00 release." },
  { id: "OPS-1844", lang: "PT", channel: "PMS", title: "Hóspede pede troca — ar-condicionado parado", owner: "Maintenance", status: "open", next: "Inspect 412 before moving guest", confidence: 0.78, suggestion: "Keep maintenance as owner and offer a ready room if repair exceeds 30 min." },
  { id: "OPS-1845", lang: "EN", channel: "Phone", title: "Overbooking risk — two arrivals, one clean double", owner: "Supervisor", status: "escalated", next: "Offer documented reassignment", confidence: 0.54, suggestion: "Escalate: inventory conflict needs supervisor authority." },
  { id: "OPS-1846", lang: "ES", channel: "Web", title: "Factura con cargo duplicado en folio 207", owner: "Back office", status: "open", next: "Verify folio before refund", confidence: 0.91, suggestion: "Do not refund yet — compare folio lines and attach the duplicate evidence." },
  { id: "OPS-1847", lang: "FR", channel: "WhatsApp", title: "Client bloqué — clé non programmée", owner: "Night desk", status: "open", next: "Reissue key and log the door event", confidence: 0.83, suggestion: "Reissue the key, then record the door event for the morning shift." },
];

function localizeOwner(owner, lang) {
  if (lang !== "fr") return owner;
  return ({ "Night desk": "Réception de nuit", Unassigned: "Non assigné", Maintenance: "Maintenance", Supervisor: "Supervision", "Back office": "Back-office" })[owner] || owner;
}

function localizeStatus(status, lang) {
  if (lang !== "fr") return status;
  return ({ open: "ouvert", escalated: "escaladé", resolved: "résolu" })[status] || status;
}

const COPY = {
  en: {
    title: "Relay Ops · live console",
    synthetic: "Synthetic operational tickets · no client records",
    search: "Search queue",
    all: "All",
    empty: "No tickets match this filter.",
    shortcuts: "J/K move · / search · E resolve or escalate · A AI triage",
    fullscreen: "Full screen",
    exit: "Exit full screen",
    collide: "Simulate handover collision",
    recover: "Reload latest handover and keep the draft",
    conflict: "Handover collision: morning desk saved this ticket 12 seconds ago. Your draft is kept.",
    resolve: "Resolve",
    escalate: "Escalate",
    needOwner: "Add an owner and next action before resolve.",
    ai: "AI triage",
    suggestion: "Suggested next step",
    confidence: "Confidence",
    override: "Human override",
    apply: "Apply suggestion",
    audit: "Audit trail",
    owner: "Owner",
    next: "Next action",
    status: "Status",
  },
  fr: {
    title: "Relay Ops · console live",
    synthetic: "Tickets opérationnels synthétiques · aucun dossier client",
    search: "Rechercher dans la file",
    all: "Tous",
    empty: "Aucun ticket ne correspond à ce filtre.",
    shortcuts: "J/K naviguer · / rechercher · E résoudre ou escalader · A triage IA",
    fullscreen: "Plein écran",
    exit: "Quitter le plein écran",
    collide: "Simuler une collision de relève",
    recover: "Recharger la dernière relève et conserver le brouillon",
    conflict: "Collision de relève : la réception du matin a enregistré ce ticket il y a 12 secondes. Votre brouillon est conservé.",
    resolve: "Résoudre",
    escalate: "Escalader",
    needOwner: "Ajoutez un responsable et une prochaine action avant de résoudre.",
    ai: "Triage IA",
    suggestion: "Prochaine étape suggérée",
    confidence: "Confiance",
    override: "Correction humaine",
    apply: "Appliquer la suggestion",
    audit: "Piste d’audit",
    owner: "Responsable",
    next: "Prochaine action",
    status: "État",
  },
};

export function RelayOpsConsole({ lang = "en" }) {
  const t = COPY[lang] || COPY.en;
  const searchRef = useRef(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [index, setIndex] = useState(0);
  const [tickets, setTickets] = useState(TICKETS);
  const [aiOpen, setAiOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [draftNext, setDraftNext] = useState(TICKETS[0].next);
  const [audit, setAudit] = useState([{ at: "22:14", text: "Queue opened with synthetic shift data." }]);

  const visible = useMemo(() => {
    return tickets.filter((ticket) => {
      const langOk = filter === "ALL" || ticket.lang === filter;
      const q = query.trim().toLowerCase();
      const textOk = !q || `${ticket.id} ${ticket.title} ${ticket.owner}`.toLowerCase().includes(q);
      return langOk && textOk && ticket.status !== "resolved";
    });
  }, [tickets, filter, query]);

  const current = visible[Math.min(index, Math.max(visible.length - 1, 0))] || null;
  const currentId = current?.id;
  const currentNext = current?.next;

  useEffect(() => {
    setIndex(0);
  }, [filter, query]);

  useEffect(() => {
    if (currentId) setDraftNext(currentNext);
  }, [currentId, currentNext]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape" && fullscreen) {
        setFullscreen(false);
        return;
      }
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName);
      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
        return;
      }
      if (typing) return;
      if (event.key === "j" || event.key === "J") {
        event.preventDefault();
        setIndex((value) => Math.min(value + 1, Math.max(visible.length - 1, 0)));
      }
      if (event.key === "k" || event.key === "K") {
        event.preventDefault();
        setIndex((value) => Math.max(value - 1, 0));
      }
      if (event.key === "a" || event.key === "A") {
        event.preventDefault();
        setAiOpen((value) => !value);
      }
      if (event.key === "e" || event.key === "E") {
        event.preventDefault();
        if (!current) return;
        if (!current.owner || current.owner === "Unassigned" || !draftNext.trim()) {
          setAudit((items) => [{ at: now(), text: t.needOwner }, ...items]);
          return;
        }
        updateTicket(current.id, { status: current.status === "escalated" ? "resolved" : "escalated", next: draftNext });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function now() {
    return new Date().toLocaleTimeString(lang === "fr" ? "fr-FR" : "en-GB", { hour: "2-digit", minute: "2-digit" });
  }

  function updateTicket(id, patch) {
    setTickets((items) => items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    setAudit((items) => [{ at: now(), text: `${id} → ${patch.status || "updated"}` }, ...items]);
  }

  return (
    <div className="tool-shell" data-fullscreen={fullscreen ? "true" : "false"}>
      <div className="tool-bar">
        <div>
          <strong>{t.title}</strong>
          <div className="muted">{t.synthetic}</div>
        </div>
        <div className="atelier-actions">
          <button type="button" onClick={() => setConflict(true)}>{t.collide}</button>
          <button type="button" onClick={() => setFullscreen((value) => !value)}>{fullscreen ? t.exit : t.fullscreen}</button>
        </div>
      </div>
      <p className="muted" style={{ margin: 0, padding: "0.6rem 1rem" }}>{t.shortcuts}</p>
      {conflict && (
        <div className="banner" data-tone="alert" role="alert">
          <p>{t.conflict}</p>
          <button type="button" onClick={() => { setConflict(false); setAudit((items) => [{ at: now(), text: "Collision recovered · draft kept" }, ...items]); }}>{t.recover}</button>
        </div>
      )}
      <div className="ops-layout">
        <div className="ops-queue">
          <div className="ops-search">
            <label className="sr-only" htmlFor="ops-search">{t.search}</label>
            <input id="ops-search" ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} />
          </div>
          <div className="ops-filters" role="group" aria-label="Language filter">
            {["ALL", "EN", "FR", "ES", "PT"].map((code) => (
              <button key={code} type="button" className="chip" aria-pressed={filter === code} onClick={() => setFilter(code)}>
                {code === "ALL" ? t.all : code}
              </button>
            ))}
          </div>
          {visible.length === 0 && <p className="banner">{t.empty}</p>}
          {visible.map((ticket, ticketIndex) => (
            <button
              key={ticket.id}
              type="button"
              className="ticket"
              aria-current={current?.id === ticket.id ? "true" : undefined}
              onClick={() => setIndex(ticketIndex)}
            >
              <strong>{ticket.id} · {ticket.lang}</strong>
              <span>{ticket.title}</span>
              <span>{localizeOwner(ticket.owner, lang)} · {localizeStatus(ticket.status, lang)}</span>
            </button>
          ))}
        </div>
        <div className="ops-detail">
          {current ? (
            <>
              <h3>{current.title}</h3>
              <p className="muted">{current.channel} · {current.lang}</p>
              <p><strong>{t.owner}:</strong> {localizeOwner(current.owner, lang)}</p>
              <p><strong>{t.status}:</strong> {localizeStatus(current.status, lang)}</p>
              <label htmlFor="ops-next">{t.next}</label>
              <input id="ops-next" className="sys-input" value={draftNext} onChange={(event) => setDraftNext(event.target.value)} />
              <div className="atelier-actions">
                <button type="button" className="atelier-btn" onClick={() => {
                  if (!current.owner || current.owner === "Unassigned" || !draftNext.trim()) {
                    setAudit((items) => [{ at: now(), text: t.needOwner }, ...items]);
                    return;
                  }
                  updateTicket(current.id, { status: "resolved", next: draftNext });
                }}>{t.resolve}</button>
                <button type="button" className="atelier-btn atelier-btn--ghost" onClick={() => updateTicket(current.id, { status: "escalated", next: draftNext })}>{t.escalate}</button>
                <button type="button" className="switch" aria-pressed={aiOpen} onClick={() => setAiOpen((value) => !value)}>{t.ai}</button>
              </div>
              {aiOpen && (
                <aside className="banner" aria-label={t.ai}>
                  <p><strong>{t.suggestion}:</strong> {current.suggestion}</p>
                  <p><strong>{t.confidence}:</strong> {Math.round(current.confidence * 100)}%</p>
                  <label htmlFor="ops-override">{t.override}</label>
                  <input id="ops-override" className="sys-input" defaultValue={current.suggestion} />
                  <button type="button" onClick={() => { setDraftNext(current.suggestion); setAudit((items) => [{ at: now(), text: `${current.id} AI suggestion applied by human` }, ...items]); }}>{t.apply}</button>
                </aside>
              )}
              <h4>{t.audit}</h4>
              <ol className="audit">
                {audit.map((item, itemIndex) => <li key={`${item.at}-${itemIndex}`}>{item.at} · {item.text}</li>)}
              </ol>
            </>
          ) : (
            <p>{t.empty}</p>
          )}
        </div>
      </div>
    </div>
  );
}
