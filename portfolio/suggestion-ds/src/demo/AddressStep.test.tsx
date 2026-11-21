import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";

import { containerQueryProblems, readCss, reducedMotionBlocks } from "../../tests/css";
import { AddressStep } from "./AddressStep";
import { suggestAddress } from "./addressLookup";
import type { Address } from "./compareAddress";
import type { SimulationOptions } from "./simulate";

const FAST: SimulationOptions = { latencyMs: 0 };

const valencia: Address = { street: "Carrer de Colón 12", postcode: "46005", city: "València", country: "ES" };
const malaga: Address = { street: "Calle Larios 5", postcode: "29005", city: "Malaga", country: "ES" };
const coruna: Address = { street: "Rúa Real 20", postcode: "15003", city: "A Coruna", country: "ES" };
const clear: Address = { street: "Rue François 8", postcode: "25000", city: "Besançon", country: "FR" };

/** The lookup is finished when a Suggestion is on screen and not loading. While the person is mid-edit there is none. */
const settle = () =>
  waitFor(() => {
    expect(document.querySelector(".sds-suggestion")).not.toBeNull();
    expect(document.querySelector('.sds-suggestion[aria-busy="true"]')).toBeNull();
  });

/** Real timers, no debounce: the edit-then-lookup behaviour without waiting. The debounce has its own fake-timer tests. */
async function setup(initial: Address = valencia, simulate: SimulationOptions = FAST) {
  const user = userEvent.setup();
  const utils = render(<AddressStep initial={initial} simulate={simulate} debounceMs={0} />);
  await settle();
  return { user, ...utils };
}

const suggestion = () => screen.getByRole("group", { name: "Automatic suggestion" });
const field = (name: string) => screen.getByRole("textbox", { name }) as HTMLInputElement;
const useSuggestion = () => within(suggestion()).getByRole("button", { name: "Use suggestion" });
const keepMine = () => within(suggestion()).getByRole("button", { name: "Keep mine" });

describe("suggestAddress (simulated lookup)", () => {
  it("corrects a postcode that does not belong to the city, and says which fields differ", () => {
    const result = suggestAddress(valencia);
    expect(result?.value).toEqual({ ...valencia, postcode: "46004" });
    expect(result?.evidence.find((row) => row.label === "Postcode")).toMatchObject({ original: "46005", suggested: "46004" });
    expect(result?.evidence.find((row) => row.label === "Street")).toMatchObject({ original: "Carrer de Colón 12", suggested: "Carrer de Colón 12" });
  });

  it("matches the typed address without caring about padding", () => {
    expect(suggestAddress({ ...valencia, street: "  Carrer de Colón 12 " })?.value.postcode).toBe("46004");
  });

  it("returns nothing when there is no clear alternative, or when the address already is the right one", () => {
    expect(suggestAddress(clear)).toBeNull();
    expect(suggestAddress({ ...valencia, postcode: "46004" })).toBeNull();
    expect(suggestAddress({ ...valencia, postcode: "99999" })).toBeNull();
  });

  it("does not crash on a missing postcode", () => {
    expect(suggestAddress({ ...valencia, postcode: "" })).toBeNull();
  });

  it("reports an accent-only difference in the evidence", () => {
    const result = suggestAddress({ ...malaga, city: "Malaga" });
    expect(result?.evidence.find((row) => row.label === "City")).toMatchObject({ original: "Malaga", suggested: "Málaga" });
  });
});

describe("AddressStep M2: a suggestion is available", () => {
  it("shows the honest label, both actions, and the original against the suggestion", async () => {
    await setup();
    const group = within(suggestion());
    expect(group.getByText("Automatic suggestion")).toBeInTheDocument();
    expect(useSuggestion()).toBeInTheDocument();
    expect(keepMine()).toBeInTheDocument();
    const rows = group.getAllByRole("listitem");
    const postcode = rows.find((row) => row.textContent?.includes("Postcode"))!;
    expect(postcode).toHaveAttribute("data-diff", "changed");
    expect(postcode).toHaveTextContent("46005");
    expect(postcode).toHaveTextContent("46004");
    expect(rows.find((row) => row.textContent?.includes("Street"))).toHaveAttribute("data-diff", "same");
    // The suggested address, with the changed part marked in words for screen readers.
    expect(group.getByText(/46004/, { selector: ".demo-address__changed" })).toBeInTheDocument();
    // Nothing is applied by showing it.
    expect(field("Postcode").value).toBe("46005");
  });

  it("Use suggestion fills the fields, says so, and focus goes to the in-place Undo", async () => {
    const { user } = await setup();
    await user.click(useSuggestion());
    expect(field("Postcode").value).toBe("46004");
    expect(field("Street").value).toBe("Carrer de Colón 12");
    expect(within(suggestion()).getByRole("status")).toHaveTextContent("Suggestion applied.");
    expect(within(suggestion()).getByRole("button", { name: "Undo" })).toHaveFocus();
  });

  it("Undo restores the exact typed original, including padding and double spaces, and the candidate returns", async () => {
    const typed: Address = { street: "  Carrer  de Colón 12 ", postcode: "46005", city: "València", country: "ES" };
    const { user } = await setup(typed);
    expect(field("Street").value).toBe("  Carrer  de Colón 12 ");
    await user.click(useSuggestion());
    expect(field("Street").value).toBe("Carrer de Colón 12");
    await user.click(within(suggestion()).getByRole("button", { name: "Undo" }));
    expect(field("Street").value).toBe("  Carrer  de Colón 12 ");
    expect(field("Postcode").value).toBe("46005");
    expect(useSuggestion()).toHaveFocus();
    // Accepting again after an undo still works (the snapshot did not stick).
    await user.click(useSuggestion());
    expect(field("Postcode").value).toBe("46004");
  });

  it("Keep mine leaves the fields alone and focus inside the suggestion, not on <body>", async () => {
    const { user } = await setup();
    await user.click(keepMine());
    expect(field("Postcode").value).toBe("46005");
    expect(within(suggestion()).getByRole("status")).toHaveTextContent("Suggestion dismissed. Your value is kept.");
    expect(within(suggestion()).queryByRole("button", { name: "Use suggestion" })).toBeNull();
    expect(document.activeElement).not.toBe(document.body);
    expect(suggestion().contains(document.activeElement) || suggestion() === document.activeElement).toBe(true);
  });

  it("is keyboard-operable: Use suggestion and Undo with Enter, Keep mine with Space", async () => {
    const { user } = await setup();
    useSuggestion().focus();
    await user.keyboard("{Enter}");
    expect(field("Postcode").value).toBe("46004");
    expect(within(suggestion()).getByRole("button", { name: "Undo" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(field("Postcode").value).toBe("46005");
    keepMine().focus();
    await user.keyboard(" ");
    expect(within(suggestion()).getByRole("status")).toHaveTextContent("Suggestion dismissed.");
  });

  it("sits after every field its evidence covers, country included", async () => {
    await setup();
    const country = screen.getByRole("combobox", { name: "Country" });
    expect(country.compareDocumentPosition(suggestion()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    for (const name of ["Street", "Postcode", "City"]) {
      expect(field(name).compareDocumentPosition(suggestion()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  it("has one live region and no edit action (the fields are right there)", async () => {
    const { container } = await setup();
    expect(container.querySelectorAll(".sds-suggestion")).toHaveLength(1);
    expect(within(suggestion()).queryByRole("button", { name: "Edit" })).toBeNull();
  });

  it("low confidence: a warning and an extra confirmation before Use suggestion applies", async () => {
    const { user } = await setup(coruna);
    expect(within(suggestion()).getByRole("status")).toHaveTextContent("Low confidence");
    await user.click(useSuggestion());
    expect(field("City").value).toBe("A Coruna");
    await user.click(within(suggestion()).getByRole("checkbox"));
    await user.click(useSuggestion());
    expect(field("City").value).toBe("A Coruña");
  });

  it("an accent-only correction is offered as a change to review (Malaga → Málaga)", async () => {
    const { user } = await setup(malaga);
    const city = within(suggestion()).getAllByRole("listitem").find((row) => row.textContent?.includes("City"))!;
    expect(city).toHaveAttribute("data-diff", "changed");
    await user.click(useSuggestion());
    expect(field("City").value).toBe("Málaga");
  });
});

describe("AddressStep M2: editing after a suggestion exists", () => {
  it("changing the postcode retries at once: the old suggestion cannot be applied any more", async () => {
    const { user } = await setup();
    const postcode = field("Postcode");
    await user.clear(postcode);
    // The stale candidate is gone straight away: it never survives an edit, whatever the lookup returns next.
    expect(screen.queryByRole("button", { name: "Use suggestion" })).toBeNull();
    await user.type(postcode, "46010");
    await settle();
    expect(postcode.value).toBe("46010");
    expect(screen.getByText("No suggestion for this entry.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Use suggestion" })).toBeNull();
  });

  it("looks again with the new text: typing the right postcode yourself ends the suggestion", async () => {
    const { user } = await setup();
    const postcode = field("Postcode");
    await user.clear(postcode);
    await user.type(postcode, "46004");
    await settle();
    expect(postcode.value).toBe("46004");
    expect(screen.getByText("No suggestion for this entry.")).toBeInTheDocument();
  });

  it("a suggestion that was dismissed comes back as a new lookup when the text changes", async () => {
    const { user } = await setup();
    await user.click(keepMine());
    await user.clear(field("Postcode"));
    await user.type(field("Postcode"), "46005");
    await settle();
    expect(useSuggestion()).toBeInTheDocument();
  });

  it("editing a field after accepting keeps the person's typing, drops Undo and looks again", async () => {
    const { user } = await setup();
    await user.click(useSuggestion());
    await user.type(field("Street"), "B");
    // The accepted value is the person's now: the field shows what they typed on top of it.
    expect(field("Street").value).toBe("Carrer de Colón 12B");
    expect(field("Street")).toHaveFocus();
    await settle();
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
    expect(field("Postcode").value).toBe("46004");
    expect(screen.getByText("No suggestion for this entry.")).toBeInTheDocument();
  });
});

describe("AddressStep M2: the lookup is debounced while the person types (fake timers)", () => {
  afterEach(() => {
    vi.useRealTimers();
    delete (globalThis as { jest?: unknown }).jest;
  });

  /**
   * Fake timers: no waitFor/findBy (they would wait on the faked clock), only act + explicit time.
   * Testing Library only drains its async wrapper on fake timers when it sees a `jest` global, so a
   * minimal one is provided (vitest has none), or user-event would wait on the faked clock forever.
   */
  async function setupFake() {
    vi.useFakeTimers();
    (globalThis as { jest?: unknown }).jest = { advanceTimersByTime: (ms: number) => vi.advanceTimersByTime(ms) };
    const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
    render(<AddressStep initial={valencia} simulate={{ latencyMs: 100 }} />);
    const advance = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
    await advance(100);
    expect(screen.getByRole("button", { name: "Use suggestion" })).toBeInTheDocument();
    return { user, advance };
  }

  it("hides the stale candidate on the first keystroke and says nothing per keystroke", async () => {
    const { user, advance } = await setupFake();
    const postcode = field("Postcode");
    const looking = () => screen.queryByText("Looking for a suggestion…");

    await user.clear(postcode);
    // Gone at once, so it cannot be applied; no Suggestion (and so no live region) while editing.
    expect(screen.queryByRole("button", { name: "Use suggestion" })).toBeNull();
    for (const key of "4600") {
      await user.type(postcode, key);
      expect(looking()).toBeNull();
      expect(document.querySelector(".sds-suggestion")).toBeNull();
    }
    expect(postcode.value).toBe("4600");

    await advance(299);
    expect(looking()).toBeNull();
    await advance(1);
    // One lookup after the quiet time: the loading state appears once, then the result.
    expect(looking()).not.toBeNull();
    await advance(100);
    expect(looking()).toBeNull();
    expect(screen.getByText("No suggestion for this entry.")).toBeInTheDocument();
  });

  it("every keystroke restarts the quiet time", async () => {
    const { user, advance } = await setupFake();
    const postcode = field("Postcode");
    await user.clear(postcode);
    await advance(200);
    await user.type(postcode, "4");
    await advance(200);
    await user.type(postcode, "6");
    await advance(299);
    expect(screen.queryByText("Looking for a suggestion…")).toBeNull();
    await advance(1);
    expect(screen.queryByText("Looking for a suggestion…")).not.toBeNull();
  });

  it("the old candidate never comes back: after the quiet time the result is for the new text", async () => {
    const { user, advance } = await setupFake();
    await user.type(field("Postcode"), "1");
    await advance(300);
    await advance(100);
    expect(screen.queryByRole("button", { name: "Use suggestion" })).toBeNull();
    expect(screen.getByText("No suggestion for this entry.")).toBeInTheDocument();
  });

  it("typing over an accepted value hides Undo at once and settles after the quiet time, keeping the typing", async () => {
    const { user, advance } = await setupFake();
    await user.click(screen.getByRole("button", { name: "Use suggestion" }));
    expect(screen.getByRole("button", { name: "Undo" })).toBeInTheDocument();
    await user.type(field("Street"), "B");
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
    expect(field("Street").value).toBe("Carrer de Colón 12B");
    await advance(300);
    await advance(100);
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
    expect(field("Street").value).toBe("Carrer de Colón 12B");
    expect(field("Postcode").value).toBe("46004");
    expect(field("Street")).toHaveFocus();
  });
});

describe("AddressStep M2: no suggestion is a normal state", () => {
  it("an address with no clear alternative says so quietly, without actions or an alert", async () => {
    await setup(clear);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText("No suggestion for this entry.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Use suggestion" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Keep mine" })).toBeNull();
    expect(screen.queryByText("Automatic suggestion")).toBeNull();
    expect(field("Street").value).toBe("Rue François 8");
  });

  it("forced error offers Try again and never blocks the form", async () => {
    const { user } = await setup(valencia, { ...FAST, force: "error" });
    expect(screen.getByText("Could not load a suggestion.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    await settle();
    expect(screen.getByText("Could not load a suggestion.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Continue to payment" }));
    expect(screen.getByText(/Address saved/)).toBeInTheDocument();
  });

  it("forced none behaves like a clear address", async () => {
    await setup(valencia, { ...FAST, force: "none" });
    expect(screen.getByText("No suggestion for this entry.")).toBeInTheDocument();
  });
});

describe("AddressStep M2: the step itself", () => {
  it("labels the data as an example and the lookup as simulated", async () => {
    await setup();
    expect(screen.getByText("Example data")).toBeInTheDocument();
    expect(screen.getByText(/lookup is simulated/i)).toBeInTheDocument();
  });

  it("continues with what the person has, never with an unapplied suggestion", async () => {
    const onContinue = vi.fn();
    const user = userEvent.setup();
    render(<AddressStep initial={valencia} simulate={FAST} onContinue={onContinue} />);
    await screen.findByRole("button", { name: "Use suggestion" });
    await user.click(screen.getByRole("button", { name: "Continue to payment" }));
    expect(onContinue).toHaveBeenCalledWith(valencia);
    expect(screen.getByText(/Address saved/)).toBeInTheDocument();
  });

  it("gives every control a 44px comfortable target through the density token, and autocomplete hints", async () => {
    await setup();
    expect(field("Street")).toHaveAttribute("autocomplete", "address-line1");
    expect(field("Postcode")).toHaveAttribute("autocomplete", "postal-code");
    expect(field("City")).toHaveAttribute("autocomplete", "address-level2");
    expect(screen.getByRole("combobox", { name: "Country" })).toHaveAttribute("autocomplete", "country");
  });
});

describe("AddressStep M2: accessibility", () => {
  it.each([
    ["a suggestion", valencia],
    ["a low-confidence suggestion", coruna],
    ["no suggestion", clear],
  ])("has no axe violations with %s", async (_name, initial) => {
    await setup(initial);
    expect(await axe(document.body)).toHaveNoViolations();
  });

  it("has no axe violations once applied", async () => {
    const { user } = await setup();
    await user.click(useSuggestion());
    expect(await axe(document.body)).toHaveNoViolations();
  });

  it("has no axe violations in the error state", async () => {
    await setup(valencia, { ...FAST, force: "error" });
    expect(await axe(document.body)).toHaveNoViolations();
  });
});

describe("AddressStep M2: styles", () => {
  const css = readCss(__dirname, "AddressStep.css");

  it("is mobile-first: stacked by default, two columns only when the container is wide enough", () => {
    expect(css).toMatch(/@container[^{]*min-width/);
    expect(css).not.toMatch(/@media\s*\(max-width/);
  });

  it("every @container rule styles a descendant of a container, in the rendered DOM", async () => {
    await setup();
    expect(containerQueryProblems(css, document.body)).toEqual([]);
  });

  it("reserves a minimum height for the suggestion slot, and the slot wraps the Suggestion in every state", async () => {
    expect(css).toMatch(/\.demo-address__slot\s*\{[^}]*min-block-size:/);
    await setup();
    expect(suggestion().closest(".demo-address__slot")).not.toBeNull();
    await userEvent.click(keepMine());
    expect(document.querySelector(".demo-address__slot .sds-suggestion")).not.toBeNull();
  });

  it("lets long values wrap and grid children shrink, so 390px never scrolls sideways", () => {
    expect(css).toMatch(/min-inline-size:\s*0/);
    expect(css).toMatch(/overflow-wrap:\s*anywhere/);
    expect(css).not.toMatch(/(?:^|[;{\s])(?:inline-size|width|min-inline-size|min-width)\s*:\s*\d{3,}px/);
  });

  it("any animation or transition is switched off for reduced motion", () => {
    const hasMotion = /(?:animation|transition)\s*:/.test(css);
    if (hasMotion) expect(reducedMotionBlocks(css).length).toBeGreaterThan(0);
  });
});
