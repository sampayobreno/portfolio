export const SNIPPETS = {
  reducer: `// Deterministic collision and payment recovery.
// Dirty or Conflict never checks in. Pre-auth decline keeps the draft.
case "INSPECT": {
  if (guest.roomStatus === "Dirty" || guest.roomStatus === "Conflict") {
    return { ...state, deskState: "Dirty Collision", proposalOpen: true };
  }
  if (guest.payment === "declined") {
    return { ...state, deskState: "Pre-Auth Check", paymentFallback: true };
  }
  return { ...state, deskState: "Pre-Auth Check" };
}`,
  keyboard: `// Roving selection stays on the queue. Command palette is explicit.
if (metaK || (event.key === "/" && !typing)) {
  event.preventDefault();
  onPalette();
  return;
}
if (event.key === "Escape") onDismiss();
if (event.key === "ArrowDown") onMove(1);
if (event.key === "ArrowUp") onMove(-1);
if (event.key === "Enter") onInspect();`,
  motion: `/* Motion stays optional. Reduced-motion users get state changes without travel. */
.desk, .pill, .drawer {
  transition: background var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out);
}
@media (prefers-reduced-motion: reduce) {
  .desk, .pill, .drawer { transition: none; }
}`,
};
