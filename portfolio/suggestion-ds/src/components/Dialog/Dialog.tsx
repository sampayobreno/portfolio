import { useEffect, useId, useRef } from "react";
import type { ReactNode, RefObject } from "react";
import { createPortal } from "react-dom";

import { Button } from "../Button/Button";
import { StatusIcon } from "../internal/status";
import type { Density } from "../types";
import "../shared.css";
import "./Dialog.css";

export interface DialogProps {
  open: boolean;
  /** Called on Escape and on the close button. The parent sets `open` to false. */
  onClose: () => void;
  title: ReactNode;
  /**
   * For confirmations that discard or delete. Uses role="alertdialog", shows a danger icon,
   * and starts focus on the first control that is not a danger Button.
   */
  destructive?: boolean;
  /**
   * Put the actions in `children`. Mark the one that should start focused with `data-autofocus`;
   * otherwise focus starts on the first tabbable element (the close button comes last in the tab order).
   */
  children: ReactNode;
  /** Where focus goes on close. Defaults to the element that was focused when the dialog opened. */
  returnFocusTo?: RefObject<HTMLElement | null> | HTMLElement | null;
  /** Accessible name of the close button. Default "Close". */
  closeLabel?: string;
  /** The dialog renders in a portal, so pass this when it should not follow the page default. */
  density?: Density;
}

const TABBABLE = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "summary",
  "[contenteditable='true']",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function tabbables(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(TABBABLE)].filter(
    (element) => !element.closest("[hidden], [inert]") && element.tabIndex >= 0,
  );
}

function resolveTarget(value: DialogProps["returnFocusTo"]): HTMLElement | null {
  if (!value) return null;
  return "current" in value ? value.current : value;
}

/**
 * Modal dialog with a manual focus trap: Tab and Shift+Tab wrap, Escape closes, the rest of the page is
 * inert, and focus returns to the opener. Built on a div (not <dialog>) so the trap is the same in every
 * browser and testable in jsdom.
 */
export function Dialog({ open, onClose, title, destructive = false, children, returnFocusTo, closeLabel = "Close", density }: DialogProps) {
  const titleId = useId();
  const scrimRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Latest props for the listeners below, so the effect only re-runs when `open` flips.
  const live = useRef({ onClose, returnFocusTo, destructive });
  live.current = { onClose, returnFocusTo, destructive };

  useEffect(() => {
    const panel = panelRef.current;
    const scrim = scrimRef.current;
    if (!open || !panel || !scrim) return;

    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const inerted = [...document.body.children].filter((node) => node !== scrim && !node.hasAttribute("inert"));
    inerted.forEach((node) => node.setAttribute("inert", ""));
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const items = tabbables(panel);
    const preferred =
      panel.querySelector<HTMLElement>("[data-autofocus]") ??
      (live.current.destructive ? items.find((element) => element.dataset.variant !== "danger") : items[0]);
    (preferred ?? panel).focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        live.current.onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = tabbables(panel);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const active = document.activeElement;
      const inside = panel.contains(active);
      if (event.shiftKey && (!inside || active === first || active === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (!inside || active === last)) {
        event.preventDefault();
        first.focus();
      }
    };

    const onFocusIn = (event: FocusEvent) => {
      if (event.target instanceof Node && !panel.contains(event.target)) (tabbables(panel)[0] ?? panel).focus();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      inerted.forEach((node) => node.removeAttribute("inert"));
      document.body.style.overflow = previousOverflow;
      const target = resolveTarget(live.current.returnFocusTo) ?? opener;
      if (target?.isConnected) target.focus();
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div ref={scrimRef} className="sds-dialog-scrim" data-density={density}>
      <div
        ref={panelRef}
        role={destructive ? "alertdialog" : "dialog"}
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="sds-dialog"
        data-destructive={destructive ? "" : undefined}
      >
        <h2 id={titleId} className="sds-dialog__title">
          {destructive ? <StatusIcon tone="danger" /> : null}
          <span>{title}</span>
        </h2>
        <div className="sds-dialog__body">{children}</div>
        {/* Last in the DOM so initial focus lands on the content; placed top-right by CSS. */}
        <Button variant="ghost" className="sds-dialog__close" aria-label={closeLabel} onClick={onClose}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
            <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </Button>
      </div>
    </div>,
    document.body,
  );
}
