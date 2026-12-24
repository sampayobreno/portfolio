"use client";

import { useMemo, useState } from "react";

const TOKENS = [
  ["ink on paper", "#1b1a17", "#efede6"],
  ["accent", "#a44a28", "#e3916b"],
  ["ready", "#1b1a17", "#efede6"],
  ["dirty", "#a44a28", "#e3916b"],
];

function channel(value) {
  const n = value / 255;
  return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
}
function luminance(hex) {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => channel(Number.parseInt(h.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((l1 + 0.05) / (l2 + 0.05)).toFixed(2);
}

export function TokenInspector({ lang = "en" }) {
  const [theme, setTheme] = useState("light");
  const rows = useMemo(() => TOKENS.map(([name, light, dark]) => {
    const fg = theme === "light" ? light : dark;
    const bg = theme === "light" ? "#f6f6f4" : "#151513";
    return { name, hex: fg, ratio: contrast(fg, bg) };
  }), [theme]);
  const fr = lang === "fr";
  return (
    <div>
      <button type="button" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
        {fr ? "Inspecter" : "Inspect"} {theme === "light" ? "dark" : "light"}
      </button>
      <table>
        <thead><tr><th>Token</th><th>Hex</th><th>{fr ? "Contraste sur le fond" : "Contrast on canvas"}</th></tr></thead>
        <tbody>
          {rows.map((row) => <tr key={row.name}><td>{row.name}</td><td>{row.hex}</td><td>{row.ratio}:1</td></tr>)}
        </tbody>
      </table>
    </div>
  );
}
