import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

import { Button } from "../Button/Button";
import { StatusIcon, feedbackToStatus } from "../internal/status";
import type { Density, FeedbackTone } from "../types";
import "../shared.css";
import "./Toast.css";

/** How long a toast stays when no `duration` is given. Long enough to read a sentence and reach Undo. */
const DEFAULT_DURATION_MS = 8_000;

export interface ToastOptions {
  tone: FeedbackTone;
  message: ReactNode;
  /** Adds an Undo action. It runs once, and the toast closes. */
  undo?: () => void;
  /** Overrides the provider's Undo label for this toast. */
  undoLabel?: string;
  /** Milliseconds before it closes itself (default 8000). `0` keeps it until dismissed. Hover and focus pause it. */
  duration?: number;
}

export interface ToastApi {
  /** Shows a toast and returns its id. */
  show: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
}

export interface ToastLabels {
  /** Default "Undo". */
  undo: string;
  /** Accessible name of the close button. Default "Dismiss". */
  dismiss: string;
}

export interface ToastProviderProps {
  children: ReactNode;
  /** Replace the English defaults, for example for another language. */
  labels?: Partial<ToastLabels>;
  density?: Density;
}

const defaultLabels: ToastLabels = { undo: "Undo", dismiss: "Dismiss" };

interface ToastEntry extends ToastOptions {
  id: string;
}

const ToastContext = createContext<ToastApi | null>(null);

/** Returns `{ show, dismiss }`. Must be used under a ToastProvider. */
export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error("useToast must be used inside a <ToastProvider>.");
  return api;
}

/**
 * Renders the toast stack in a persistent `aria-live="polite"` region and exposes `useToast`.
 * The region exists before the first toast, which is what makes screen readers announce it.
 */
export function ToastProvider({ children, labels, density }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const counter = useRef(0);
  const text = { ...defaultLabels, ...labels };

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback((options: ToastOptions) => {
    counter.current += 1;
    const id = `sds-toast-${counter.current}`;
    setToasts((current) => [...current, { ...options, id }]);
    return id;
  }, []);

  const api = useMemo<ToastApi>(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="sds-toast-region" aria-live="polite" aria-relevant="additions text" data-density={density}>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} labels={text} density={density} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({
  toast,
  labels,
  density,
  onDismiss,
}: {
  toast: ToastEntry;
  labels: ToastLabels;
  density?: Density;
  onDismiss: (id: string) => void;
}) {
  const { id, tone, message, undo, undoLabel, duration = DEFAULT_DURATION_MS } = toast;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;
  const status = feedbackToStatus(tone);

  // WCAG 2.2.1: the timer stops while someone is pointing at or focused inside the toast.
  useEffect(() => {
    if (paused || duration === 0) return;
    const timer = setTimeout(() => onDismiss(id), duration);
    return () => clearTimeout(timer);
  }, [paused, duration, id, onDismiss]);

  return (
    <div
      className="sds-toast sds-tone"
      data-tone={status}
      data-density={density}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <StatusIcon tone={status} />
      <div className="sds-toast__message">{message}</div>
      <div className="sds-toast__actions">
        {undo ? (
          <Button
            variant="ghost"
            onClick={() => {
              undo();
              onDismiss(id);
            }}
          >
            {undoLabel ?? labels.undo}
          </Button>
        ) : null}
        <Button variant="ghost" aria-label={labels.dismiss} onClick={() => onDismiss(id)}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
            <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </Button>
      </div>
    </div>
  );
}
