import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";

import type { Locale } from "../i18n";
import { invoiceCopy } from "./invoiceCopy";
import { InvoiceMatch } from "./InvoiceMatch";
import type { InvoiceMatchProps } from "./InvoiceMatch";
import { invoices } from "./invoiceMatching";

/** Case 1, screen D4. Designed for 1440 and checked at 1024 (see the viewport toolbar). */
const viewports = {
  desktop1440: { name: "Desktop 1440", styles: { width: "1440px", height: "900px" }, type: "desktop" },
  desktop1024: { name: "Desktop 1024", styles: { width: "1024px", height: "768px" }, type: "desktop" },
} as const;

const meta = {
  title: "Demo/C1",
  component: InvoiceMatch,
  args: { invoiceId: "inv-0412", simulate: { latencyMs: 600 } },
  argTypes: {
    invoiceId: { control: "select", options: invoices.map((invoice) => invoice.id) },
    // Not a control: the Locale toolbar (en, es, fr, pt, pseudo) sets it. The Pseudo-localization story sets it by hand.
    locale: { table: { disable: true } },
    simulate: {
      control: "object",
      description: 'Simulated lookup. `latencyMs` is a fixed delay; `force` is "error" or "none". There is no server.',
    },
  },
  parameters: { layout: "fullscreen", viewport: { options: viewports } },
  globals: { viewport: { value: "desktop1440", isRotated: false } },
  // A new invoice or simulation starts the screen over, so the controls always show a clean run.
  render: (args: InvoiceMatchProps, { globals }) => {
    const locale = args.locale ?? (globals.locale as Locale);
    return <InvoiceMatch key={`${args.invoiceId}-${locale}-${JSON.stringify(args.simulate)}`} {...args} locale={locale} />;
  },
} satisfies Meta<InvoiceMatchProps>;
export default meta;

type Story = StoryObj<typeof meta>;

/** The system suggests the most likely purchase order, and shows what matches and what differs. */
export const Suggested: Story = {
  play: async ({ canvasElement, args, globals }) => {
    // Names come from the copy the demo renders, so the stories also play under the Locale toolbar.
    const copy = invoiceCopy(args.locale ?? (globals.locale as Locale));
    await within(canvasElement).findByRole("button", { name: copy.suggestion.accept });
  },
};

/** Accept shows a toast with Undo and an in-place Undo. Both work. */
export const AcceptAndUndo: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const copy = invoiceCopy(args.locale ?? (globals.locale as Locale));
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: copy.suggestion.accept }));
    await expect(canvas.getByText(copy.statusMatched("PO-4471"))).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: copy.suggestion.undo }));
    await expect(canvas.getByText(copy.statusUnmatched)).toBeInTheDocument();
  },
};

/** 64% confidence: shown with a warning and an extra confirmation. Edit does not need it. */
export const LowConfidence: Story = { args: { invoiceId: "inv-0418" } };

/** Edit puts the suggested PO in the table to review; Dismiss then asks before discarding that work. */
export const EditThenDismiss: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const copy = invoiceCopy(args.locale ?? (globals.locale as Locale));
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: copy.suggestion.edit }));
    await userEvent.click(canvas.getByRole("button", { name: copy.suggestion.dismiss }));
    await waitFor(() => expect(within(document.body).getByRole("alertdialog")).toBeInTheDocument());
  },
};

/** Above the amount limit the system never suggests, even with a strong candidate. A normal state. */
export const NoSuggestionAmountLimit: Story = { args: { invoiceId: "inv-0431" } };

/** The best candidate is under the confidence floor, so nothing is suggested. A normal state. */
export const NoSuggestionLowConfidence: Story = { args: { invoiceId: "inv-0423" } };

export const LookupFailed: Story = { args: { simulate: { latencyMs: 300, force: "error" } } };

export const ForcedNone: Story = { args: { simulate: { latencyMs: 300, force: "none" } } };

/** The lookup never answers, so the loading state stays for inspection. */
export const Loading: Story = { args: { simulate: { latencyMs: 600_000 } } };

/** The same screen at 1024: one column, the suggestion panel below the record. The table scrolls inside its own region if it has to. */
export const At1024: Story = { globals: { viewport: { value: "desktop1024", isRotated: false } } };
