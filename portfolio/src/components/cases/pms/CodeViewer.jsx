"use client";

import { useState } from "react";
import { SNIPPETS } from "@/lib/pms/snippets";

const TABS = [
  ["reducer", "reducer.js"],
  ["keyboard", "useQueueKeyboard.js"],
  ["motion", "motion.css"],
];

export function CodeViewer() {
  const [tab, setTab] = useState("reducer");
  return (
    <div>
      <div>
        {TABS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      <pre tabIndex={0}><code>{SNIPPETS[tab]}</code></pre>
    </div>
  );
}
