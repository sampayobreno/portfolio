import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import type { ReactNode } from "react";
import { axe } from "vitest-axe";

import { readCss, reducedMotionDisables, reducedMotionBlocks, withoutReducedMotion } from "../../../tests/css";
import { Button } from "../Button/Button";
import { TextField } from "../TextField/TextField";
import { Dialog } from "./Dialog";

function Harness({
  destructive,
  returnFocusTo,
  children,
  onClose,
  initiallyOpen = false,
}: {
  destructive?: boolean;
  returnFocusTo?: React.RefObject<HTMLElement | null>;
  children?: ReactNode;
  onClose?: () => void;
  initiallyOpen?: boolean;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open dialog
      </button>
      <button type="button">Other control</button>
      <Dialog
        open={open}
        onClose={() => {
          onClose?.();
          setOpen(false);
        }}
        title="Discard this match?"
        destructive={destructive}
        returnFocusTo={returnFocusTo}
      >
        {children ?? (
          <>
            <TextField label="Reason" />
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary">Confirm</Button>
          </>
        )}
      </Dialog>
    </>
  );
}

const opener = () => screen.getByRole("button", { name: "Open dialog" });

describe("Dialog", () => {
  it("forwards `lang` to the dialog (it is portalled out of its host's language) and sets none by default", () => {
    const { rerender } = render(
      <Dialog open onClose={() => {}} title="Descartar" lang="es">
        <p>Texto</p>
      </Dialog>,
    );
    expect(screen.getByRole("dialog")).toHaveAttribute("lang", "es");
    rerender(
      <Dialog open onClose={() => {}} title="Discard">
        <p>Text</p>
      </Dialog>,
    );
    expect(screen.getByRole("dialog")).not.toHaveAttribute("lang");
  });

  it("renders nothing while closed", () => {
    render(<Harness />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("is a modal dialog named by its title", async () => {
    render(<Harness />);
    await userEvent.click(opener());
    const dialog = screen.getByRole("dialog", { name: "Discard this match?" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
  });

  it("has no axe violations open and destructive", async () => {
    const { baseElement, rerender } = render(<Harness initiallyOpen />);
    expect(await axe(baseElement)).toHaveNoViolations();
    rerender(<Harness initiallyOpen destructive />);
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it("Escape calls onClose", async () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    await userEvent.click(opener());
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("the close button calls onClose and has an accessible name", async () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    await userEvent.click(opener());
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("moves initial focus inside the dialog, to the first control", async () => {
    render(<Harness />);
    await userEvent.click(opener());
    expect(screen.getByRole("textbox", { name: "Reason" })).toHaveFocus();
  });

  it("keeps focus inside when the close button is the only tabbable element", async () => {
    render(<Harness>Plain text</Harness>);
    await userEvent.click(opener());
    // The close button is the only tabbable element, so focus lands there, still inside the dialog.
    expect(screen.getByRole("dialog")).toContainElement(document.activeElement as HTMLElement);
  });

  it("honours data-autofocus for the initial focus", async () => {
    render(
      <Harness>
        <TextField label="Reason" />
        <Button variant="secondary" data-autofocus="">
          Cancel
        </Button>
      </Harness>,
    );
    await userEvent.click(opener());
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
  });

  it("Tab cycles forward and wraps inside the dialog", async () => {
    render(<Harness />);
    await userEvent.click(opener());
    const dialog = screen.getByRole("dialog");
    const order = [
      screen.getByRole("textbox", { name: "Reason" }),
      screen.getByRole("button", { name: "Cancel" }),
      screen.getByRole("button", { name: "Confirm" }),
      screen.getByRole("button", { name: "Close" }),
    ];
    expect(order[0]).toHaveFocus();
    for (const next of [...order.slice(1), order[0]!]) {
      await userEvent.tab();
      expect(next).toHaveFocus();
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
    }
  });

  it("Shift+Tab cycles backward and wraps inside the dialog", async () => {
    render(<Harness />);
    await userEvent.click(opener());
    await userEvent.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Confirm" })).toHaveFocus();
  });

  it("pulls focus back when it escapes the dialog", async () => {
    render(<Harness />);
    await userEvent.click(opener());
    screen.getByRole("button", { name: "Other control" }).focus();
    expect(screen.getByRole("dialog")).toContainElement(document.activeElement as HTMLElement);
  });

  it("makes the rest of the page inert while open and restores it after", async () => {
    const { container } = render(<Harness />);
    await userEvent.click(opener());
    expect(container).toHaveAttribute("inert");
    await userEvent.keyboard("{Escape}");
    expect(container).not.toHaveAttribute("inert");
  });

  it("returns focus to the element that opened it", async () => {
    render(<Harness />);
    await userEvent.click(opener());
    await userEvent.keyboard("{Escape}");
    expect(opener()).toHaveFocus();
  });

  it("returns focus to the opener after closing with a button inside", async () => {
    render(<Harness />);
    await userEvent.click(opener());
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(opener()).toHaveFocus();
  });

  it("returns focus to returnFocusTo when given", async () => {
    const ref = createRef<HTMLElement>();
    render(
      <>
        <button ref={ref as React.RefObject<HTMLButtonElement>} type="button">
          Somewhere else
        </button>
        <Harness returnFocusTo={ref} />
      </>,
    );
    await userEvent.click(opener());
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Somewhere else" })).toHaveFocus();
  });

  describe("focus return fallbacks", () => {
    function Unmounting() {
      const [open, setOpen] = useState(false);
      const [showOpener, setShowOpener] = useState(true);
      return (
        <>
          <section data-testid="area">
            {showOpener ? (
              <button type="button" onClick={() => setOpen(true)}>
                Open dialog
              </button>
            ) : null}
          </section>
          <Dialog open={open} onClose={() => setOpen(false)} title="Remove?">
            <Button variant="secondary" onClick={() => setShowOpener(false)}>
              Remove opener
            </Button>
          </Dialog>
        </>
      );
    }

    it("when the opener unmounts while open, focus goes to its nearest connected ancestor", async () => {
      render(<Unmounting />);
      await userEvent.click(opener());
      await userEvent.click(screen.getByRole("button", { name: "Remove opener" }));
      expect(screen.queryByRole("button", { name: "Open dialog", hidden: true })).toBeNull();
      await userEvent.keyboard("{Escape}");
      const area = screen.getByTestId("area");
      expect(area).toHaveFocus();
      // The temporary tabindex does not stay in the tab order.
      area.blur();
      expect(area).not.toHaveAttribute("tabindex");
    });

    it("returns focus to the opener even when the browser did not focus it on click (Safari)", async () => {
      render(<Harness />);
      const button = opener();
      // pointerdown + click without any focus change, as Safari and Firefox on macOS do for buttons.
      fireEvent.pointerDown(button);
      fireEvent.click(button);
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(document.activeElement).not.toBe(button);
      await userEvent.keyboard("{Escape}");
      expect(button).toHaveFocus();
    });
  });

  describe("long content: the panel scrolls", () => {
    // jsdom does no layout, so the layout facts the dialog reads are stubbed: a panel 400px tall whose content is
    // 1200px tall, and controls placed by `data-top` (the panel's visible area is 0 to 400).
    const PANEL_CLIENT = 400;
    const PANEL_SCROLL = 1200;
    const rect = (top: number, height: number) => ({ x: 0, y: top, top, bottom: top + height, left: 0, right: 200, width: 200, height, toJSON: () => ({}) }) as DOMRect;
    const focusCalls: Array<{ element: Element; options: FocusOptions | undefined }> = [];

    beforeEach(() => {
      focusCalls.length = 0;
      vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
        if (this.classList.contains("sds-dialog")) return rect(0, PANEL_CLIENT);
        return rect(Number((this as HTMLElement).dataset.top ?? 0), 44);
      });
      const panelOnly = (value: number) =>
        function (this: Element) {
          return this.classList.contains("sds-dialog") ? value : 0;
        };
      Object.defineProperty(HTMLElement.prototype, "scrollHeight", { configurable: true, get: panelOnly(PANEL_SCROLL) });
      Object.defineProperty(HTMLElement.prototype, "clientHeight", { configurable: true, get: panelOnly(PANEL_CLIENT) });
      const realFocus = HTMLElement.prototype.focus;
      vi.spyOn(HTMLElement.prototype, "focus").mockImplementation(function (this: HTMLElement, options?: FocusOptions) {
        focusCalls.push({ element: this, options });
        return realFocus.call(this, options);
      });
    });

    afterEach(() => {
      vi.restoreAllMocks();
      Reflect.deleteProperty(HTMLElement.prototype, "scrollHeight");
      Reflect.deleteProperty(HTMLElement.prototype, "clientHeight");
    });

    const clauses = Array.from({ length: 14 }, (_, index) => <p key={index}>Clause {index + 1}</p>);

    it("starts on the dialog itself, not on a footer action below the fold, and does not scroll to it", async () => {
      render(
        <Harness>
          {clauses}
          <Button variant="primary" data-top="1100">
            Accept terms
          </Button>
        </Harness>,
      );
      await userEvent.click(opener());
      const dialog = screen.getByRole("dialog");
      expect(dialog).toHaveFocus();
      expect(screen.getByRole("button", { name: "Accept terms" })).not.toHaveFocus();
      const initial = focusCalls.find((call) => call.element === dialog);
      expect(initial?.options).toMatchObject({ preventScroll: true });
      expect(focusCalls.some((call) => call.element.textContent === "Accept terms")).toBe(false);
      expect(dialog.scrollTop).toBe(0);
    });

    it("still starts on the first control when that control is inside the visible area", async () => {
      render(
        <Harness>
          <TextField label="Reason" data-top="20" />
          {clauses}
          <Button variant="primary" data-top="1100">
            Accept terms
          </Button>
        </Harness>,
      );
      await userEvent.click(opener());
      expect(screen.getByRole("textbox", { name: "Reason" })).toHaveFocus();
    });

    it("keeps data-autofocus working in long content", async () => {
      render(
        <Harness>
          {clauses}
          <Button variant="primary" data-top="1100" data-autofocus="">
            Accept terms
          </Button>
        </Harness>,
      );
      await userEvent.click(opener());
      expect(screen.getByRole("button", { name: "Accept terms" })).toHaveFocus();
    });

    it("a destructive dialog starts on the dialog too when its safe action is below the fold, never on the danger action", async () => {
      render(
        <Harness destructive>
          {clauses}
          <Button variant="secondary" data-top="1050">
            Keep match
          </Button>
          <Button variant="danger" data-top="1100">
            Discard match
          </Button>
        </Harness>,
      );
      await userEvent.click(opener());
      expect(screen.getByRole("alertdialog")).toHaveFocus();
      expect(screen.getByRole("button", { name: "Discard match" })).not.toHaveFocus();
    });

    it("Tab from the dialog goes to the first control and Shift+Tab wraps to the last, so keyboard users can still reach everything", async () => {
      render(
        <Harness>
          {clauses}
          <Button variant="primary" data-top="1100">
            Accept terms
          </Button>
        </Harness>,
      );
      await userEvent.click(opener());
      await userEvent.tab({ shift: true });
      expect(screen.getByRole("dialog")).toContainElement(document.activeElement as HTMLElement);
      expect(document.activeElement).not.toBe(screen.getByRole("dialog"));
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Close" }));
    });
  });

  describe("destructive", () => {
    it("is an alertdialog with a danger icon next to the title", async () => {
      const { baseElement } = render(<Harness destructive />);
      await userEvent.click(opener());
      const dialog = screen.getByRole("alertdialog", { name: "Discard this match?" });
      expect(dialog).toHaveAttribute("aria-modal", "true");
      expect(dialog).toHaveAttribute("data-destructive");
      expect(baseElement.querySelector(".sds-dialog__title .sds-status-icon")).toHaveAttribute("aria-hidden", "true");
    });

    it("does not start focus on the danger action", async () => {
      render(
        <Harness destructive>
          <Button variant="danger">Discard match</Button>
          <Button variant="secondary">Keep match</Button>
        </Harness>,
      );
      await userEvent.click(opener());
      expect(screen.getByRole("button", { name: "Keep match" })).toHaveFocus();
    });

    it("still closes on Escape and returns focus", async () => {
      render(<Harness destructive />);
      await userEvent.click(opener());
      await userEvent.keyboard("{Escape}");
      expect(screen.queryByRole("alertdialog")).toBeNull();
      expect(opener()).toHaveFocus();
    });
  });

  it("applies density to the dialog", async () => {
    render(
      <Dialog open onClose={() => {}} title="Compact" density="compact">
        Body
      </Dialog>,
    );
    expect(screen.getByRole("dialog").closest("[data-density]")).toHaveAttribute("data-density", "compact");
  });

  describe("prefers-reduced-motion", () => {
    const css = readCss(__dirname, "Dialog.css");

    it("removes the entrance animation", () => {
      expect(reducedMotionBlocks(css).length).toBeGreaterThan(0);
      expect(withoutReducedMotion(css)).toMatch(/animation\s*:/);
      expect(reducedMotionDisables(css, ".sds-dialog", "animation")).toBe(true);
      expect(reducedMotionDisables(css, ".sds-dialog-scrim", "animation")).toBe(true);
    });
  });
});
