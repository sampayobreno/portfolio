"use client";

import { useEffect } from "react";

export function useQueueKeyboard({ enabled, paletteOpen, onMove, onInspect, onPalette, onDismiss, onKeystroke }) {
  useEffect(() => {
    if (!enabled) return undefined;
    const onKey = (event) => {
      const typing = ["INPUT", "TEXTAREA"].includes(event.target.tagName);
      const metaK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (metaK || (event.key === "/" && !typing)) {
        event.preventDefault();
        onKeystroke(metaK ? "⌘K" : "/");
        onPalette();
        return;
      }
      if (event.key === "Escape") {
        onKeystroke("Esc");
        onDismiss();
        return;
      }
      if (typing || paletteOpen) return;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        onKeystroke("↓");
        onMove(1);
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        onKeystroke("↑");
        onMove(-1);
      }
      if (event.key === "Enter") {
        event.preventDefault();
        onKeystroke("Enter");
        onInspect();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled, paletteOpen, onMove, onInspect, onPalette, onDismiss, onKeystroke]);
}
