import { useEffect, useId, useRef, useState } from "react";
import type { FocusEvent, ReactNode } from "react";

import { Button } from "../../components/Button/Button";
import { Checkbox } from "../../components/Checkbox/Checkbox";
import { StatusIcon } from "../../components/internal/status";
import type { Density, StatusTone } from "../../components/types";
import type { SuggestionCandidate, SuggestionEvidence, SuggestionState } from "./types";
import "../../components/shared.css";
import "./Suggestion.css";

/** Every piece of copy the component renders. English defaults below; override any of them. */
export interface SuggestionLabels {
  /** The honest label, shown in every state except `none` (rule 6). */
  automatic: string;
  loading: string;
  /** Status line while a confident candidate waits for the person. */
  suggested: string;
  lowConfidence: string;
  /** Checkbox that unlocks Accept in `lowConfidence`. */
  confirmLowConfidence: string;
  accepted: string;
  dismissed: string;
  error: string;
  none: string;
  evidence: string;
  original: string;
  suggestedValue: string;
  changed: string;
  matches: string;
  confidence: (confidence: number) => string;
  accept: string;
  edit: string;
  dismiss: string;
  undo: string;
  retry: string;
}

export const defaultSuggestionLabels: SuggestionLabels = {
  automatic: "Automatic suggestion",
  loading: "Looking for a suggestion…",
  suggested: "Review the suggestion before you apply it.",
  lowConfidence: "Low confidence. Check every field before you accept.",
  confirmLowConfidence: "I checked the fields and want to use this suggestion",
  accepted: "Suggestion applied.",
  dismissed: "Suggestion dismissed. Your value is kept.",
  error: "Could not load a suggestion.",
  none: "No suggestion for this entry.",
  evidence: "Why this suggestion",
  original: "Yours",
  suggestedValue: "Suggested",
  changed: "Changed",
  matches: "Matches",
  confidence: (confidence) => `Confidence ${Math.round(confidence * 100)}%`,
  accept: "Accept",
  edit: "Edit",
  dismiss: "Dismiss",
  undo: "Undo",
  retry: "Try again",
};

/**
 * How tall the loading placeholder is, in the units of the result it stands in for. The skeleton draws the
 * same rows (value, evidence rows, actions) with the same spacing as the result, so when the answer
 * arrives the content below the suggestion does not jump. Only the host knows what it will show, so it
 * passes the expected shape; the defaults suit a one-line value with three one-line evidence rows.
 */
export interface SuggestionLoadingShape {
  /** Lines of the suggested value. Default 1. */
  valueLines?: number;
  /** Evidence rows. Default 3. */
  evidenceRows?: number;
  /** Lines of the values inside each evidence row. Default 1. */
  evidenceLines?: number;
}

export interface SuggestionProps<T> {
  /** `inline` sits inside a form, under the field it corrects. `card` sits in a side panel. */
  variant: "inline" | "card";
  state: SuggestionState;
  /** Required in `suggested` and `lowConfidence`; the evidence is always rendered with it (rule 2). */
  suggestion?: SuggestionCandidate<T>;
  /** Called only from a click or key press on Accept, never on render (rule 1). */
  onAccept: (value: T) => void;
  /**
   * Shows Edit. The host opens its own editor with the suggested value; nothing is applied.
   * By design Edit skips the low-confidence confirmation: the person checks the value by editing it.
   */
  onEdit?: (value: T) => void;
  onDismiss: () => void;
  /** Called by the in-place Undo shown while `accepted` (rule 4). */
  onUndo: () => void;
  /** Shows Try again in `error`. */
  onRetry?: () => void;
  /** How to show the suggested value. Defaults to the value itself when it is a string or number. */
  renderValue?: (value: T) => ReactNode;
  labels?: Partial<SuggestionLabels>;
  /** The expected size of the result, so the loading placeholder reserves it (see `SuggestionLoadingShape`). */
  loadingShape?: SuggestionLoadingShape;
  /**
   * A stand-in for the suggested value while loading, for example the value the person typed. It is laid out
   * invisibly (and hidden from assistive tech) so the placeholder wraps over as many lines as the answer is
   * likely to in this language and width. When absent the placeholder uses `loadingShape.valueLines`.
   */
  loadingPreview?: ReactNode;
  density?: Density;
  className?: string;
}

type Diff = "changed" | "same" | "info";

function diffOf({ original, suggested }: SuggestionEvidence): Diff {
  if (original === undefined || suggested === undefined) return "info";
  return original === suggested ? "same" : "changed";
}

const STATE_TONE: Record<SuggestionState, StatusTone | null> = {
  loading: null,
  suggested: "info",
  lowConfidence: "warning",
  accepted: "success",
  dismissed: "neutral",
  error: "danger",
  none: null,
};

/**
 * How long one press blocks the next. Longer than an OS double-click interval (about 500ms), so a
 * double click reaches the host once, yet short enough that a host which ignored the first press
 * (a failed save that stays in `suggested`) gets the next deliberate press.
 */
const DOUBLE_ACTIVATION_MS = 600;

function defaultRender(value: unknown): ReactNode {
  return typeof value === "string" || typeof value === "number" ? value : null;
}

function bars(lines: number) {
  return Array.from({ length: Math.max(1, Math.round(lines)) }, (_, index) => <span key={index} className="sds-suggestion__skeleton-bar" />);
}

/**
 * The loading placeholder. It reuses the classes of the result's rows (value, evidence list, actions), so
 * padding, gaps, borders and the narrow-container layout are the result's own, and fills them with bars
 * one text line tall. Hidden from assistive tech: the status line says "loading".
 */
function Skeleton({ shape, preview, labels, density }: { shape: SuggestionLoadingShape | undefined; preview: ReactNode; labels: SuggestionLabels; density: Density | undefined }) {
  const valueLines = shape?.valueLines ?? 1;
  const evidenceRows = shape?.evidenceRows ?? 3;
  const evidenceLines = shape?.evidenceLines ?? 1;
  return (
    <div className="sds-suggestion__skeleton" aria-hidden="true">
      <div className="sds-suggestion__value">
        {preview !== undefined && preview !== null ? (
          <span className="sds-suggestion__value-main sds-suggestion__skeleton-ghost">
            <span className="sds-suggestion__skeleton-ghost-text">{preview}</span>
          </span>
        ) : (
          <span className="sds-suggestion__value-main sds-suggestion__skeleton-lines" data-part="value">
            {bars(valueLines)}
          </span>
        )}
        <span className="sds-suggestion__confidence sds-suggestion__skeleton-lines" data-part="confidence">
          {bars(1)}
        </span>
      </div>
      <p className="sds-suggestion__evidence-heading sds-suggestion__skeleton-lines" data-part="heading">
        {bars(1)}
      </p>
      <ul className="sds-suggestion__evidence">
        {Array.from({ length: Math.max(0, Math.round(evidenceRows)) }, (_, index) => (
          <li key={index} className="sds-suggestion__evidence-item">
            <span className="sds-suggestion__evidence-label sds-suggestion__skeleton-lines" data-part="label">
              {bars(1)}
            </span>
            <span className="sds-suggestion__evidence-values sds-suggestion__skeleton-lines" data-part="values">
              {bars(evidenceLines)}
            </span>
            <span className="sds-suggestion__evidence-tag sds-suggestion__skeleton-lines" data-part="tag">
              {bars(1)}
            </span>
          </li>
        ))}
      </ul>
      {/* Real buttons, disabled and see-through: the labels wrap in this language and width exactly as the result's will. */}
      <div className="sds-suggestion__actions">
        <Button variant="secondary" density={density} disabled tabIndex={-1} className="sds-suggestion__skeleton-button">
          {labels.accept}
        </Button>
        <Button variant="secondary" density={density} disabled tabIndex={-1} className="sds-suggestion__skeleton-button">
          {labels.dismiss}
        </Button>
      </div>
    </div>
  );
}

/**
 * "Automatic suggestion with human confirmation". One component for both products:
 * matching an invoice to a purchase order (card) and correcting a typed address (inline).
 *
 * The six rules, and where each is enforced:
 * 1. Never applied alone: `onAccept` fires only from the Accept button.
 * 2. Always show why: the evidence list renders whenever a candidate is on screen.
 * 3. Dismissing is as easy as accepting: same Button variant, size and order position.
 * 4. Accepting can be undone: an in-place Undo, focused right after Accept.
 * 5. No suggestion is normal: `none` is a quiet status line, never role="alert".
 * 6. Honest label: `labels.automatic` is shown in every state except `none`.
 *
 * Host contract: each instance owns one polite live region, so do not render one per table row
 * without care (many regions announcing at once); show it for the selected record instead.
 * See `useSuggestion` for the value contract.
 */
export function Suggestion<T>({
  variant,
  state,
  suggestion,
  onAccept,
  onEdit,
  onDismiss,
  onUndo,
  onRetry,
  renderValue = defaultRender,
  labels: labelOverrides,
  loadingShape,
  loadingPreview,
  density,
  className,
}: SuggestionProps<T>) {
  const labels = { ...defaultSuggestionLabels, ...labelOverrides };
  const id = useId();
  const labelId = `${id}-label`;
  const confirmHintId = `${id}-confirm`;
  const rootRef = useRef<HTMLDivElement>(null);
  const [confirmed, setConfirmed] = useState(false);

  // Double-activation guard: a double click, or Accept then Dismiss in quick succession, reaches
  // the host once. It clears when the host moves to another state or candidate, or after
  // DOUBLE_ACTIVATION_MS, so a host that ignores a press never leaves the buttons dead.
  const actedAtRef = useRef<number | null>(null);
  // Armed by a press so focus follows the person's action instead of falling back to <body> when
  // the pressed button disappears. Disarmed as soon as focus moves outside the component, so a
  // later, unrelated state change never pulls focus back.
  const focusAfterActionRef = useRef(false);

  useEffect(() => {
    actedAtRef.current = null;
    setConfirmed(false);
    if (!focusAfterActionRef.current) return;
    focusAfterActionRef.current = false;
    const root = rootRef.current;
    const active = document.activeElement;
    // Only move focus that is lost (the pressed button unmounted) or still ours.
    if (!root || (active && active !== document.body && !root.contains(active))) return;
    const target = root.querySelector<HTMLElement>("[data-sds-autofocus]") ?? root;
    target.focus();
    // Keyed on the value, not the object, so a host that rebuilds the candidate on every render
    // does not clear the guard between two clicks.
  }, [state, suggestion?.value]);

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget;
    if (next instanceof Node && !event.currentTarget.contains(next)) focusAfterActionRef.current = false;
  };

  const once = (action: () => void) => () => {
    const now = Date.now();
    if (actedAtRef.current !== null && now - actedAtRef.current < DOUBLE_ACTIVATION_MS) return;
    actedAtRef.current = now;
    focusAfterActionRef.current = true;
    action();
  };

  const open = (state === "suggested" || state === "lowConfidence") && suggestion !== undefined;
  const needsConfirmation = state === "lowConfidence" && !confirmed;
  const tone = STATE_TONE[state];
  const message: Record<SuggestionState, string> = {
    loading: labels.loading,
    suggested: labels.suggested,
    lowConfidence: labels.lowConfidence,
    accepted: labels.accepted,
    dismissed: labels.dismissed,
    error: labels.error,
    none: labels.none,
  };

  const handleAccept = () => {
    // Rule 1 + low confidence: Accept stays focusable (rule 3) but does nothing until confirmed.
    if (!suggestion || needsConfirmation) return;
    once(() => onAccept(suggestion.value))();
  };

  const value = open ? renderValue(suggestion.value) : null;

  return (
    <div
      ref={rootRef}
      className={["sds-suggestion", className].filter(Boolean).join(" ")}
      data-variant={variant}
      data-state={state}
      data-density={density}
      // `none` is not a suggestion, so it is not labelled as one (rule 6).
      role={state === "none" ? undefined : "group"}
      aria-labelledby={state === "none" ? undefined : labelId}
      aria-busy={state === "loading" ? true : undefined}
      tabIndex={-1}
      onBlur={handleBlur}
    >
      {state !== "none" ? (
        <p className="sds-suggestion__label" id={labelId}>
          <svg className="sds-suggestion__label-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
            <path d="M8 1.5l1.6 4.9 4.9 1.6-4.9 1.6L8 14.5l-1.6-4.9L1.5 8l4.9-1.6Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
          {labels.automatic}
        </p>
      ) : null}

      {/* One polite live region for every state, kept mounted so changes are announced (never role="alert"). */}
      <div className="sds-suggestion__status sds-tone" data-tone={tone ?? undefined} role="status" aria-live="polite">
        {tone ? <StatusIcon tone={tone} /> : null}
        {/* While loading, an invisible copy of the line that will replace this one keeps the row as tall as the next one. */}
        <span className={state === "loading" ? "sds-suggestion__status-text" : undefined}>
          <span>{message[state]}</span>
          {state === "loading" ? (
            <span className="sds-suggestion__reserve" aria-hidden="true">
              <StatusIcon tone="info" />
              <span>{labels.suggested}</span>
            </span>
          ) : null}
        </span>
      </div>

      {state === "loading" ? <Skeleton shape={loadingShape} preview={loadingPreview} labels={labels} density={density} /> : null}

      {open ? (
        <>
          {value !== null ? (
            <div className="sds-suggestion__value">
              <span className="sds-suggestion__value-main">{value}</span>
              <span className="sds-suggestion__confidence">{labels.confidence(suggestion.confidence)}</span>
            </div>
          ) : (
            <span className="sds-suggestion__confidence">{labels.confidence(suggestion.confidence)}</span>
          )}

          <p className="sds-suggestion__evidence-heading" id={`${id}-evidence`}>
            {labels.evidence}
          </p>
          <ul className="sds-suggestion__evidence" aria-labelledby={`${id}-evidence`}>
            {suggestion.evidence.map((item, index) => {
              const diff = diffOf(item);
              return (
                <li key={`${item.label}-${index}`} className="sds-suggestion__evidence-item" data-diff={diff}>
                  <span className="sds-suggestion__evidence-label">{item.label}</span>
                  <span className="sds-suggestion__evidence-values">
                    {item.original !== undefined && diff !== "same" ? (
                      <span className="sds-suggestion__evidence-original">
                        <span className="sds-visually-hidden">{labels.original}: </span>
                        {item.original}
                      </span>
                    ) : null}
                    {item.suggested !== undefined ? (
                      <span className="sds-suggestion__evidence-suggested">
                        {diff === "same" ? null : <span className="sds-visually-hidden">{labels.suggestedValue}: </span>}
                        {item.suggested}
                      </span>
                    ) : null}
                  </span>
                  {/* The difference is said in words and shown with an icon, never by colour alone. */}
                  {diff !== "info" ? (
                    <span className="sds-suggestion__evidence-tag">
                      <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" focusable="false">
                        {diff === "changed" ? (
                          <path d="M3 8h10M9.5 4.5L13 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                        ) : (
                          <path d="M3.5 8.5l3 3 6-6.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                        )}
                      </svg>
                      {diff === "changed" ? labels.changed : labels.matches}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>

          {state === "lowConfidence" ? (
            <div id={confirmHintId}>
              <Checkbox
                label={labels.confirmLowConfidence}
                checked={confirmed}
                onChange={(event) => setConfirmed(event.target.checked)}
                density={density}
              />
            </div>
          ) : null}

          <div className="sds-suggestion__actions">
            {/* Rule 3: Accept and Dismiss share variant and size; neither is visually favoured. */}
            <Button
              variant="secondary"
              density={density}
              onClick={handleAccept}
              aria-disabled={needsConfirmation ? true : undefined}
              aria-describedby={needsConfirmation ? confirmHintId : undefined}
              data-sds-autofocus=""
            >
              {labels.accept}
            </Button>
            <Button variant="secondary" density={density} onClick={once(onDismiss)}>
              {labels.dismiss}
            </Button>
            {onEdit ? (
              // Edit only hands the value over; the state does not change, so it does not use the one-action guard.
              <Button variant="ghost" density={density} onClick={() => onEdit(suggestion.value)}>
                {labels.edit}
              </Button>
            ) : null}
          </div>
        </>
      ) : null}

      {state === "accepted" ? (
        <div className="sds-suggestion__actions">
          <Button variant="secondary" density={density} onClick={once(onUndo)} data-sds-autofocus="">
            {labels.undo}
          </Button>
        </div>
      ) : null}

      {state === "error" && onRetry ? (
        <div className="sds-suggestion__actions">
          <Button variant="secondary" density={density} onClick={once(onRetry)} data-sds-autofocus="">
            {labels.retry}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
