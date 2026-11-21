import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";

import { readCss, reducedMotionBlocks, reducedMotionDisables, withoutReducedMotion } from "../../../tests/css";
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

const liveRegion = (container: HTMLElement) => container.querySelector<HTMLElement>('[aria-live="polite"]')!;

describe("Toast", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders an empty aria-live=polite region before any toast so announcements are picked up", () => {
    const { container } = setup({ tone: "success", message: "Saved" });
    const region = liveRegion(container);
    expect(region).toBeInTheDocument();
    expect(region).toBeEmptyDOMElement();
  });

  it("puts the message inside the aria-live region when shown", async () => {
    const { container } = setup({ tone: "success", message: "Match approved" });
    await userEvent.click(screen.getByRole("button", { name: "Show toast" }));
    expect(within(liveRegion(container)).getByText("Match approved")).toBeInTheDocument();
  });

  it("has no axe violations for every tone, with and without undo", async () => {
    const { container } = render(
      <ToastProvider>
        <Trigger options={{ tone: "info", message: "Info toast" }} label="info" />
        <Trigger options={{ tone: "success", message: "Success toast", undo: () => {} }} label="success" />
        <Trigger options={{ tone: "error", message: "Error toast" }} label="error" />
      </ToastProvider>,
    );
    for (const name of ["info", "success", "error"]) await userEvent.click(screen.getByRole("button", { name }));
    expect(screen.getByText("Error toast")).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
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
