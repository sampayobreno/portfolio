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
   * If the content is long enough to scroll and that element is below the fold, focus starts on the dialog
   * itself instead, at the top, so people do not begin in the middle of it.
   */
  children: ReactNode;
  /**
   * Where focus goes on close. Defaults to the element that was focused when the dialog opened (or, where
   * the browser does not focus buttons on click, the last control pressed). If that element is gone, focus
   * goes to its nearest ancestor that is still in the page. Pass this when the opener may be replaced.
   */
  returnFocusTo?: RefObject<HTMLElement | null> | HTMLElement | null;
  /** Accessible name of the close button. Default "Close". */
  closeLabel?: string;
  /** The dialog renders in a portal, so pass this when it should not follow the page default. */
  density?: Density;
  /**
   * Language of the dialog's text, as a BCP 47 tag. The dialog renders in a portal on `<body>`, outside
   * the language of the place that opened it, so a host whose text is not in the page language passes it.
   * Only forwarded as the `lang` attribute; the dialog knows no language.
   */
  lang?: string;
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

const HOST_ATTRIBUTE = "data-sds-live-region";

function isBodyLike(element: Element | null): boolean {
  return !element || element === document.body || element === document.documentElement;
}

/** True when the panel's content is taller than the panel, so part of it is out of view and the panel scrolls. */
function panelScrolls(panel: HTMLElement): boolean {
  return panel.scrollHeight > panel.clientHeight + 1;
}

/** True when the element sits entirely inside the panel's visible area at the current scroll position. */
function isFullyVisibleIn(element: HTMLElement, panel: HTMLElement): boolean {
  const box = element.getBoundingClientRect();
  const visible = panel.getBoundingClientRect();
  return box.top >= visible.top && box.bottom <= visible.bottom;
}

/** Focuses a container that is not natively focusable, then removes the temporary tabindex on blur. */
function focusContainer(element: HTMLElement) {
  if (element.tabIndex >= 0) {
    element.focus();
    return;
  }
  element.setAttribute("tabindex", "-1");
  element.addEventListener("blur", () => element.removeAttribute("tabindex"), { once: true });
  element.focus();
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
export function Dialog({ open, onClose, title, destructive = false, children, returnFocusTo, closeLabel = "Close", density, lang }: DialogProps) {
  const titleId = useId();
  const scrimRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Safari and Firefox on macOS do not focus a button when it is clicked, so `activeElement` is <body> at
  // open time. While closed, remember the last control pressed so focus still has somewhere to return.
  const lastPressed = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (open) return;
    const remember = (event: Event) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(TABBABLE) : null;
      if (target) lastPressed.current = target;
    };
    document.addEventListener("pointerdown", remember, true);
    return () => document.removeEventListener("pointerdown", remember, true);
  }, [open]);

  // Latest props for the listeners below, so the effect only re-runs when `open` flips.
  const live = useRef({ onClose, returnFocusTo, destructive });
  live.current = { onClose, returnFocusTo, destructive };

  useEffect(() => {
    const panel = panelRef.current;
    const scrim = scrimRef.current;
    if (!open || !panel || !scrim) return;

    const active = document.activeElement;
    const pressed = lastPressed.current?.isConnected ? lastPressed.current : null;
    const opener = active instanceof HTMLElement && !isBodyLike(active) ? active : pressed;
    // Where focus can go if the opener is unmounted while the dialog is open.
    const ancestors: HTMLElement[] = [];
    for (let node = opener?.parentElement ?? null; node && !isBodyLike(node); node = node.parentElement) ancestors.push(node);

    // The toast region is exempt, so a toast raised from the dialog is still announced and clickable.
    const inerted = [...document.body.children].filter(
      (node) => node !== scrim && !node.hasAttribute("inert") && !node.hasAttribute(HOST_ATTRIBUTE),
    );
    inerted.forEach((node) => node.setAttribute("inert", ""));
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const items = tabbables(panel);
    const explicit = panel.querySelector<HTMLElement>("[data-autofocus]");
    const first = live.current.destructive ? items.find((element) => element.dataset.variant !== "danger") : items[0];
    if (explicit) {
      explicit.focus();
    } else if (first && !panelScrolls(panel)) {
      first.focus();
    } else if (first && isFullyVisibleIn(first, panel)) {
      // The panel scrolls, but the first control is already in view (a field at the top of a long form).
      first.focus({ preventScroll: true });
    } else {
      // A long dialog whose first control is below the fold: focusing it would scroll the panel to the bottom and
      // people would start mid-dialog. Focus the dialog itself (named by its title), at the top, and let Tab walk down.
      panel.scrollTop = 0;
      panel.focus({ preventScroll: true });
    }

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
      const target = event.target;
      if (!(target instanceof Node) || panel.contains(target)) return;
      if (target instanceof Element && target.closest(`[${HOST_ATTRIBUTE}]`)) return;
      (tabbables(panel)[0] ?? panel).focus();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      inerted.forEach((node) => node.removeAttribute("inert"));
      document.body.style.overflow = previousOverflow;
      const target = [resolveTarget(live.current.returnFocusTo), opener].find((element) => element?.isConnected);
      if (target) {
        target.focus();
        return;
      }
      const container = ancestors.find((node) => node.isConnected);
      if (container) focusContainer(container);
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
        lang={lang}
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
