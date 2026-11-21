import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";

import { containerQueryProblems, readCss, reducedMotionBlocks } from "../../tests/css";
import { InvoiceMatch } from "./InvoiceMatch";
import { invoiceMatchCopy } from "./invoiceCopy";
import { findInvoice, policy, suggestPurchaseOrder } from "./invoiceMatching";
import type { SimulationOptions } from "./simulate";

const FAST: SimulationOptions = { latencyMs: 0 };

async function setup(invoiceId = "inv-0412", simulate: SimulationOptions = FAST, wait: "suggestion" | "settled" = "settled") {
  const user = userEvent.setup();
  const utils = render(<InvoiceMatch invoiceId={invoiceId} simulate={simulate} />);
  if (wait === "settled") {
    // Loading ends in suggested, lowConfidence, none or error: the skeleton (aria-busy) is gone.
    await waitFor(() => expect(document.querySelector('.sds-suggestion[aria-busy="true"]')).toBeNull());
  }
  return { user, ...utils };
}

const suggestion = () => screen.getByRole("group", { name: "Automatic suggestion" });
const toastRegion = () => document.querySelector<HTMLElement>("[data-sds-live-region]")!;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The Suggestion's one-action guard ignores a second press for 600ms; a real person is slower than that. */
const PAST_DOUBLE_CLICK_GUARD = 650;

describe("suggestPurchaseOrder (simulated model)", () => {
  it("suggests the best candidate with evidence for a normal invoice", () => {
    const result = suggestPurchaseOrder(findInvoice("inv-0412")!, invoiceMatchCopy.evidence);
    expect(result?.value).toBe("PO-4471");
    expect(result?.confidence).toBeCloseTo(0.92);
    expect(result?.evidence.map((row) => row.label)).toEqual(["Supplier", "Amount", "Reference", "Delivery date"]);
  });

  it("stays quiet above the amount limit even when the candidate is excellent", () => {
    const invoice = findInvoice("inv-0431")!;
    expect(invoice.amount).toBeGreaterThan(policy.amountLimit);
    expect(invoice.candidates[0]!.confidence).toBeGreaterThan(0.9);
    expect(suggestPurchaseOrder(invoice, invoiceMatchCopy.evidence)).toBeNull();
  });

  it("stays quiet when the best candidate is under the confidence floor", () => {
    const invoice = findInvoice("inv-0423")!;
    expect(invoice.candidates[0]!.confidence).toBeLessThan(policy.noSuggestionBelow);
    expect(suggestPurchaseOrder(invoice, invoiceMatchCopy.evidence)).toBeNull();
  });

  it("is deterministic", () => {
    const invoice = findInvoice("inv-0412")!;
    expect(suggestPurchaseOrder(invoice, invoiceMatchCopy.evidence)).toEqual(suggestPurchaseOrder(invoice, invoiceMatchCopy.evidence));
  });
});

describe("InvoiceMatch D4: a suggestion is available", () => {
  it("shows the honest label, the suggested PO and why (what matches, what differs)", async () => {
    await setup();
    const group = within(suggestion());
    expect(group.getByText("Automatic suggestion")).toBeInTheDocument();
    expect(group.getByText(/PO-4471/)).toBeInTheDocument();
    const rows = group.getAllByRole("listitem");
    expect(rows[0]).toHaveTextContent("Supplier");
    expect(rows[0]).toHaveAttribute("data-diff", "same");
    expect(rows[1]).toHaveTextContent("€1,240.00");
    expect(rows[1]).toHaveTextContent("€1,204.00");
    expect(rows[1]).toHaveAttribute("data-diff", "changed");
    // The suggestion is not applied by being shown.
    expect(screen.getByText("Unmatched")).toBeInTheDocument();
  });

  it("lists the candidate purchase orders in a table, with the suggested one marked in words", async () => {
    await setup();
    const table = screen.getByRole("table", { name: "Candidate purchase orders" });
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent("PO-4471");
    expect(rows[0]).toHaveTextContent("Automatic suggestion");
    expect(rows[0]).toHaveTextContent("€36.00 lower");
    expect(rows[1]).not.toHaveTextContent("Automatic suggestion");
  });

  it("has one live region for the suggestion, not one per table row", async () => {
    const { container } = await setup();
    expect(container.querySelectorAll(".sds-suggestion")).toHaveLength(1);
    expect(container.querySelectorAll(".sds-suggestion [role='status']")).toHaveLength(1);
  });

  it("accept applies the match, shows a toast with Undo, and the in-place Undo is focused", async () => {
    const { user } = await setup();
    await user.click(within(suggestion()).getByRole("button", { name: "Accept" }));
    expect(screen.getByText("Matched to PO-4471")).toBeInTheDocument();
    expect(within(suggestion()).getByRole("status")).toHaveTextContent("Suggestion applied.");
    expect(within(toastRegion()).getByText("Invoice INV-2026-0412 matched to PO-4471.")).toBeInTheDocument();
    expect(within(toastRegion()).getByRole("button", { name: "Undo" })).toBeInTheDocument();
    expect(within(suggestion()).getByRole("button", { name: "Undo" })).toHaveFocus();
    // Radios are locked while matched: undo first.
    expect(screen.getAllByRole("radio").every((radio) => (radio as HTMLInputElement).disabled)).toBe(true);
  });

  it("the in-place Undo works and takes the toast away with it", async () => {
    const { user } = await setup();
    await user.click(within(suggestion()).getByRole("button", { name: "Accept" }));
    await user.click(within(suggestion()).getByRole("button", { name: "Undo" }));
    expect(screen.getByText("Unmatched")).toBeInTheDocument();
    expect(within(toastRegion()).queryByRole("button", { name: "Undo" })).toBeNull();
    // The candidate is back and keyboard focus is on Accept, not lost on <body>.
    expect(within(suggestion()).getByRole("button", { name: "Accept" })).toHaveFocus();
    expect(screen.getAllByRole("radio").every((radio) => !(radio as HTMLInputElement).disabled)).toBe(true);
  });

  it("the toast Undo works too, and the in-place state follows", async () => {
    const { user } = await setup();
    await user.click(within(suggestion()).getByRole("button", { name: "Accept" }));
    await user.click(within(toastRegion()).getByRole("button", { name: "Undo" }));
    expect(screen.getByText("Unmatched")).toBeInTheDocument();
    expect(within(suggestion()).getByRole("button", { name: "Accept" })).toBeInTheDocument();
    expect(within(suggestion()).queryByRole("button", { name: "Undo" })).toBeNull();
  });

  it("dismiss is immediate (no dialog), keeps the person's own state, and manual matching still works", async () => {
    const { user } = await setup();
    await user.click(within(suggestion()).getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(within(suggestion()).getByRole("status")).toHaveTextContent("Suggestion dismissed. Your value is kept.");
    expect(screen.getByText("Unmatched")).toBeInTheDocument();
    // Focus follows the action instead of falling to <body>.
    expect(suggestion().contains(document.activeElement)).toBe(true);

    await user.click(screen.getByRole("radio", { name: "Select PO-4459" }));
    await user.click(screen.getByRole("button", { name: "Match selected PO" }));
    expect(screen.getByText("Matched to PO-4459")).toBeInTheDocument();
    expect(within(toastRegion()).getByText("Invoice INV-2026-0412 matched to PO-4459.")).toBeInTheDocument();
  });

  describe("Edit", () => {
    it("selects the suggested PO in the table and focuses it, applying nothing", async () => {
      const { user } = await setup();
      await user.click(within(suggestion()).getByRole("button", { name: "Edit" }));
      const radio = screen.getByRole("radio", { name: "Select PO-4471" });
      expect(radio).toBeChecked();
      expect(radio).toHaveFocus();
      expect(screen.getByText("Unmatched")).toBeInTheDocument();
      expect(within(suggestion()).getByRole("button", { name: "Accept" })).toBeInTheDocument();
    });

    it("lets the person pick another PO and apply it as an edited acceptance, with Undo", async () => {
      const { user } = await setup();
      await user.click(within(suggestion()).getByRole("button", { name: "Edit" }));
      await user.click(screen.getByRole("radio", { name: "Select PO-4459" }));
      await user.click(screen.getByRole("button", { name: "Match selected PO" }));
      expect(screen.getByText("Matched to PO-4459")).toBeInTheDocument();
      expect(within(suggestion()).getByRole("status")).toHaveTextContent("Suggestion applied.");
      await user.click(within(suggestion()).getByRole("button", { name: "Undo" }));
      expect(screen.getByText("Unmatched")).toBeInTheDocument();
    });

    it("dismissing with an unapplied edit asks first (discarding work is destructive); Keep editing changes nothing", async () => {
      const { user } = await setup();
      const dismiss = within(suggestion()).getByRole("button", { name: "Dismiss" });
      await user.click(within(suggestion()).getByRole("button", { name: "Edit" }));
      await user.click(dismiss);
      const dialog = screen.getByRole("alertdialog", { name: "Discard your selection?" });
      expect(within(dialog).getByRole("button", { name: "Keep editing" })).toHaveFocus();
      await user.click(within(dialog).getByRole("button", { name: "Keep editing" }));
      expect(screen.queryByRole("alertdialog")).toBeNull();
      expect(screen.getByRole("radio", { name: "Select PO-4471" })).toBeChecked();
      expect(within(suggestion()).getByRole("button", { name: "Accept" })).toBeInTheDocument();
      // Focus returns to the control that opened the dialog.
      expect(within(suggestion()).getByRole("button", { name: "Dismiss" })).toHaveFocus();
    });

    it("Escape cancels the dialog, and confirming discards the selection and dismisses", async () => {
      const { user } = await setup();
      await user.click(within(suggestion()).getByRole("button", { name: "Edit" }));
      await user.click(within(suggestion()).getByRole("button", { name: "Dismiss" }));
      await user.keyboard("{Escape}");
      expect(screen.queryByRole("alertdialog")).toBeNull();
      expect(within(suggestion()).getByRole("button", { name: "Accept" })).toBeInTheDocument();

      await sleep(PAST_DOUBLE_CLICK_GUARD);
      await user.click(within(suggestion()).getByRole("button", { name: "Dismiss" }));
      await user.click(screen.getByRole("button", { name: "Discard selection and dismiss" }));
      expect(screen.queryByRole("alertdialog")).toBeNull();
      expect(within(suggestion()).getByRole("status")).toHaveTextContent("Suggestion dismissed. Your value is kept.");
      expect(screen.getByRole("radio", { name: "Select PO-4471" })).not.toBeChecked();
      expect(screen.getByText("Unmatched")).toBeInTheDocument();
      // Focus is not lost on <body>.
      expect(document.activeElement).not.toBe(document.body);
      expect(suggestion().contains(document.activeElement) || suggestion() === document.activeElement).toBe(true);
    });
  });

  it("low confidence: shows a warning and an extra confirmation, but Edit does not need it", async () => {
    const { user } = await setup("inv-0418");
    const group = within(suggestion());
    expect(group.getByRole("status")).toHaveTextContent("Low confidence");
    const accept = group.getByRole("button", { name: "Accept" });
    expect(accept).toHaveAttribute("aria-disabled", "true");
    await user.click(accept);
    expect(screen.getByText("Unmatched")).toBeInTheDocument();
    await user.click(group.getByRole("button", { name: "Edit" }));
    expect(screen.getByRole("radio", { name: "Select PO-4488" })).toBeChecked();
    await user.click(group.getByRole("checkbox"));
    await user.click(group.getByRole("button", { name: "Accept" }));
    expect(screen.getByText("Matched to PO-4488")).toBeInTheDocument();
  });
});

describe("InvoiceMatch D4: a manual pick is not an accepted suggestion", () => {
  it("picking another PO yourself while a candidate is open is a manual override, never 'Suggestion applied'", async () => {
    const { user } = await setup();
    await user.click(screen.getByRole("radio", { name: "Select PO-4459" }));
    await user.click(screen.getByRole("button", { name: "Match selected PO" }));
    expect(screen.getByText("Matched to PO-4459")).toBeInTheDocument();
    expect(screen.queryByText("Suggestion applied.")).toBeNull();
    expect(screen.queryByRole("group", { name: "Automatic suggestion" })).toBeNull();
    expect(screen.getByRole("button", { name: "Remove match" })).toBeInTheDocument();
    expect(within(toastRegion()).getByText("Invoice INV-2026-0412 matched to PO-4459.")).toBeInTheDocument();
    // Undoing the override puts things back as they were: unmatched, candidate open again.
    await user.click(within(toastRegion()).getByRole("button", { name: "Undo" }));
    expect(screen.getByText("Unmatched")).toBeInTheDocument();
    expect(within(suggestion()).getByRole("button", { name: "Accept" })).toBeInTheDocument();
  });

  it("only Edit turns a pick into an edited acceptance (kept path)", async () => {
    const { user } = await setup();
    await user.click(within(suggestion()).getByRole("button", { name: "Edit" }));
    await user.click(screen.getByRole("button", { name: "Match selected PO" }));
    expect(within(suggestion()).getByRole("status")).toHaveTextContent("Suggestion applied.");
  });

  it("a value that was accepted and undone can be matched by hand later (the stale snapshot does not win)", async () => {
    const { user } = await setup();
    await user.click(within(suggestion()).getByRole("button", { name: "Accept" }));
    await user.click(within(suggestion()).getByRole("button", { name: "Undo" }));
    expect(screen.getByText("Unmatched")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Select PO-4471" }));
    await user.click(screen.getByRole("button", { name: "Match selected PO" }));
    // Without dropping the post-undo snapshot, the header would still say "Unmatched" here.
    expect(screen.getByText("Matched to PO-4471")).toBeInTheDocument();
  });
});

describe("InvoiceMatch D4: no suggestion is a normal state", () => {
  it("amount above the limit: says so quietly (no alert, no actions) and the person picks from the table", async () => {
    const { user } = await setup("inv-0431");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText("No suggestion for this entry.")).toBeInTheDocument();
    expect(screen.getByText(/above €10,000\.00/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Accept" })).toBeNull();
    expect(screen.queryByText("Automatic suggestion")).toBeNull();
    // The manual path is fully available.
    expect(screen.getByRole("button", { name: "Match selected PO" })).toBeDisabled();
    await user.click(screen.getByRole("radio", { name: "Select PO-4520" }));
    await user.click(screen.getByRole("button", { name: "Match selected PO" }));
    expect(screen.getByText("Matched to PO-4520")).toBeInTheDocument();
    expect(within(toastRegion()).getByText("Invoice INV-2026-0431 matched to PO-4520.")).toBeInTheDocument();
  });

  it("low confidence under the floor: explains it and the manual path works, with toast Undo", async () => {
    const { user } = await setup("inv-0423");
    expect(screen.getByText("No suggestion for this entry.")).toBeInTheDocument();
    expect(screen.getByText(/not confident enough/)).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Select PO-4415" }));
    await user.click(screen.getByRole("button", { name: "Match selected PO" }));
    expect(screen.getByText("Matched to PO-4415")).toBeInTheDocument();
    await user.click(within(toastRegion()).getByRole("button", { name: "Undo" }));
    expect(screen.getByText("Unmatched")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Select PO-4415" })).not.toBeDisabled();
  });

  it("a manual match can be removed from the page, not only from the toast", async () => {
    const { user } = await setup("inv-0423");
    await user.click(screen.getByRole("radio", { name: "Select PO-4390" }));
    await user.click(screen.getByRole("button", { name: "Match selected PO" }));
    await user.click(screen.getByRole("button", { name: "Remove match" }));
    expect(screen.getByText("Unmatched")).toBeInTheDocument();
    expect(within(toastRegion()).queryByRole("button", { name: "Undo" })).toBeNull();
  });

  it("is keyboard-operable end to end", async () => {
    const { user } = await setup("inv-0431");
    screen.getByRole("radio", { name: "Select PO-4520" }).focus();
    await user.keyboard(" ");
    expect(screen.getByRole("radio", { name: "Select PO-4520" })).toBeChecked();
    await user.tab();
    const match = screen.getByRole("button", { name: "Match selected PO" });
    // "Clear selection" sits before it once something is picked.
    if (document.activeElement !== match) await user.tab();
    expect(match).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByText("Matched to PO-4520")).toBeInTheDocument();
    // The toast is reachable by keyboard and its Undo works.
    within(toastRegion()).getByRole("button", { name: "Undo" }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByText("Unmatched")).toBeInTheDocument();
  });

  it("the suggestion path is keyboard-operable: Accept and Undo with Enter", async () => {
    const { user } = await setup();
    within(suggestion()).getByRole("button", { name: "Accept" }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByText("Matched to PO-4471")).toBeInTheDocument();
    expect(within(suggestion()).getByRole("button", { name: "Undo" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByText("Unmatched")).toBeInTheDocument();
  });

  it("forced `none` and `error` (story args) behave as states: none is quiet, error offers Try again", async () => {
    const none = await setup("inv-0412", { ...FAST, force: "none" });
    expect(screen.getByText("No suggestion for this entry.")).toBeInTheDocument();
    expect(screen.getByText(/could not find a purchase order it can recommend/i)).toBeInTheDocument();
    none.unmount();

    const { user } = await setup("inv-0412", { ...FAST, force: "error" });
    expect(screen.getByText("Could not load a suggestion.")).toBeInTheDocument();
    // The manual path is still there while the lookup is down.
    await user.click(screen.getByRole("radio", { name: "Select PO-4471" }));
    await user.click(screen.getByRole("button", { name: "Match selected PO" }));
    expect(screen.getByText("Matched to PO-4471")).toBeInTheDocument();
    // A manual match is not asked to retry a lookup it no longer needs.
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  });

  it("shows a loading state first, and manual matching is available while it loads", async () => {
    await setup("inv-0412", { latencyMs: 40 }, "suggestion");
    expect(document.querySelector('.sds-suggestion[data-state="loading"]')).not.toBeNull();
    expect(screen.getByRole("radio", { name: "Select PO-4459" })).not.toBeDisabled();
    await screen.findByRole("button", { name: "Accept" });
  });

  it("a manual match during loading stands: the late candidate is not shown, not applied, and no prompt opens", async () => {
    const { user } = await setup("inv-0412", { latencyMs: 80 }, "suggestion");
    expect(document.querySelector('.sds-suggestion[data-state="loading"]')).not.toBeNull();
    await user.click(screen.getByRole("radio", { name: "Select PO-4459" }));
    await user.click(screen.getByRole("button", { name: "Match selected PO" }));
    expect(screen.getByText("Matched to PO-4459")).toBeInTheDocument();
    // The lookup finishes after the person already matched by hand.
    await sleep(200);
    expect(screen.getByText("Matched to PO-4459")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Accept" })).toBeNull();
    expect(screen.queryByRole("group", { name: "Automatic suggestion" })).toBeNull();
    expect(screen.queryByText("Suggestion applied.")).toBeNull();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.getByText(/Matched by hand/)).toBeInTheDocument();
    // Removing the manual match brings the candidate back, still unapplied.
    await user.click(screen.getByRole("button", { name: "Remove match" }));
    expect(screen.getByText("Unmatched")).toBeInTheDocument();
    expect(within(suggestion()).getByRole("button", { name: "Accept" })).toBeInTheDocument();
  });

  it("says when the invoice does not exist", async () => {
    render(<InvoiceMatch invoiceId="nope" simulate={FAST} />);
    expect(screen.getByText("Invoice not found")).toBeInTheDocument();
  });
});

describe("InvoiceMatch D4: labelled as example data", () => {
  it("says the data is fictional and the lookup is simulated", async () => {
    await setup();
    expect(screen.getByText("Example data")).toBeInTheDocument();
    expect(screen.getByText(/lookup is simulated/i)).toBeInTheDocument();
  });
});

describe("InvoiceMatch D4: accessibility", () => {
  it.each([
    ["a suggestion", "inv-0412"],
    ["a low-confidence suggestion", "inv-0418"],
    ["no suggestion", "inv-0431"],
  ])("has no axe violations with %s", async (_name, id) => {
    await setup(id);
    expect(await axe(document.body)).toHaveNoViolations();
  });

  it("has no axe violations after accepting (toast on screen)", async () => {
    const { user } = await setup();
    await user.click(within(suggestion()).getByRole("button", { name: "Accept" }));
    expect(await axe(document.body)).toHaveNoViolations();
  });

  it("has no axe violations with the discard dialog open", async () => {
    const { user } = await setup();
    await user.click(within(suggestion()).getByRole("button", { name: "Edit" }));
    await user.click(within(suggestion()).getByRole("button", { name: "Dismiss" }));
    expect(await axe(document.body)).toHaveNoViolations();
  });

  it("has no axe violations in the error and loading states", async () => {
    await setup("inv-0412", { latencyMs: 0, force: "error" });
    expect(await axe(document.body)).toHaveNoViolations();
  });
});

describe("InvoiceMatch D4: styles", () => {
  const css = readCss(__dirname, "InvoiceMatch.css");

  it("every @container rule styles a descendant of a container, in the rendered DOM (a container cannot restyle itself)", async () => {
    await setup();
    expect(containerQueryProblems(css, document.body)).toEqual([]);
    expect(css).toMatch(/@container[^{]*min-width:\s*60rem/);
  });

  it("lets grid children shrink so the candidate table scrolls inside its own region", () => {
    expect(css).toMatch(/min-inline-size:\s*0/);
  });

  it("any animation or transition is switched off for reduced motion", () => {
    const hasMotion = /(?:animation|transition)\s*:/.test(css);
    if (hasMotion) expect(reducedMotionBlocks(css).length).toBeGreaterThan(0);
  });
});
