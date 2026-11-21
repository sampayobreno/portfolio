import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { axe } from "vitest-axe";

import { readCss, reducedMotionBlocks, reducedMotionDisables, withoutReducedMotion } from "../../../tests/css";
import { Dialog } from "../Dialog/Dialog";
import { ToastProvider, useToast } from "./Toast";
import type { ToastOptions } from "./Toast";

function Trigger({ options, label = "Show toast" }: { options: ToastOptions; label?: string }) {
  const toast = useToast();
  return (
    <button type="button" onClick={() => toast.show(options)}>
      {label}
    </button>
  );
}

function setup(options: ToastOptions, providerProps: Partial<Parameters<typeof ToastProvider>[0]> = {}) {
  return render(
    <ToastProvider {...providerProps}>
      <Trigger options={options} />
    </ToastProvider>,
  );
}

// The region is portalled to <body>, so it is looked up on the document, not in the render container.
const liveRegion = () => document.querySelector<HTMLElement>('[aria-live="polite"]')!;

describe("Toast", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("forwards `lang` to the live region (it is portalled out of its host's language) and sets none by default", () => {
    const { unmount } = setup({ tone: "success", message: "Guardado" }, { lang: "es" });
    expect(liveRegion()).toHaveAttribute("lang", "es");
    unmount();
    setup({ tone: "success", message: "Saved" });
    expect(liveRegion()).not.toHaveAttribute("lang");
  });

  it("renders an empty aria-live=polite region before any toast so announcements are picked up", () => {
    setup({ tone: "success", message: "Saved" });
    const region = liveRegion();
    expect(region).toBeInTheDocument();
    expect(region).toBeEmptyDOMElement();
  });

  it("puts the message inside the aria-live region when shown", async () => {
    setup({ tone: "success", message: "Match approved" });
    await userEvent.click(screen.getByRole("button", { name: "Show toast" }));
    expect(within(liveRegion()).getByText("Match approved")).toBeInTheDocument();
  });

  it("has no axe violations for every tone, with and without undo", async () => {
    const { baseElement } = render(
      <ToastProvider>
        <Trigger options={{ tone: "info", message: "Info toast" }} label="info" />
        <Trigger options={{ tone: "success", message: "Success toast", undo: () => {} }} label="success" />
        <Trigger options={{ tone: "error", message: "Error toast" }} label="error" />
      </ToastProvider>,
    );
    for (const name of ["info", "success", "error"]) await userEvent.click(screen.getByRole("button", { name }));
    expect(screen.getByText("Error toast")).toBeInTheDocument();
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it("shows the tone with an icon, not colour alone", async () => {
    const { container } = setup({ tone: "error", message: "Could not save" });
    await userEvent.click(screen.getByRole("button", { name: "Show toast" }));
    const toast = screen.getByText("Could not save").closest(".sds-toast")!;
    expect(toast).toHaveAttribute("data-tone", "danger");
    expect(toast.querySelector(".sds-status-icon")).toHaveAttribute("aria-hidden", "true");
  });

  it("Undo calls the callback once and dismisses the toast", async () => {
    const undo = vi.fn();
    setup({ tone: "success", message: "Match approved", undo });
    await userEvent.click(screen.getByRole("button", { name: "Show toast" }));
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(undo).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Match approved")).toBeNull();
  });

  it("does not render Undo without an undo callback", async () => {
    setup({ tone: "info", message: "Synced" });
    await userEvent.click(screen.getByRole("button", { name: "Show toast" }));
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  });

  it("takes the Undo label from the provider or the toast, never fixed copy", async () => {
    setup({ tone: "success", message: "Aprovado", undo: () => {} }, { labels: { undo: "Desfazer", dismiss: "Fechar" } });
    await userEvent.click(screen.getByRole("button", { name: "Show toast" }));
    expect(screen.getByRole("button", { name: "Desfazer" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Fechar" })).toBeInTheDocument();
  });

  it("lets a single toast override the Undo label", async () => {
    setup({ tone: "success", message: "Done", undo: () => {}, undoLabel: "Revert" });
    await userEvent.click(screen.getByRole("button", { name: "Show toast" }));
    expect(screen.getByRole("button", { name: "Revert" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  });

  it("can be dismissed with the close button", async () => {
    setup({ tone: "info", message: "Synced" });
    await userEvent.click(screen.getByRole("button", { name: "Show toast" }));
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText("Synced")).toBeNull();
  });

  it("stays visible for at least 8 seconds, then dismisses itself", () => {
    vi.useFakeTimers();
    setup({ tone: "success", message: "Match approved" });
    act(() => screen.getByRole("button", { name: "Show toast" }).click());
    act(() => {
      vi.advanceTimersByTime(7_999);
    });
    expect(screen.getByText("Match approved")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByText("Match approved")).toBeNull();
  });

  it("honours a custom duration and duration 0 keeps the toast until dismissed", () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <Trigger options={{ tone: "info", message: "Short", duration: 1_000 }} label="short" />
        <Trigger options={{ tone: "info", message: "Sticky", duration: 0 }} label="sticky" />
      </ToastProvider>,
    );
    act(() => screen.getByRole("button", { name: "short" }).click());
    act(() => screen.getByRole("button", { name: "sticky" }).click());
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(screen.queryByText("Short")).toBeNull();
    expect(screen.getByText("Sticky")).toBeInTheDocument();
  });

  it("pauses the timer while the pointer is over the toast", () => {
    vi.useFakeTimers();
    setup({ tone: "success", message: "Match approved" });
    act(() => screen.getByRole("button", { name: "Show toast" }).click());
    const toast = screen.getByText("Match approved").closest(".sds-toast")!;
    act(() => {
      vi.advanceTimersByTime(5_000);
    });
    act(() => {
      toast.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    });
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(screen.getByText("Match approved")).toBeInTheDocument();
    act(() => {
      toast.dispatchEvent(new MouseEvent("mouseout", { bubbles: true }));
    });
    act(() => {
      vi.advanceTimersByTime(8_000);
    });
    expect(screen.queryByText("Match approved")).toBeNull();
  });

  it("pauses the timer while focus is inside the toast", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    setup({ tone: "success", message: "Match approved", undo: () => {} });
    await act(async () => screen.getByRole("button", { name: "Show toast" }).click());
    act(() => screen.getByRole("button", { name: "Undo" }).focus());
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(screen.getByText("Match approved")).toBeInTheDocument();
  });

  it("stacks several toasts", async () => {
    render(
      <ToastProvider>
        <Trigger options={{ tone: "info", message: "First" }} label="one" />
        <Trigger options={{ tone: "info", message: "Second" }} label="two" />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "one" }));
    await userEvent.click(screen.getByRole("button", { name: "two" }));
    expect(screen.getByText("First")).toBeInTheDocument();
    expect(screen.getByText("Second")).toBeInTheDocument();
  });

  it("throws a clear error when useToast is used outside a ToastProvider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Trigger options={{ tone: "info", message: "x" }} />)).toThrow(/ToastProvider/);
    spy.mockRestore();
  });

  it("applies density to the region", async () => {
    setup({ tone: "info", message: "Compact" }, { density: "compact" });
    await userEvent.click(screen.getByRole("button", { name: "Show toast" }));
    expect(screen.getByText("Compact").closest(".sds-toast")).toHaveAttribute("data-density", "compact");
  });

  describe("default duration", () => {
    it("a toast with undo outlives the short default and stays until 20 seconds", () => {
      vi.useFakeTimers();
      setup({ tone: "success", message: "Match approved", undo: () => {} });
      act(() => screen.getByRole("button", { name: "Show toast" }).click());
      act(() => {
        vi.advanceTimersByTime(8_000);
      });
      expect(screen.getByText("Match approved")).toBeInTheDocument();
      act(() => {
        vi.advanceTimersByTime(11_999);
      });
      expect(screen.getByText("Match approved")).toBeInTheDocument();
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(screen.queryByText("Match approved")).toBeNull();
    });

    it("a toast without an action keeps the short 8 second default", () => {
      vi.useFakeTimers();
      setup({ tone: "info", message: "Synced" });
      act(() => screen.getByRole("button", { name: "Show toast" }).click());
      act(() => {
        vi.advanceTimersByTime(8_000);
      });
      expect(screen.queryByText("Synced")).toBeNull();
    });

    it("an explicit duration wins over the undo default", () => {
      vi.useFakeTimers();
      setup({ tone: "success", message: "Quick", undo: () => {}, duration: 2_000 });
      act(() => screen.getByRole("button", { name: "Show toast" }).click());
      act(() => {
        vi.advanceTimersByTime(2_000);
      });
      expect(screen.queryByText("Quick")).toBeNull();
    });
  });

  describe("focus after Undo or Dismiss", () => {
    it("returns focus to where it was before entering the toast after Undo", async () => {
      const undo = vi.fn();
      setup({ tone: "success", message: "Match approved", undo });
      const trigger = screen.getByRole("button", { name: "Show toast" });
      await userEvent.click(trigger);
      await userEvent.tab();
      expect(screen.getByRole("button", { name: "Undo" })).toHaveFocus();
      await userEvent.keyboard("{Enter}");
      expect(undo).toHaveBeenCalledTimes(1);
      expect(screen.queryByText("Match approved")).toBeNull();
      expect(trigger).toHaveFocus();
    });

    it("returns focus after Dismiss", async () => {
      setup({ tone: "info", message: "Synced" });
      const trigger = screen.getByRole("button", { name: "Show toast" });
      await userEvent.click(trigger);
      await userEvent.tab();
      expect(screen.getByRole("button", { name: "Dismiss" })).toHaveFocus();
      await userEvent.keyboard("{Enter}");
      expect(screen.queryByText("Synced")).toBeNull();
      expect(trigger).toHaveFocus();
    });

    it("falls back to what had focus when the toast was raised if the previous element is gone", async () => {
      function Page() {
        const [showOther, setShowOther] = useState(true);
        const toast = useToast();
        return (
          <>
            <button type="button" onClick={() => toast.show({ tone: "info", message: "Synced", undo: () => setShowOther(false) })}>
              Raise
            </button>
            {showOther ? <button type="button">Other</button> : null}
          </>
        );
      }
      render(
        <ToastProvider>
          <Page />
        </ToastProvider>,
      );
      const raise = screen.getByRole("button", { name: "Raise" });
      await userEvent.click(raise);
      screen.getByRole("button", { name: "Other" }).focus();
      await userEvent.tab();
      expect(screen.getByRole("button", { name: "Undo" })).toHaveFocus();
      await userEvent.keyboard("{Enter}");
      expect(screen.queryByRole("button", { name: "Other" })).toBeNull();
      expect(raise).toHaveFocus();
    });

    it("does not move focus when the toast closes while focus is elsewhere", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      setup({ tone: "info", message: "Synced" });
      await act(async () => screen.getByRole("button", { name: "Show toast" }).click());
      const trigger = screen.getByRole("button", { name: "Show toast" });
      trigger.focus();
      act(() => {
        vi.advanceTimersByTime(8_000);
      });
      expect(screen.queryByText("Synced")).toBeNull();
      expect(trigger).toHaveFocus();
    });
  });

  describe("with a Dialog", () => {
    function Flow() {
      const toast = useToast();
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open
          </button>
          <Dialog open={open} onClose={() => setOpen(false)} title="Discard?">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                toast.show({ tone: "success", message: "Match discarded", undo: () => {} });
              }}
            >
              Discard
            </button>
            <button type="button" onClick={() => toast.show({ tone: "info", message: "Raised while open" })}>
              Raise now
            </button>
          </Dialog>
        </>
      );
    }
    const renderFlow = () =>
      render(
        <ToastProvider>
          <Flow />
        </ToastProvider>,
      );

    it("a toast raised in the same commit as the dialog closing is announced, not inert", async () => {
      renderFlow();
      await userEvent.click(screen.getByRole("button", { name: "Open" }));
      await userEvent.click(screen.getByRole("button", { name: "Discard" }));
      const region = liveRegion();
      expect(within(region).getByText("Match discarded")).toBeInTheDocument();
      expect(region.closest("[inert]")).toBeNull();
      expect(screen.getByRole("button", { name: "Open" }).closest("[inert]")).toBeNull();
    });

    it("keeps the toast region active while the dialog is open, and the toast stays clickable", async () => {
      renderFlow();
      await userEvent.click(screen.getByRole("button", { name: "Open" }));
      await userEvent.click(screen.getByRole("button", { name: "Raise now" }));
      const region = liveRegion();
      expect(region.closest("[inert]")).toBeNull();
      expect(within(region).getByText("Raised while open")).toBeInTheDocument();
      // The page behind stays inert.
      expect(screen.getByRole("button", { name: "Open", hidden: true }).closest("[inert]")).not.toBeNull();
      // Focusing the toast is not undone by the dialog's focus trap.
      within(region).getByRole("button", { name: "Dismiss" }).focus();
      expect(within(region).getByRole("button", { name: "Dismiss" })).toHaveFocus();
    });
  });

  describe("prefers-reduced-motion", () => {
    const css = readCss(__dirname, "Toast.css");

    it("has a reduced-motion block", () => {
      expect(reducedMotionBlocks(css).length).toBeGreaterThan(0);
    });

    it("removes the toast entrance animation and transitions", () => {
      expect(withoutReducedMotion(css)).toMatch(/animation\s*:/);
      expect(reducedMotionDisables(css, ".sds-toast", "animation")).toBe(true);
      expect(reducedMotionDisables(css, ".sds-toast", "transition")).toBe(true);
    });
  });
});
