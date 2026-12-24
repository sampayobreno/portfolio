"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { ALTERNATIVES } from "@/lib/pms/data";
import { createDeskState, deskReducer } from "@/lib/pms/reducer";
import { useQueueKeyboard } from "./useQueueKeyboard";
import styles from "./PmsDesk.module.css";

const SCENARIO_LABELS = {
  en: [["peak", "Peak Shift (Normal)"], ["dirty", "Room Dirty Collision"], ["payment", "Pre-Auth Declined"], ["empty", "Queue Cleared"]],
  fr: [["peak", "Service de pointe"], ["dirty", "Collision chambre sale"], ["payment", "Pré-autorisation refusée"], ["empty", "File vidée"]],
};

export function PmsDesk({ lang = "en" }) {
  const fr = lang === "fr";
  const [state, dispatch] = useReducer(deskReducer, "peak", createDeskState);
  const [fullscreen, setFullscreen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const guest = state.guests.find((item) => item.id === state.selectedId) || null;
  const selectedRef = useRef(null);
  const heldRooms = new Set(state.guests.filter((item) => item.id !== state.selectedId).map((item) => item.room));
  const openAlternatives = ALTERNATIVES.filter((option) => !heldRooms.has(option.room));

  useEffect(() => {
    selectedRef.current?.focus();
  }, [state.selectedId]);

  const onKeystroke = useCallback((key) => dispatch({ type: "KEY", key }), []);
  const onMove = useCallback((delta) => dispatch({ type: "MOVE", delta }), []);
  const onInspect = useCallback(() => dispatch({ type: "INSPECT" }), []);
  const onPalette = useCallback(() => { setQuery(""); setPaletteOpen(true); }, []);
  const onDismiss = useCallback(() => {
    setPaletteOpen(false);
    setQuery("");
    dispatch({ type: "DISMISS" });
    if (fullscreen) setFullscreen(false);
  }, [fullscreen]);

  useQueueKeyboard({
    enabled: true,
    paletteOpen,
    onMove,
    onInspect,
    onPalette,
    onDismiss,
    onKeystroke,
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return state.guests;
    return state.guests.filter((item) => `${item.name} ${item.id} ${item.lang} ${item.tier} ${item.roomStatus}`.toLowerCase().includes(q));
  }, [query, state.guests]);

  return (
    <div className={styles.wrap} data-fullscreen={fullscreen ? "true" : "false"}>
      <div className={styles.scenarios} role="group" aria-label={fr ? "Scénarios" : "Scenarios"}>
        {SCENARIO_LABELS[fr ? "fr" : "en"].map(([id, label]) => (
          <button key={id} type="button" aria-pressed={state.scenarioId === id} onClick={() => dispatch({ type: "SCENARIO", scenarioId: id })}>{label}</button>
        ))}
        <button type="button" aria-pressed={state.mode === "legacy"} onClick={() => dispatch({ type: "MODE", mode: state.mode === "legacy" ? "desk" : "legacy" })}>
          {state.mode === "legacy" ? (fr ? "Bureau redesigné" : "Redesigned desk") : (fr ? "PMS hérité" : "Legacy PMS")}
        </button>
        <button type="button" onClick={() => setFullscreen((value) => !value)}>{fullscreen ? (fr ? "Quitter le plein écran" : "Exit fullscreen") : (fr ? "Plein écran" : "Expand fullscreen")}</button>
      </div>

      <div className={styles.hud} aria-live="polite">
        <span>{fr ? "État" : "State"} · {state.mode === "legacy" ? (fr ? "Chaîne héritée" : "Legacy chain") : state.deskState}</span>
        <span>{fr ? "Touche" : "Key"} · {state.lastKey || "—"}</span>
        <span>{state.keystrokes} {fr ? "frappes" : "keystrokes"}</span>
        <span>{fr ? "Données synthétiques" : "Synthetic data"}</span>
      </div>

      {state.mode === "legacy" ? <LegacyChain lang={lang} /> : (
        <div className={styles.desk}>
          <section className={styles.queue} aria-label={fr ? "File des arrivées" : "Arrivals queue"}>
            <header>
              <h3>{fr ? "Arrivées" : "Arrivals"}</h3>
              <button type="button" onClick={() => { setQuery(""); setPaletteOpen(true); }}>⌘K</button>
            </header>
            {state.guests.length === 0 && <p className={styles.empty}>{fr ? "File vidée. Aucune arrivée en attente." : "Queue cleared. No arrivals waiting."}</p>}
            <ul>
              {state.guests.map((item) => (
                <li key={item.id}>
                  <button ref={item.id === state.selectedId ? selectedRef : undefined} type="button" aria-current={item.id === state.selectedId ? "true" : undefined} onClick={() => dispatch({ type: "SELECT", id: item.id })}>
                    <strong>{item.name}</strong>
                    <span>{item.lang} · {item.tier} · {item.eta}</span>
                    <em data-status={item.roomStatus}>{item.room} · {item.roomStatus}</em>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.panel} aria-label={fr ? "Dossier sélectionné" : "Selected stay"}>
            {guest ? (
              <>
                <p className={styles.kicker}>{guest.id} · {guest.lang}</p>
                <h3>{guest.name}</h3>
                <p>{guest.tier} · ETA {guest.eta} · {fr ? "Chambre" : "Room"} {guest.room}</p>
                <p className={styles.pill} data-status={guest.roomStatus}>{guest.roomStatus}</p>
                {(guest.roomStatus === "Dirty" || guest.roomStatus === "Conflict") && (
                  <div className={styles.banner} role="status">
                    {fr ? `La chambre ${guest.room} n’est pas prête. Le brouillon d’arrivée est conservé.` : `Room ${guest.room} is not ready. The arrival draft is kept.`}
                  </div>
                )}
                {state.paymentFallback && (
                  <div className={styles.banner} role="alert">
                    {fr ? "Pré-autorisation refusée. Le dossier n’est pas effacé. Utilisez le paiement de repli." : "Pre-authorisation declined. The stay draft is not cleared. Use fallback payment."}
                    <button type="button" onClick={() => dispatch({ type: "FALLBACK" })}>{fr ? "Paiement de repli" : "Fallback payment"}</button>
                  </div>
                )}
                <div className={styles.actions}>
                  <button type="button" onClick={() => dispatch({ type: "INSPECT" })}>{fr ? "Inspecter" : "Inspect"}</button>
                  <button type="button" onClick={() => dispatch({ type: "CONFIRM" })}>{fr ? "Confirmer l’arrivée" : "Confirm check-in"}</button>
                </div>
                {state.proposalOpen && (
                  <div className={styles.drawer}>
                    <h4>{fr ? "Proposition assistée · validation humaine obligatoire" : "Assisted proposal · human approval required"}</h4>
                    {openAlternatives.length === 0 && <p>{fr ? "Aucune chambre libre. Gardez le brouillon et inspectez plus tard." : "No free room. Keep the draft and inspect again later."}</p>}
                    {openAlternatives.map((option) => (
                      <button key={option.room} type="button" onClick={() => dispatch({ type: "ASSIGN", room: option.room })}>
                        <strong>{option.room} · {option.status}</strong>
                        <span>{option.reason}</span>
                        <em>{option.detail}</em>
                      </button>
                    ))}
                    <label>
                      {fr ? "Choix manuel" : "Manual room pick"}
                      <select defaultValue="" onChange={(event) => event.target.value && dispatch({ type: "ASSIGN", room: event.target.value })}>
                        <option value="">{fr ? "Choisir une chambre" : "Choose a room"}</option>
                        {openAlternatives.map((option) => <option key={option.room} value={option.room}>{option.room} · {option.reason}</option>)}
                      </select>
                    </label>
                  </div>
                )}
              </>
            ) : (
              <p className={styles.empty}>{fr ? "Aucune arrivée sélectionnée." : "No arrival selected."}</p>
            )}
            <p className={styles.live} aria-live="polite">{state.announcement}</p>
          </section>
        </div>
      )}

      {paletteOpen && (
        <div className={styles.palette} role="dialog" aria-modal="true" aria-label={fr ? "Palette de commandes" : "Command palette"}>
          <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => {
            if (event.key === "Enter" && filtered[0]) {
              event.preventDefault();
              dispatch({ type: "SELECT", id: filtered[0].id });
              setPaletteOpen(false);
            }
          }} placeholder={fr ? "Chercher un client, VIP, conflit…" : "Search guest, VIP, conflict…"} />
          <ul>
            {filtered.map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => { dispatch({ type: "SELECT", id: item.id }); setPaletteOpen(false); }}>{item.name} · {item.roomStatus}</button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => { dispatch({ type: "SCENARIO", scenarioId: "dirty" }); setPaletteOpen(false); }}>{fr ? "Filtrer collision" : "Open dirty collision"}</button>
          <button type="button" onClick={() => { setPaletteOpen(false); setQuery(""); }}>{fr ? "Fermer" : "Close"}</button>
        </div>
      )}
    </div>
  );
}

function LegacyChain({ lang }) {
  const fr = lang === "fr";
  const steps = fr
    ? ["Ouvrir la réservation", "Ouvrir le profil", "Ouvrir l’attribution", "Alerte surréservation", "Réattribuer", "Paiement", "Conflit · brouillon perdu"]
    : ["Open reservation", "Open guest profile", "Open assignment", "Overbooking alert", "Reassign", "Payment", "Conflict · draft lost"];
  const [step, setStep] = useState(0);
  return (
    <div className={styles.legacy}>
      <p>{fr ? "Simulation du PMS à modales. 7 étapes, le contexte disparaît à chaque fenêtre." : "Legacy modal PMS simulation. Seven steps; context drops at every window."}</p>
      <ol>
        {steps.map((label, index) => <li key={label} data-on={index <= step ? "true" : "false"}>{index + 1}. {label}</li>)}
      </ol>
      <button type="button" disabled={step >= steps.length - 1} onClick={() => setStep((value) => value + 1)}>{fr ? "Modale suivante" : "Next modal"}</button>
      <button type="button" onClick={() => setStep(0)}>{fr ? "Recommencer" : "Restart"}</button>
    </div>
  );
}
