import { act, render, renderHook, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { axe } from "vitest-axe";

import { readCss, reducedMotionBlocks } from "../../../tests/css";
import { Suggestion } from "./Suggestion";
import type { SuggestionProps } from "./Suggestion";
import type { Result, SuggestionCandidate, SuggestionState } from "./types";
import { useSuggestion } from "./useSuggestion";

const ALL_STATES: SuggestionState[] = ["loading", "suggested", "lowConfidence", "accepted", "dismissed", "error", "none"];
const VARIANTS = ["inline", "card"] as const;
const DENSITIES = ["compact", "comfortable"] as const;

const candidate: SuggestionCandidate<string> = {
  value: "PO-4471",
  confidence: 0.92,
  evidence: [
    { label: "Supplier", original: "Nordvik Paper AB", suggested: "Nordvik Paper AB" },
    { label: "Amount", original: "€1,240.00", suggested: "€1,204.00" },
    { label: "Delivery date", suggested: "12 Nov 2026" },
  ],
};

function setup(props: Partial<SuggestionProps<string>> = {}) {
  const handlers = {
    onAccept: vi.fn(),
    onDismiss: vi.fn(),
    onUndo: vi.fn(),
    onRetry: vi.fn(),
    onEdit: vi.fn(),
  };
  const utils = render(<Suggestion variant="card" state="suggested" suggestion={candidate} {...handlers} {...props} />);
  return { ...utils, ...handlers, user: userEvent.setup() };
}

/** A promise the test resolves or rejects by hand, plus the AbortSignal the hook passed in. */
function deferredFetcher<T>() {
  const calls: Array<{ signal: AbortSignal; resolve: (r: Result<T>) => void; reject: (e: unknown) => void }> = [];
  const fetcher = vi.fn(
    (signal: AbortSignal) =>
      new Promise<Result<T>>((resolve, reject) => {
        calls.push({ signal, resolve, reject });
      }),
  );
  return { fetcher, calls };
}

/* ---------- The six rules ---------- */

describe("Suggestion — rule 1: never applied by itself", () => {
  it("does not call onAccept on render, on focus or on hover; only after a click", async () => {
    const { onAccept, user } = setup();
    const accept = screen.getByRole("button", { name: "Accept" });
    await user.hover(accept);
    await user.tab();
    expect(onAccept).not.toHaveBeenCalled();
    await user.click(accept);
    expect(onAccept).toHaveBeenCalledTimes(1);
    expect(onAccept).toHaveBeenCalledWith("PO-4471");
  });

  it("the hook never reaches `accepted` without an explicit accept()", async () => {
    const { fetcher, calls } = deferredFetcher<string>();
    const { result } = renderHook(() => useSuggestion({ fetcher, original: "", minConfidence: 0.7 }));
    await act(async () => calls[0]!.resolve(candidate));
    expect(result.current.state).toBe("suggested");
    expect(result.current.value).toBe("");
  });
});

describe("Suggestion — rule 2: always shows why", () => {
  it.each(["suggested", "lowConfidence"] as const)("shows every evidence row in %s", (state) => {
    setup({ state });
    const evidence = screen.getByRole("list", { name: "Why this suggestion" });
    const rows = within(evidence).getAllByRole("listitem");
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent("Supplier");
    expect(rows[1]).toHaveTextContent("€1,240.00");
    expect(rows[1]).toHaveTextContent("€1,204.00");
    expect(rows[2]).toHaveTextContent("12 Nov 2026");
  });

  it("marks a difference with text, not colour alone", () => {
    setup();
    const rows = within(screen.getByRole("list", { name: "Why this suggestion" })).getAllByRole("listitem");
    expect(rows[1]).toHaveTextContent(/changed/i);
    expect(rows[1]).toHaveAttribute("data-diff", "changed");
    expect(rows[0]).toHaveTextContent(/matches/i);
    expect(rows[0]).toHaveAttribute("data-diff", "same");
    // A row with only a suggested value is neither: it is context.
    expect(rows[2]).toHaveAttribute("data-diff", "info");
    expect(rows[2]).not.toHaveTextContent(/changed|matches/i);
  });

  it("names the original and suggested values for screen readers", () => {
    setup();
    const amount = within(screen.getByRole("list", { name: "Why this suggestion" })).getAllByRole("listitem")[1]!;
    expect(amount).toHaveTextContent("Yours: €1,240.00");
    expect(amount).toHaveTextContent("Suggested: €1,204.00");
  });
});

describe("Suggestion — rule 3: dismissing is as easy as accepting", () => {
  it.each(DENSITIES)("Accept and Dismiss share variant, size and focus treatment (%s)", async (density) => {
    const { user } = setup({ density });
    const accept = screen.getByRole("button", { name: "Accept" });
    const dismiss = screen.getByRole("button", { name: "Dismiss" });
    for (const attr of ["class", "data-variant", "data-density"]) {
      expect(dismiss.getAttribute(attr)).toBe(accept.getAttribute(attr));
    }
    expect(accept).toHaveAttribute("data-density", density);
    expect(accept).not.toHaveAttribute("tabindex");
    expect(dismiss).not.toHaveAttribute("tabindex");
    // Both are reachable with Tab, one after the other in reading order.
    accept.focus();
    await user.tab();
    const next = document.activeElement;
    expect([dismiss, screen.getByRole("button", { name: "Edit" })]).toContain(next);
  });

  it("Dismiss stays enabled and tabbable in lowConfidence, like Accept", () => {
    setup({ state: "lowConfidence" });
    const accept = screen.getByRole("button", { name: "Accept" });
    const dismiss = screen.getByRole("button", { name: "Dismiss" });
    expect(accept).not.toBeDisabled();
    expect(dismiss).not.toBeDisabled();
    expect(dismiss.className).toBe(accept.className);
  });
});

describe("Suggestion — rule 4: accepting can be undone", () => {
  it("useSuggestion: undo restores the original value exactly (same reference)", async () => {
    const original = { street: "Carrer de Colón 12", postcode: "46005" };
    const fixed = { street: "Carrer de Colón 12", postcode: "46004" };
    const { fetcher, calls } = deferredFetcher<typeof original>();
    const { result } = renderHook(() => useSuggestion({ fetcher, original, minConfidence: 0.5 }));
    await act(async () => calls[0]!.resolve({ value: fixed, confidence: 0.9, evidence: [] }));
    act(() => result.current.accept());
    expect(result.current.state).toBe("accepted");
    expect(result.current.value).toBe(fixed);
    act(() => result.current.undo());
    expect(result.current.value).toBe(original);
    expect(result.current.state).toBe("suggested");
  });

  it("accept(value) applies an edited value, and undo still restores the original", async () => {
    const { fetcher, calls } = deferredFetcher<string>();
    const { result } = renderHook(() => useSuggestion({ fetcher, original: "46005", minConfidence: 0.5 }));
    await act(async () => calls[0]!.resolve({ value: "46004", confidence: 0.9, evidence: [] }));
    act(() => result.current.accept("46003"));
    expect(result.current.value).toBe("46003");
    act(() => result.current.undo());
    expect(result.current.value).toBe("46005");
  });

  it("undo restores the pre-accept snapshot when the host writes the accepted value back into `original`", async () => {
    const { fetcher, calls } = deferredFetcher<string>();
    const { result, rerender } = renderHook(({ original }) => useSuggestion({ fetcher, original, minConfidence: 0.5 }), {
      initialProps: { original: "46005" },
    });
    await act(async () => calls[0]!.resolve({ value: "46004", confidence: 0.9, evidence: [] }));
    act(() => result.current.accept());
    // Controlled field: the host stores the accepted value as its own value.
    rerender({ original: result.current.value });
    expect(result.current.value).toBe("46004");
    let restored: string | undefined;
    act(() => {
      restored = result.current.undo();
    });
    expect(restored).toBe("46005");
    expect(result.current.value).toBe("46005");
    // Once the host writes the restored value back, `original` is the source again.
    rerender({ original: "46005" });
    expect(result.current.value).toBe("46005");
    // And the person's later typing wins.
    rerender({ original: "46006" });
    expect(result.current.value).toBe("46006");
  });

  it("drops the snapshot as soon as `original` moves away: typing the old accepted value afterwards is the person's value", async () => {
    const { fetcher, calls } = deferredFetcher<string>();
    const { result, rerender } = renderHook(({ original }) => useSuggestion({ fetcher, original, minConfidence: 0.5 }), {
      initialProps: { original: "46005" },
    });
    await act(async () => calls[0]!.resolve({ value: "46004", confidence: 0.9, evidence: [] }));
    act(() => result.current.accept());
    rerender({ original: result.current.value }); // controlled host wrote "46004" back
    act(() => {
      result.current.undo();
    });
    expect(result.current.value).toBe("46005"); // snapshot wins while `original` is still the stale "46004"
    rerender({ original: "46005" }); // host writes the restored value back
    expect(result.current.value).toBe("46005");
    // The person now types exactly the value that was accepted earlier. It must not snap back.
    rerender({ original: "46004" });
    expect(result.current.value).toBe("46004");
    rerender({ original: "46005" });
    expect(result.current.value).toBe("46005");
    rerender({ original: "46004" });
    expect(result.current.value).toBe("46004");
  });

  it("a plain accept → undo round trip returns the original and the open state", async () => {
    const { fetcher, calls } = deferredFetcher<string>();
    const { result } = renderHook(() => useSuggestion({ fetcher, original: "mine", minConfidence: 0.95 }));
    await act(async () => calls[0]!.resolve({ value: "theirs", confidence: 0.9, evidence: [] }));
    act(() => result.current.accept());
    let restored: string | undefined;
    act(() => {
      restored = result.current.undo();
    });
    expect(restored).toBe("mine");
    expect(result.current.value).toBe("mine");
    expect(result.current.state).toBe("lowConfidence");
  });

  it("object values: undo returns the very snapshot object, deep-equal to the pre-accept value", async () => {
    type Address = { street: string; postcode: string };
    const before: Address = { street: "Carrer de Colón 12", postcode: "46005" };
    const fixed: Address = { street: "Carrer de Colón 12", postcode: "46004" };
    const { fetcher, calls } = deferredFetcher<Address>();
    const { result, rerender } = renderHook(({ original }) => useSuggestion({ fetcher, original, minConfidence: 0.5 }), {
      initialProps: { original: before },
    });
    await act(async () => calls[0]!.resolve({ value: fixed, confidence: 0.9, evidence: [] }));
    act(() => result.current.accept());
    rerender({ original: { ...result.current.value } });
    act(() => {
      result.current.undo();
    });
    expect(result.current.value).toBe(before);
    expect(result.current.value).toEqual({ street: "Carrer de Colón 12", postcode: "46005" });
  });

  it("undo outside `accepted` returns undefined and changes nothing", async () => {
    const { fetcher, calls } = deferredFetcher<string>();
    const { result } = renderHook(() => useSuggestion({ fetcher, original: "mine", minConfidence: 0.5 }));
    await act(async () => calls[0]!.resolve({ value: "theirs", confidence: 0.9, evidence: [] }));
    let restored: string | undefined = "sentinel";
    act(() => {
      restored = result.current.undo();
    });
    expect(restored).toBeUndefined();
    expect(result.current.state).toBe("suggested");
  });

  it("shows an in-place, keyboard-reachable Undo when accepted", async () => {
    const { onUndo, user } = setup({ state: "accepted" });
    const undo = screen.getByRole("button", { name: "Undo" });
    await user.tab();
    expect(undo).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onUndo).toHaveBeenCalledTimes(1);
  });
});

describe("Suggestion — rule 5: no suggestion is a normal state", () => {
  it.each(VARIANTS)("`none` renders without role=alert and without actions (%s)", (variant) => {
    setup({ variant, state: "none", suggestion: undefined });
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("No suggestion for this entry.");
  });

  it("the hook resolves an empty result to `none`, not `error`", async () => {
    const { fetcher, calls } = deferredFetcher<string>();
    const { result } = renderHook(() => useSuggestion({ fetcher, original: "", minConfidence: 0.7 }));
    await act(async () => calls[0]!.resolve(null));
    expect(result.current.state).toBe("none");
    expect(result.current.suggestion).toBeUndefined();
  });

  it("no state uses role=alert (state changes are announced politely)", () => {
    for (const state of ALL_STATES) {
      const { unmount } = setup({ state });
      expect(screen.queryByRole("alert"), state).toBeNull();
      expect(screen.getByRole("status")).toBeInTheDocument();
      unmount();
    }
  });
});

describe("Suggestion — rule 6: honest label", () => {
  it.each(VARIANTS.flatMap((variant) => ALL_STATES.map((state) => [variant, state] as const)))(
    "%s / %s shows 'Automatic suggestion' unless the state is `none`",
    (variant, state) => {
      setup({ variant, state, suggestion: state === "none" ? undefined : candidate });
      if (state === "none") expect(screen.queryByText("Automatic suggestion")).toBeNull();
      else expect(screen.getByText("Automatic suggestion")).toBeInTheDocument();
    },
  );

  it("names the group with the label so screen readers hear it is automatic", () => {
    setup();
    expect(screen.getByRole("group", { name: "Automatic suggestion" })).toBeInTheDocument();
  });
});

/* ---------- Review focus ---------- */

describe("Suggestion — guarded actions", () => {
  it("a double click on Accept calls onAccept exactly once", async () => {
    const { onAccept, user } = setup();
    await user.dblClick(screen.getByRole("button", { name: "Accept" }));
    expect(onAccept).toHaveBeenCalledTimes(1);
  });

  it("stays guarded when the host re-renders with a fresh candidate object between clicks", async () => {
    const { onAccept, onDismiss, onUndo, rerender, user } = setup();
    await user.click(screen.getByRole("button", { name: "Accept" }));
    rerender(<Suggestion variant="card" state="suggested" suggestion={{ ...candidate }} onAccept={onAccept} onDismiss={onDismiss} onUndo={onUndo} />);
    await user.click(screen.getByRole("button", { name: "Accept" }));
    expect(onAccept).toHaveBeenCalledTimes(1);
  });

  it("recovers when the host ignores an accept: a later deliberate click calls onAccept again", async () => {
    const now = vi.spyOn(Date, "now").mockReturnValue(10_000);
    const { onAccept, onDismiss, user } = setup();
    await user.click(screen.getByRole("button", { name: "Accept" }));
    expect(onAccept).toHaveBeenCalledTimes(1);
    // The host's save failed: it stays in `suggested` with the same candidate. A moment later…
    now.mockReturnValue(11_000);
    await user.click(screen.getByRole("button", { name: "Accept" }));
    expect(onAccept).toHaveBeenCalledTimes(2);
    now.mockReturnValue(12_000);
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    now.mockRestore();
  });

  it("does not steal focus on a later, unrelated state change after an ignored action", async () => {
    const user = userEvent.setup();
    const handlers = { onAccept: vi.fn(), onDismiss: vi.fn(), onUndo: vi.fn() };
    const view = (state: SuggestionState) => (
      <>
        <Suggestion variant="card" state={state} suggestion={candidate} {...handlers} />
        <button type="button">Elsewhere</button>
      </>
    );
    const { rerender } = render(view("suggested"));
    await user.click(screen.getByRole("button", { name: "Accept" }));
    // The host ignored it; the person moves on.
    await user.click(screen.getByRole("button", { name: "Elsewhere" }));
    rerender(view("loading"));
    rerender(view("suggested"));
    expect(screen.getByRole("button", { name: "Elsewhere" })).toHaveFocus();
  });

  it("a double click on Dismiss calls onDismiss exactly once", async () => {
    const { onDismiss, user } = setup();
    await user.dblClick(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("the hook ignores a second accept() in the same state", async () => {
    const { fetcher, calls } = deferredFetcher<string>();
    const { result } = renderHook(() => useSuggestion({ fetcher, original: "a", minConfidence: 0.5 }));
    await act(async () => calls[0]!.resolve({ value: "b", confidence: 0.9, evidence: [] }));
    act(() => {
      result.current.accept();
      result.current.accept("c");
    });
    expect(result.current.value).toBe("b");
  });

  it("Edit hands the suggested value to the host without applying it", async () => {
    const { onEdit, onAccept, user } = setup();
    await user.click(screen.getByRole("button", { name: "Edit" }));
    expect(onEdit).toHaveBeenCalledWith("PO-4471");
    expect(onAccept).not.toHaveBeenCalled();
  });

  it("hides Edit when no onEdit is given", () => {
    render(<Suggestion variant="inline" state="suggested" suggestion={candidate} onAccept={vi.fn()} onDismiss={vi.fn()} onUndo={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
  });
});

describe("Suggestion — low confidence", () => {
  it("shows a warning with an icon and text", () => {
    const { container } = setup({ state: "lowConfidence" });
    expect(screen.getByRole("status")).toHaveTextContent("Low confidence. Check every field before you accept.");
    expect(container.querySelector('[data-tone="warning"] svg')).toHaveAttribute("aria-hidden", "true");
  });

  it("requires an extra confirmation before Accept does anything", async () => {
    const { onAccept, user } = setup({ state: "lowConfidence" });
    const accept = screen.getByRole("button", { name: "Accept" });
    expect(accept).toHaveAttribute("aria-disabled", "true");
    await user.click(accept);
    expect(onAccept).not.toHaveBeenCalled();
    await user.click(screen.getByRole("checkbox", { name: "I checked the fields and want to use this suggestion" }));
    expect(accept).not.toHaveAttribute("aria-disabled");
    await user.click(accept);
    expect(onAccept).toHaveBeenCalledWith("PO-4471");
  });

  it("the hook maps confidence below minConfidence to lowConfidence and at/above to suggested", async () => {
    const low = deferredFetcher<string>();
    const a = renderHook(() => useSuggestion({ fetcher: low.fetcher, original: "", minConfidence: 0.7 }));
    await act(async () => low.calls[0]!.resolve({ value: "x", confidence: 0.69, evidence: [] }));
    expect(a.result.current.state).toBe("lowConfidence");

    const edge = deferredFetcher<string>();
    const b = renderHook(() => useSuggestion({ fetcher: edge.fetcher, original: "", minConfidence: 0.7 }));
    await act(async () => edge.calls[0]!.resolve({ value: "x", confidence: 0.7, evidence: [] }));
    expect(b.result.current.state).toBe("suggested");
  });

  it("shows confidence as text", () => {
    setup();
    expect(screen.getByText("Confidence 92%")).toBeInTheDocument();
  });
});

describe("useSuggestion — fetching", () => {
  it("starts in loading and passes an AbortSignal to the fetcher", () => {
    const { fetcher } = deferredFetcher<string>();
    const { result } = renderHook(() => useSuggestion({ fetcher, original: "", minConfidence: 0.7 }));
    expect(result.current.state).toBe("loading");
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher.mock.calls[0]![0]).toBeInstanceOf(AbortSignal);
  });

  it("a rejected fetch becomes `error`", async () => {
    const { fetcher, calls } = deferredFetcher<string>();
    const { result } = renderHook(() => useSuggestion({ fetcher, original: "", minConfidence: 0.7 }));
    await act(async () => calls[0]!.reject(new Error("network")));
    expect(result.current.state).toBe("error");
  });

  it("aborts on unmount and a late result does not set state", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const { fetcher, calls } = deferredFetcher<string>();
    const { unmount } = renderHook(() => useSuggestion({ fetcher, original: "", minConfidence: 0.7 }));
    unmount();
    expect(calls[0]!.signal.aborted).toBe(true);
    await act(async () => calls[0]!.resolve(candidate));
    await act(async () => calls[0]!.reject(new DOMException("Aborted", "AbortError")));
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });

  it("retry aborts the pending request and ignores its late answer", async () => {
    const { fetcher, calls } = deferredFetcher<string>();
    const { result } = renderHook(() => useSuggestion({ fetcher, original: "", minConfidence: 0.7 }));
    await act(async () => calls[0]!.reject(new Error("network")));
    act(() => result.current.retry());
    act(() => result.current.retry());
    expect(calls[1]!.signal.aborted).toBe(true);
    await act(async () => calls[1]!.reject(new DOMException("Aborted", "AbortError")));
    expect(result.current.state).toBe("loading");
    await act(async () => calls[2]!.resolve(null));
    expect(result.current.state).toBe("none");
  });

  it("dismiss → retry fetches again and never re-applies the dismissed suggestion", async () => {
    const { fetcher, calls } = deferredFetcher<string>();
    const { result } = renderHook(() => useSuggestion({ fetcher, original: "mine", minConfidence: 0.5 }));
    await act(async () => calls[0]!.resolve({ value: "theirs", confidence: 0.9, evidence: [] }));
    act(() => result.current.dismiss());
    expect(result.current.state).toBe("dismissed");
    expect(result.current.value).toBe("mine");
    act(() => result.current.retry());
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(result.current.state).toBe("loading");
    expect(result.current.value).toBe("mine");
    await act(async () => calls[1]!.resolve({ value: "theirs", confidence: 0.9, evidence: [] }));
    expect(result.current.state).toBe("suggested");
    expect(result.current.value).toBe("mine");
  });

  it("retry is ignored while accepted, so it cannot silently drop an applied value", async () => {
    const { fetcher, calls } = deferredFetcher<string>();
    const { result } = renderHook(() => useSuggestion({ fetcher, original: "mine", minConfidence: 0.5 }));
    await act(async () => calls[0]!.resolve({ value: "theirs", confidence: 0.9, evidence: [] }));
    act(() => result.current.accept());
    act(() => result.current.retry());
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(result.current.state).toBe("accepted");
  });
});

describe("Suggestion — states and announcements", () => {
  it("loading shows a skeleton, is busy and hides the skeleton from assistive tech", () => {
    const { container } = setup({ state: "loading", suggestion: undefined });
    const group = screen.getByRole("group", { name: "Automatic suggestion" });
    expect(group).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Looking for a suggestion…");
    expect(container.querySelector(".sds-suggestion__skeleton")).toHaveAttribute("aria-hidden", "true");
  });

  describe("the loading placeholder reserves the result's room", () => {
    it("mirrors the result: a value row, a heading, evidence rows (3 by default, `loadingShape` sets them) and two actions", () => {
      const { container, rerender, ...handlers } = setup({ state: "loading", suggestion: undefined });
      const skeleton = container.querySelector(".sds-suggestion__skeleton") as HTMLElement;
      expect(skeleton.querySelector(".sds-suggestion__value")).not.toBeNull();
      expect(skeleton.querySelector(".sds-suggestion__evidence-heading")).not.toBeNull();
      expect(skeleton.querySelectorAll(".sds-suggestion__evidence-item")).toHaveLength(3);
      expect(skeleton.querySelectorAll(".sds-suggestion__actions .sds-button")).toHaveLength(2);
      rerender(
        <Suggestion variant="card" state="loading" loadingShape={{ valueLines: 2, evidenceRows: 4, evidenceLines: 2 }} onAccept={handlers.onAccept} onDismiss={handlers.onDismiss} onUndo={handlers.onUndo} />,
      );
      const shaped = container.querySelector(".sds-suggestion__skeleton") as HTMLElement;
      expect(shaped.querySelectorAll(".sds-suggestion__evidence-item")).toHaveLength(4);
      expect(shaped.querySelectorAll('[data-part="value"] .sds-suggestion__skeleton-bar')).toHaveLength(2);
      expect(shaped.querySelectorAll('[data-part="values"] .sds-suggestion__skeleton-bar')).toHaveLength(8);
    });

    it("uses the real, translated labels for the actions so they wrap as the result's will, yet exposes no control", () => {
      setup({ state: "loading", suggestion: undefined, labels: { accept: "Utiliser la suggestion", dismiss: "Garder la mienne" } });
      const skeleton = document.querySelector(".sds-suggestion__skeleton") as HTMLElement;
      const buttons = [...skeleton.querySelectorAll<HTMLButtonElement>(".sds-button")];
      expect(buttons.map((button) => button.textContent)).toEqual(["Utiliser la suggestion", "Garder la mienne"]);
      buttons.forEach((button) => {
        expect(button).toBeDisabled();
        expect(button).toHaveAttribute("tabindex", "-1");
      });
      expect(screen.queryByRole("button")).toBeNull();
    });

    it("lays out a stand-in for the value when the host passes one, hidden from assistive tech", () => {
      setup({ state: "loading", suggestion: undefined, loadingPreview: "Calle Mayor 12, 46004 València" });
      const ghost = document.querySelector(".sds-suggestion__skeleton-ghost") as HTMLElement;
      expect(ghost).toHaveTextContent("Calle Mayor 12, 46004 València");
      expect(ghost.querySelector(".sds-suggestion__skeleton-ghost-text")).not.toBeNull();
      expect(ghost.closest(".sds-suggestion__skeleton")).toHaveAttribute("aria-hidden", "true");
      expect(document.querySelector('[data-part="value"]')).toBeNull();
    });

    it("keeps the status row as tall as the next message with an invisible copy, which is not announced", () => {
      setup({ state: "loading", suggestion: undefined, labels: { suggested: "Check this before you use it." } });
      const reserve = document.querySelector(".sds-suggestion__reserve") as HTMLElement;
      expect(reserve).toHaveTextContent("Check this before you use it.");
      expect(reserve).toHaveAttribute("aria-hidden", "true");
      expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
    });

    it("renders no placeholder and no invisible copy once the answer is in", () => {
      setup({ state: "suggested" });
      expect(document.querySelector(".sds-suggestion__skeleton")).toBeNull();
      expect(document.querySelector(".sds-suggestion__reserve")).toBeNull();
    });
  });

  it("error offers Try again when onRetry is given", async () => {
    const { onRetry, user } = setup({ state: "error" });
    expect(screen.getByRole("status")).toHaveTextContent("Could not load a suggestion.");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("dismissed says the person's value is kept", () => {
    setup({ state: "dismissed" });
    expect(screen.getByRole("status")).toHaveTextContent("Suggestion dismissed. Your value is kept.");
  });

  it("keeps one polite live region across state changes", () => {
    const { rerender, onAccept, onDismiss, onUndo } = setup({ state: "loading", suggestion: undefined });
    const region = screen.getByRole("status");
    expect(region).toHaveAttribute("aria-live", "polite");
    rerender(<Suggestion variant="card" state="accepted" suggestion={candidate} onAccept={onAccept} onDismiss={onDismiss} onUndo={onUndo} />);
    expect(screen.getByRole("status")).toBe(region);
    expect(region).toHaveTextContent("Suggestion applied.");
  });

  it("uses the labels prop for every piece of copy", () => {
    render(
      <Suggestion
        variant="inline"
        state="suggested"
        suggestion={candidate}
        onAccept={vi.fn()}
        onDismiss={vi.fn()}
        onUndo={vi.fn()}
        labels={{ automatic: "Sugerencia automática", accept: "Usar sugerencia", dismiss: "Mantener el mío" }}
      />,
    );
    expect(screen.getByText("Sugerencia automática")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Usar sugerencia" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mantener el mío" })).toBeInTheDocument();
  });

  it("renders the suggested value with renderValue", () => {
    setup({ renderValue: (value) => <strong>Purchase order {value}</strong> });
    expect(screen.getByText("Purchase order PO-4471")).toBeInTheDocument();
  });

  it("exposes variant, state and density as data attributes", () => {
    setup({ variant: "inline", state: "dismissed", density: "compact" });
    const root = document.querySelector(".sds-suggestion")!;
    expect(root).toHaveAttribute("data-variant", "inline");
    expect(root).toHaveAttribute("data-state", "dismissed");
    expect(root).toHaveAttribute("data-density", "compact");
  });
});

describe("Suggestion — focus follows the action", () => {
  function Connected() {
    const [state, setState] = useState<SuggestionState>("suggested");
    return (
      <Suggestion
        variant="card"
        state={state}
        suggestion={candidate}
        onAccept={() => setState("accepted")}
        onDismiss={() => setState("dismissed")}
        onUndo={() => setState("suggested")}
      />
    );
  }

  it("moves focus to Undo after Accept, and back to Accept after Undo", async () => {
    const user = userEvent.setup();
    render(<Connected />);
    await user.click(screen.getByRole("button", { name: "Accept" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Undo" })).toHaveFocus());
    await user.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByRole("button", { name: "Accept" })).toHaveFocus());
  });

  it("keeps focus inside the component after Dismiss", async () => {
    const user = userEvent.setup();
    render(<Connected />);
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    await waitFor(() => expect(document.querySelector(".sds-suggestion")!.contains(document.activeElement)).toBe(true));
  });
});

/* ---------- Accessibility ---------- */

describe("Suggestion — axe", () => {
  it.each(VARIANTS.flatMap((variant) => DENSITIES.map((density) => [variant, density] as const)))(
    "has no violations in all 7 states (%s, %s)",
    async (variant, density) => {
      const { container } = render(
        <>
          {ALL_STATES.map((state) => (
            <Suggestion
              key={state}
              variant={variant}
              density={density}
              state={state}
              suggestion={state === "none" || state === "loading" ? undefined : candidate}
              onAccept={vi.fn()}
              onEdit={vi.fn()}
              onDismiss={vi.fn()}
              onUndo={vi.fn()}
              onRetry={vi.fn()}
            />
          ))}
        </>,
      );
      expect(await axe(container)).toHaveNoViolations();
    },
  );
});

describe("Suggestion — CSS", () => {
  const css = readCss(__dirname, "Suggestion.css");

  it("calms the skeleton and transitions under prefers-reduced-motion", () => {
    const blocks = reducedMotionBlocks(css).join("\n");
    expect(blocks).toMatch(/\.sds-suggestion__skeleton-bar[^{]*\{[^}]*animation:\s*none/);
    expect(blocks).toMatch(/\.sds-suggestion__skeleton-button[^{]*\{[^}]*animation:\s*none/);
    expect(blocks).toMatch(/\.sds-suggestion__skeleton-ghost[^{]*\{[^}]*animation:\s*none/);
  });

  it("marks changed values with a text decoration, not only colour", () => {
    expect(css).toMatch(/\[data-diff="changed"\][^{]*__evidence-original[^{]*\{[^}]*text-decoration[^}]*line-through/);
    expect(css).toMatch(/\[data-diff="changed"\][^{]*__evidence-suggested[^{]*\{[^}]*text-decoration[^}]*underline/);
  });

  it("shows a visible focus ring when focus lands on the container", () => {
    expect(css).toMatch(/\.sds-suggestion:focus-visible\s*\{[^}]*outline/);
  });
});
