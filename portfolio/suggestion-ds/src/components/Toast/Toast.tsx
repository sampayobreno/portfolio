import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";

import { Button } from "../Button/Button";
import { StatusIcon, feedbackToStatus } from "../internal/status";
import type { Density, FeedbackTone } from "../types";
import "../shared.css";
import "./Toast.css";

/** How long a toast without an action stays when no `duration` is given. Long enough to read a sentence. */
const DEFAULT_DURATION_MS = 8_000;
/**
 * A toast with Undo stays much longer: the region is last in the DOM, so keyboard and screen reader
 * users need time to get to the button (WCAG 2.2.1). Hover and focus also pause the timer.
 */
const DEFAULT_UNDO_DURATION_MS = 20_000;

export interface ToastOptions {
  tone: FeedbackTone;
  message: ReactNode;
  /** Adds an Undo action. It runs once, and the toast closes. */
  undo?: () => void;
  /** Overrides the provider's Undo label for this toast. */
  undoLabel?: string;
  /**
   * Milliseconds before it closes itself. Default 8000, or 20000 when `undo` is set. `0` keeps it until
   * dismissed. Hover and focus pause it.
   */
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
  /**
   * Language of the toasts' text, as a BCP 47 tag. The region renders in a portal on `<body>`, outside
   * the language of the host, so a host whose text is not in the page language passes it. Only
   * forwarded as the `lang` attribute of the live region; the toast knows no language.
   */
  lang?: string;
}

const defaultLabels: ToastLabels = { undo: "Undo", dismiss: "Dismiss" };

interface ToastEntry extends ToastOptions {
  id: string;
  /** What had focus when the toast was raised: the fallback place to return focus to. */
  raisedFrom: HTMLElement | null;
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
 *
 * The region is portalled to `document.body` (so it takes the page default density unless `density` is
 * passed) and marked `data-sds-live-region`, which Dialog exempts from `inert`: a toast raised from a
 * dialog action, or while a dialog is open, is still announced and clickable.
 */
export function ToastProvider({ children, labels, density, lang }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const counter = useRef(0);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const text = { ...defaultLabels, ...labels };

  useEffect(() => setHost(document.body), []);

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback((options: ToastOptions) => {
    counter.current += 1;
    const id = `sds-toast-${counter.current}`;
    const raisedFrom = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setToasts((current) => [...current, { ...options, id, raisedFrom }]);
    return id;
  }, []);

  const api = useMemo<ToastApi>(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {host
        ? createPortal(
            <div
              className="sds-toast-region"
              aria-live="polite"
              aria-relevant="additions text"
              data-sds-live-region=""
              data-density={density}
              lang={lang}
            >
              {toasts.map((toast) => (
                <ToastItem key={toast.id} toast={toast} labels={text} density={density} onDismiss={dismiss} />
              ))}
            </div>,
            host,
          )
        : null}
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
  const { id, tone, message, undo, undoLabel, raisedFrom } = toast;
  const duration = toast.duration ?? (undo ? DEFAULT_UNDO_DURATION_MS : DEFAULT_DURATION_MS);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const focusCameFrom = useRef<HTMLElement | null>(null);
  const restoreFocus = useRef(false);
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

  // Undo and Dismiss unmount the button that has focus. When the toast goes away after one of them,
  // focus returns to where it was before it entered the toast, else to what had focus when the toast
  // was raised, else it is left alone (the browser then uses <body>).
  useEffect(
    () => () => {
      if (!restoreFocus.current) return;
      const target = [focusCameFrom.current, raisedFrom].find((element) => element?.isConnected);
      target?.focus();
    },
    [],
  );

  const close = () => {
    restoreFocus.current = Boolean(rootRef.current?.contains(document.activeElement));
    onDismiss(id);
  };

  return (
    <div
      ref={rootRef}
      className="sds-toast sds-tone"
      data-tone={status}
      data-density={density}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={(event) => {
        const from = event.relatedTarget;
        if (from instanceof HTMLElement && !event.currentTarget.contains(from)) focusCameFrom.current = from;
        setFocused(true);
      }}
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
              close();
            }}
          >
            {undoLabel ?? labels.undo}
          </Button>
        ) : null}
        <Button variant="ghost" aria-label={labels.dismiss} onClick={close}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
            <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </Button>
      </div>
    </div>
  );
}
