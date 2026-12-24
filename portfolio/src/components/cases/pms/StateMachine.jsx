"use client";

import { useState } from "react";
import { STATES } from "@/lib/pms/reducer";
import styles from "./PmsDesk.module.css";

const TRANSITIONS = {
  Arriving: ["Room Check"],
  "Room Check": ["Dirty Collision", "Pre-Auth Check"],
  "Dirty Collision": ["AI Proposal / Manual Pick"],
  "AI Proposal / Manual Pick": ["Pre-Auth Check"],
  "Pre-Auth Check": ["Fallback Payment", "Checked In"],
  "Fallback Payment": ["Checked In"],
  "Checked In": ["Arriving"],
};

const GUARDS = {
  Arriving: "Guest selected from the live queue.",
  "Room Check": "Room status must be visible before assignment.",
  "Dirty Collision": "Dirty or Conflict blocks check-in. Draft stays.",
  "AI Proposal / Manual Pick": "Three alternatives. A person must approve.",
  "Pre-Auth Check": "Payment is checked without clearing the stay.",
  "Fallback Payment": "Decline is recoverable. No destructive reset.",
  "Checked In": "Queue advances or clears.",
};

export function StateMachine({ lang = "en" }) {
  const [active, setActive] = useState("Dirty Collision");
  const fr = lang === "fr";
  return (
    <div className={styles.machine}>
      <svg viewBox="0 0 720 220" role="img" aria-label={fr ? "Machine à états du check-in" : "Check-in state machine"}>
        {STATES.map((state, index) => {
          const x = 20 + (index % 4) * 175;
          const y = index < 4 ? 28 : 128;
          return (
            <g key={state} role="button" tabIndex={0} onClick={() => setActive(state)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setActive(state); } }} style={{ cursor: "pointer" }}>
              <rect x={x} y={y} width="160" height="52" rx="14" fill={state === active ? "var(--c-accent-soft)" : "var(--c-surface)"} stroke="var(--c-rule-strong)" />
              <text x={x + 12} y={y + 30} fill="var(--c-ink)" fontSize="12">{state}</text>
            </g>
          );
        })}
      </svg>
      <div className={styles.scenarios}>
        {STATES.map((state) => (
          <button key={state} type="button" aria-pressed={active === state} onClick={() => setActive(state)}>{state}</button>
        ))}
      </div>
      <p><strong>{active}</strong> → {TRANSITIONS[active].join(" · ")}</p>
      <p>{GUARDS[active]}</p>
    </div>
  );
}
