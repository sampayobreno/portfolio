import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";

import { Suggestion } from "./Suggestion";
import type { SuggestionProps } from "./Suggestion";
import type { Result, SuggestionCandidate, SuggestionState } from "./types";
import { useSuggestion } from "./useSuggestion";

const STATES: SuggestionState[] = ["loading", "suggested", "lowConfidence", "accepted", "dismissed", "error", "none"];

const purchaseOrder: SuggestionCandidate<string> = {
  value: "PO-4471",
  confidence: 0.92,
  evidence: [
    { label: "Supplier", original: "Nordvik Paper AB", suggested: "Nordvik Paper AB" },
    { label: "Amount", original: "€1,240.00", suggested: "€1,204.00" },
    { label: "Delivery date", suggested: "12 Nov 2026" },
  ],
};

const address: SuggestionCandidate<string> = {
  value: "Carrer de Colón 12, 46004 València",
  confidence: 0.88,
  evidence: [
    { label: "Street", original: "Carrer de Colón 12", suggested: "Carrer de Colón 12" },
    { label: "Postcode", original: "46005", suggested: "46004" },
  ],
};

const checkoutLabels = { accept: "Use suggestion", dismiss: "Keep mine" };

const meta = {
  title: "Patterns/Suggestion",
  component: Suggestion<string>,
  args: {
    variant: "card",
    state: "suggested",
    suggestion: purchaseOrder,
    onAccept: fn(),
    onEdit: fn(),
    onDismiss: fn(),
    onUndo: fn(),
    onRetry: fn(),
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["inline", "card"] },
    state: { control: "select", options: STATES },
    density: { control: "inline-radio", options: [undefined, "compact", "comfortable"] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: 480 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<SuggestionProps<string>>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Card variant in the finance tool: the most likely purchase order for an unmatched invoice. */
export const InvoiceCard: Story = { args: { density: "compact" } };

/** Inline variant in the mobile checkout: a correction to a typed address. */
export const AddressInline: Story = {
  args: { variant: "inline", suggestion: address, labels: checkoutLabels, density: "comfortable", onEdit: undefined },
};

export const LowConfidence: Story = { args: { state: "lowConfidence", suggestion: { ...purchaseOrder, confidence: 0.54 } } };

/** Every state × variant × density, rendered from real props (no faked hover or focus). */
export const AllStates: Story = {
  decorators: [(Story) => <div style={{ maxInlineSize: "none" }}>{Story()}</div>],
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--space-6)" }}>
      {(["compact", "comfortable"] as const).map((density) => (
        <section key={density} data-density={density}>
          <h2 style={{ fontFamily: "var(--font-family-sans)", fontSize: "var(--font-size-lg)" }}>Density: {density}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "var(--space-4)", alignItems: "start" }}>
            {STATES.flatMap((state) =>
              (["card", "inline"] as const).map((variant) => (
                <figure key={`${state}-${variant}`} style={{ margin: 0, display: "grid", gap: "var(--space-2)" }}>
                  <figcaption style={{ fontFamily: "var(--font-family-mono)", fontSize: "var(--font-size-xs)", color: "var(--color-text-secondary)" }}>
                    {state} · {variant}
                  </figcaption>
                  <Suggestion
                    {...args}
                    variant={variant}
                    density={density}
                    state={state}
                    suggestion={variant === "inline" ? address : purchaseOrder}
                    labels={variant === "inline" ? checkoutLabels : undefined}
                  />
                </figure>
              )),
            )}
          </div>
        </section>
      ))}
    </div>
  ),
};

/** Wired to useSuggestion with a fake fetcher: try Accept → Undo, Dismiss, and Try again. */
export const WithHook: Story = {
  render: function WithHookStory() {
    const fetcher = (signal: AbortSignal) =>
      new Promise<Result<string>>((resolve, reject) => {
        const timer = setTimeout(() => (Math.random() < 0.2 ? reject(new Error("Network")) : resolve(purchaseOrder)), 900);
        signal.addEventListener("abort", () => {
          clearTimeout(timer);
          reject(new DOMException("Aborted", "AbortError"));
        });
      });
    const s = useSuggestion({ fetcher, original: "No purchase order", minConfidence: 0.7 });
    return (
      <div style={{ display: "grid", gap: "var(--space-3)", fontFamily: "var(--font-family-sans)" }}>
        <p style={{ margin: 0 }}>
          Matched purchase order: <strong>{s.value}</strong>
        </p>
        <Suggestion
          variant="card"
          state={s.state}
          suggestion={s.suggestion}
          onAccept={(value) => s.accept(value)}
          onDismiss={s.dismiss}
          onUndo={s.undo}
          onRetry={s.retry}
        />
      </div>
    );
  },
};

const RULES: Array<[string, string]> = [
  ["Never applied alone", "The suggestion changes nothing until the person presses Accept. onAccept fires only from that button."],
  ["Always show why", "The evidence list (what matches, what differs) is rendered whenever a candidate is on screen, not just the result."],
  ["Dismissing is as easy as accepting", "Accept and Dismiss share variant, size and focus treatment, and sit side by side."],
  ["Accepting can be undone", "An in-place Undo replaces the actions after Accept and receives focus, so it works without a toast."],
  ["No suggestion is a normal state", "`none` is a quiet status line, never role=\"alert\" and never styled as an error."],
  ["Honest label", "\"Automatic suggestion\" is shown in every state except `none`. It is never hidden or renamed to look human."],
];

/** The six rules of the pattern and where each one is enforced. */
export const Rules: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <article style={{ fontFamily: "var(--font-family-sans)", color: "var(--color-text-primary)", maxInlineSize: 640 }}>
      <h2 style={{ fontFamily: "var(--font-family-display)", fontSize: "var(--font-size-2xl)", marginBlock: "0 var(--space-2)" }}>
        Automatic suggestion with human confirmation
      </h2>
      <p style={{ color: "var(--color-text-secondary)", marginBlock: "0 var(--space-4)" }}>
        Do not suggest when confidence is low and the stakes are high, or when there is no clear alternative. Show `none` instead.
      </p>
      <ol style={{ display: "grid", gap: "var(--space-3)", paddingInlineStart: "var(--space-5)", margin: 0 }}>
        {RULES.map(([title, body]) => (
          <li key={title}>
            <strong>{title}.</strong> {body}
          </li>
        ))}
      </ol>
    </article>
  ),
};

const HOST_CONTRACT: Array<[string, string]> = [
  ["Pass the live field value as `original`", "Give useSuggestion the value the person sees and edits, not a value captured once."],
  ["Render `s.value`, or your own state when it provably equals it", "Show the hook's value in the field. Accept snapshots what was on screen; undo restores that snapshot even if you wrote the accepted value back into `original`. `undo()` also returns it. A controlled host may render its own state instead, if accept and undo write back into it in the same handler, so it equals `s.value` between renders."],
  ["Settle an acceptance by remounting", "While `accepted`, `s.value` is frozen and `retry` is ignored. If the person types over an accepted value, render your own state and remount the Suggestion (and its hook) with a new `key`: Undo goes away, their text stays, and a fresh lookup runs."],
  ["The hook fetches on mount only", "When the inputs change (the person edits the field), call `retry`. It is ignored while `accepted`, so an applied value is never dropped silently."],
  ["Keep `original` stable for object values", "The hook compares `original` with Object.is. For an object T pass state or a memoised object, never a fresh literal on every render, or the post-undo snapshot cannot hold until you write it back."],
  ["Edit bypasses the low-confidence confirmation", "By design: Edit opens the host's editor with the suggested value, and the person checks it by editing it. Nothing is applied until they save."],
  ["One live region per instance", "Each Suggestion announces its own state changes. Avoid rendering many instances in table rows; show one for the selected record."],
];

/** What a host (the InvoiceMatch and AddressStep demos) must do for the rules to hold. */
export const HostContract: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <article style={{ fontFamily: "var(--font-family-sans)", color: "var(--color-text-primary)", maxInlineSize: 640 }}>
      <h2 style={{ fontFamily: "var(--font-family-display)", fontSize: "var(--font-size-2xl)", marginBlock: "0 var(--space-4)" }}>
        Host contract
      </h2>
      <ol style={{ display: "grid", gap: "var(--space-3)", paddingInlineStart: "var(--space-5)", margin: 0 }}>
        {HOST_CONTRACT.map(([title, body]) => (
          <li key={title}>
            <strong>{title}.</strong> {body}
          </li>
        ))}
      </ol>
    </article>
  ),
};
