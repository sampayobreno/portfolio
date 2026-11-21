import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties, ReactNode } from "react";
import { expect, within } from "storybook/test";

import { AddressStep } from "../demo/AddressStep";
import { exampleAddresses } from "../demo/addressLookup";
import { InvoiceMatch } from "../demo/InvoiceMatch";
import { LOCALES, pseudoLocalize, t } from "./index";
import type { Locale } from "./index";

/**
 * Copy lives in `src/i18n/*.json`, outside the components. These stories put the two demo screens
 * through two tests: **pseudo-localization** (the same English, accented and about 35% longer, wrapped
 * in `[ ]`, so a layout that would break in German or French breaks here first) and **real languages**
 * (Spain Spanish, France French, European Portuguese). The Locale toolbar switches every other demo
 * story the same way.
 *
 * Reading pseudo text: a missing closing bracket means something clipped the end of the text; a string
 * with no accents was not routed through the catalog.
 */
const meta = {
  title: "i18n/Localization",
  parameters: { layout: "padded" },
} satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

const page: CSSProperties = { display: "grid", gap: "var(--space-8)", inlineSize: "100%", maxInlineSize: "90rem" };
const block: CSSProperties = { display: "grid", gap: "var(--space-3)", margin: 0, minInlineSize: 0 };
const caption: CSSProperties = {
  margin: 0,
  color: "var(--color-text-secondary)",
  fontSize: "var(--font-size-sm)",
  fontWeight: "var(--font-weight-semibold)",
};
const frame: CSSProperties = {
  border: "var(--border-width-thin) solid var(--color-border-default)",
  borderRadius: "var(--radius-md)",
  background: "var(--color-surface-base)",
  minInlineSize: 0,
  overflow: "hidden",
};
const columns: CSSProperties = { display: "grid", gap: "var(--space-4)", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 22rem), 1fr))" };

const labelOf: Record<Locale, string> = {
  en: "English (source)",
  es: "Español (España)",
  fr: "Français (France)",
  pt: "Português (Portugal)",
  pseudo: "Pseudo-locale: accents, +35%, [ ]",
};

const SIMULATION = { latencyMs: 300 };
const initial = exampleAddresses["valencia-postcode"]!.initial;

function Shot({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <figure style={block}>
      <figcaption style={caption}>{labelOf[locale]}</figcaption>
      <div style={frame}>{children}</div>
    </figure>
  );
}

const invoice = (locale: Locale) => (
  <Shot key={locale} locale={locale}>
    <InvoiceMatch invoiceId="inv-0412" simulate={SIMULATION} locale={locale} />
  </Shot>
);
const address = (locale: Locale) => (
  <Shot key={locale} locale={locale}>
    <AddressStep initial={initial} simulate={SIMULATION} locale={locale} />
  </Shot>
);

/** Before (English) and after (pseudo) for both demos. Look for clipped text, wrapped buttons and rows that grow. */
export const PseudoLocalization: Story = {
  name: "Pseudo-localization",
  render: () => (
    <div style={page}>
      <section style={block} aria-label="Case 1, screen D4">
        <h2 style={caption}>Case 1, screen D4: before and after</h2>
        {invoice("en")}
        {invoice("pseudo")}
      </section>
      <section style={block} aria-label="Case 2, screen M2">
        <h2 style={caption}>Case 2, screen M2: before and after</h2>
        <div style={columns}>
          {address("en")}
          {address("pseudo")}
        </div>
      </section>
      <p style={{ margin: 0, color: "var(--color-text-secondary)" }}>
        Example: &ldquo;{t("pattern.accept", "en")}&rdquo; becomes &ldquo;{pseudoLocalize("Accept")}&rdquo;.
      </p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Both screens look up their suggestion, then show pseudo-localized buttons next to the English ones.
    await expect(await canvas.findByRole("button", { name: t("pattern.accept", "pseudo") })).toBeInTheDocument();
    await expect(await canvas.findByRole("button", { name: t("address.suggestion.accept", "pseudo") })).toBeInTheDocument();
  },
};

/** The same screens in English, Spanish (Spain), French (France) and Portuguese (Portugal), with amounts and dates formatted by `Intl`. */
export const RealLanguages: Story = {
  name: "Real languages (EN, ES, FR, PT)",
  render: () => {
    const real = LOCALES.filter((locale) => locale !== "pseudo");
    return (
      <div style={page}>
        <section style={block} aria-label="Case 2, screen M2, in four languages">
          <h2 style={caption}>Case 2, screen M2</h2>
          <div style={columns}>{real.map(address)}</div>
        </section>
        <section style={block} aria-label="Case 1, screen D4, in four languages">
          <h2 style={caption}>Case 1, screen D4</h2>
          {real.map(invoice)}
        </section>
      </div>
    );
  },
};
