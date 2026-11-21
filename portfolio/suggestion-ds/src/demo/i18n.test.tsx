import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { join } from "node:path";
import { axe } from "vitest-axe";

import { cssUnder, truncationProblems } from "../../tests/css";
import { formatMoney, htmlLang, LOCALES, t } from "../i18n";
import type { Locale } from "../i18n";
import { AddressStep } from "./AddressStep";
import type { Address } from "./compareAddress";
import { InvoiceMatch } from "./InvoiceMatch";
import type { SimulationOptions } from "./simulate";

const FAST: SimulationOptions = { latencyMs: 0 };
const REAL: Locale[] = ["es", "fr", "pt"];
const css = cssUnder(join(__dirname, "../components"), join(__dirname, "../patterns"), __dirname);

const valencia: Address = { street: "Carrer de Colón 12", postcode: "46005", city: "València", country: "ES" };

const invoiceSettled = () => waitFor(() => expect(document.querySelector('.sds-suggestion[aria-busy="true"]')).toBeNull());
const addressSettled = () =>
  waitFor(() => {
    expect(document.querySelector(".sds-suggestion")).not.toBeNull();
    expect(document.querySelector('.sds-suggestion[aria-busy="true"]')).toBeNull();
  });

async function renderInvoice(locale: Locale, invoiceId = "inv-0412") {
  const user = userEvent.setup();
  const utils = render(<InvoiceMatch invoiceId={invoiceId} simulate={FAST} locale={locale} />);
  await invoiceSettled();
  return { user, ...utils };
}

async function renderAddress(locale: Locale) {
  const user = userEvent.setup();
  const utils = render(<AddressStep initial={valencia} simulate={FAST} debounceMs={0} locale={locale} />);
  await addressSettled();
  return { user, ...utils };
}

const text = () => document.body.textContent ?? "";
/** Intl and the catalogs use no-break spaces ("10 000,00 €", "suivante : paiement"); Testing Library collapses them in the DOM text. */
const norm = (value: string) => value.replace(/\s+/g, " ");
const hasWord = (value: string) => new RegExp(`\\b${value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`);

describe("language of the portalled parts (WCAG 3.1.2)", () => {
  // The dialog and the toast are portalled to <body>, outside the demo root: they carry their own lang.
  afterEach(() => {
    document.documentElement.lang = "";
  });

  it.each(LOCALES)("%s: with an English page, the dialog and the live region carry the demo's language", async (locale) => {
    document.documentElement.lang = "en";
    const { user } = await renderInvoice(locale);
    const live = document.querySelector<HTMLElement>("[data-sds-live-region]")!;
    expect(live).toHaveAttribute("lang", htmlLang(locale));
    await user.click(screen.getByRole("button", { name: t("pattern.edit", locale) }));
    await user.click(screen.getByRole("button", { name: t("pattern.dismiss", locale) }));
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveAttribute("lang", htmlLang(locale));
  });
});

describe("the honesty notices show in every locale", () => {
  it.each(LOCALES)("%s: C1 shows the Example data badge, the example note and the simulation note", async (locale) => {
    await renderInvoice(locale);
    const example = document.querySelector(".demo-invoice__example")!;
    expect(example).toHaveTextContent(norm(t("demo.exampleData", locale)));
    expect(example).toHaveTextContent(norm(t("invoice.exampleNote", locale)));
    expect(document.querySelector(".demo-invoice__simulation")).toHaveTextContent(norm(t("demo.simulationNote", locale)));
  });

  it.each(LOCALES)("%s: C2 shows the Example data badge, the example note and the simulation note", async (locale) => {
    await renderAddress(locale);
    const example = document.querySelector(".demo-address__example")!;
    expect(example).toHaveTextContent(norm(t("demo.exampleData", locale)));
    expect(example).toHaveTextContent(norm(t("address.exampleNote", locale)));
    expect(document.querySelector(".demo-address__simulation")).toHaveTextContent(norm(t("demo.simulationNote", locale)));
  });
});

describe("InvoiceMatch (C1) in every locale", () => {
  it("defaults to English", async () => {
    render(<InvoiceMatch invoiceId="inv-0412" simulate={FAST} />);
    await invoiceSettled();
    expect(document.querySelector(".demo-invoice")).toHaveAttribute("lang", "en");
    expect(screen.getByRole("button", { name: "Accept" })).toBeInTheDocument();
  });

  it.each(LOCALES)("%s: sets lang on the root and shows the screen's copy in that language", async (locale) => {
    await renderInvoice(locale);
    expect(document.querySelector(".demo-invoice")).toHaveAttribute("lang", htmlLang(locale));
    const group = screen.getByRole("group", { name: t("pattern.automatic", locale) });
    expect(within(group).getByRole("button", { name: t("pattern.accept", locale) })).toBeInTheDocument();
    expect(within(group).getByRole("button", { name: t("pattern.edit", locale) })).toBeInTheDocument();
    expect(within(group).getByRole("button", { name: t("pattern.dismiss", locale) })).toBeInTheDocument();
    expect(screen.getByRole("table", { name: t("invoice.table.caption", locale) })).toBeInTheDocument();
    expect(screen.getByText(t("invoice.status.unmatched", locale))).toBeInTheDocument();
    expect(screen.getByRole("button", { name: t("invoice.actions.matchSelected", locale) })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: t("invoice.table.pick", locale, { poId: "PO-4471" }) })).toBeInTheDocument();
    expect(text()).toContain(t("demo.simulationNote", locale));
  });

  it.each(REAL)("%s: no English UI copy is left on screen", async (locale) => {
    await renderInvoice(locale);
    for (const key of [
      "pattern.automatic",
      "pattern.suggested",
      "pattern.evidence",
      "pattern.accept",
      "invoice.status.unmatched",
      "invoice.table.caption",
      "invoice.table.purchaseOrder",
      "invoice.facts.date",
      "invoice.actions.matchSelected",
      "invoice.actions.hint",
      "demo.exampleData",
      "demo.simulationNote",
    ]) {
      expect(text(), key).not.toMatch(hasWord(t(key, "en")));
    }
  });

  it.each(REAL)("%s: euro amounts follow the locale", async (locale) => {
    await renderInvoice(locale);
    const rows = within(screen.getByRole("group", { name: t("pattern.automatic", locale) })).getAllByRole("listitem");
    expect(rows[1]).toHaveTextContent(norm(formatMoney(1240, "EUR", locale)));
    expect(rows[1]).toHaveTextContent(norm(formatMoney(1204, "EUR", locale)));
    expect(rows[1]).not.toHaveTextContent("€1,240.00");
  });

  it.each(REAL)("%s: accepting announces the match in that language", async (locale) => {
    const { user } = await renderInvoice(locale);
    const group = screen.getByRole("group", { name: t("pattern.automatic", locale) });
    await user.click(within(group).getByRole("button", { name: t("pattern.accept", locale) }));
    expect(screen.getByText(t("invoice.status.matched", locale, { poId: "PO-4471" }))).toBeInTheDocument();
    expect(within(group).getByRole("status")).toHaveTextContent(t("pattern.accepted", locale));
    expect(screen.getByText(t("invoice.toastMatched", locale, { number: "INV-2026-0412", poId: "PO-4471" }))).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: t("common.toastUndo", locale) }).length).toBeGreaterThan(0);
  });

  it.each(REAL)("%s: the discard dialog and the quiet 'none' reason are translated", async (locale) => {
    const { user } = await renderInvoice(locale);
    await user.click(screen.getByRole("button", { name: t("pattern.edit", locale) }));
    await user.click(screen.getByRole("button", { name: t("pattern.dismiss", locale) }));
    const dialog = await screen.findByRole("alertdialog", { name: t("invoice.discard.title", locale) });
    expect(within(dialog).getByText(t("invoice.discard.body", locale))).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: t("common.close", locale) })).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: t("invoice.discard.confirm", locale) })).toBeInTheDocument();
  });

  it.each(REAL)("%s: the above-the-limit reason shows the limit as money in that locale", async (locale) => {
    render(<InvoiceMatch invoiceId="inv-0431" simulate={FAST} locale={locale} />);
    await invoiceSettled();
    expect(screen.getByText(norm(t("invoice.noSuggestion.amountLimit", locale, { limit: formatMoney(10_000, "EUR", locale) })))).toBeInTheDocument();
  });

  it("an unknown invoice is translated too, and keeps lang", () => {
    render(<InvoiceMatch invoiceId="nope" locale="fr" />);
    expect(screen.getByText(t("invoice.notFound.title", "fr"))).toBeInTheDocument();
    expect(document.querySelector(".demo-invoice")).toHaveAttribute("lang", "fr");
  });

  it.each(LOCALES)("%s: has no axe violations", async (locale) => {
    const { container } = await renderInvoice(locale);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("AddressStep (C2) in every locale", () => {
  it("defaults to English", async () => {
    render(<AddressStep initial={valencia} simulate={FAST} debounceMs={0} />);
    await addressSettled();
    expect(document.querySelector(".demo-address")).toHaveAttribute("lang", "en");
    expect(screen.getByRole("button", { name: "Use suggestion" })).toBeInTheDocument();
  });

  it.each(LOCALES)("%s: sets lang on the root and shows the screen's copy in that language", async (locale) => {
    await renderAddress(locale);
    expect(document.querySelector(".demo-address")).toHaveAttribute("lang", htmlLang(locale));
    expect(screen.getByText(t("address.step", locale, { current: 2, total: 4 }))).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: t("address.title", locale) })).toBeInTheDocument();
    for (const field of ["street", "postcode", "city"]) {
      expect(screen.getByRole("textbox", { name: t(`address.field.${field}`, locale) })).toBeInTheDocument();
    }
    const country = screen.getByRole("combobox", { name: t("address.field.country", locale) });
    expect(within(country).getByRole("option", { name: t("address.country.ES", locale) })).toBeInTheDocument();
    const group = screen.getByRole("group", { name: t("pattern.automatic", locale) });
    expect(within(group).getByRole("button", { name: t("address.suggestion.accept", locale) })).toBeInTheDocument();
    expect(within(group).getByRole("button", { name: t("address.suggestion.dismiss", locale) })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: t("address.continue", locale) })).toBeInTheDocument();
  });

  it.each(REAL)("%s: no English UI copy is left on screen", async (locale) => {
    await renderAddress(locale);
    for (const key of ["address.step", "address.title", "address.field.postcode", "address.continue", "address.suggestion.accept", "pattern.automatic", "pattern.evidence", "demo.simulationNote"]) {
      const english = t(key, "en", { current: 2, total: 4 });
      expect(text(), key).not.toMatch(hasWord(english));
    }
  });

  it.each(REAL)("%s: use suggestion, undo and the saved message work in that language", async (locale) => {
    const { user } = await renderAddress(locale);
    const group = screen.getByRole("group", { name: t("pattern.automatic", locale) });
    await user.click(within(group).getByRole("button", { name: t("address.suggestion.accept", locale) }));
    expect(screen.getByRole("textbox", { name: t("address.field.postcode", locale) })).toHaveValue("46004");
    await user.click(within(group).getByRole("button", { name: t("pattern.undo", locale) }));
    expect(screen.getByRole("textbox", { name: t("address.field.postcode", locale) })).toHaveValue("46005");
    await user.click(screen.getByRole("button", { name: t("address.continue", locale) }));
    expect(screen.getByText(norm(t("address.saved", locale)))).toBeInTheDocument();
  });

  it("fictional data is not translated: street and city stay as written", async () => {
    await renderAddress("fr");
    expect(screen.getByRole("textbox", { name: "Rue" })).toHaveValue("Carrer de Colón 12");
    expect(screen.getByRole("textbox", { name: "Ville" })).toHaveValue("València");
  });

  it.each(LOCALES)("%s: has no axe violations", async (locale) => {
    const { container } = await renderAddress(locale);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("pseudo-localization keeps the layout testable", () => {
  it("C1: wraps every string in brackets, so a clipped end shows", async () => {
    await renderInvoice("pseudo");
    expect(screen.getByRole("group", { name: t("pattern.automatic", "pseudo") })).toBeInTheDocument();
    expect(t("pattern.automatic", "pseudo")).toMatch(/^\[.+\]$/);
    expect(screen.getByRole("button", { name: t("pattern.accept", "pseudo") })).toHaveTextContent(/^\[.+\]$/);
  });

  it("C1: no interactive label can be cut by ellipsis or kept from wrapping", async () => {
    const { user, container } = await renderInvoice("pseudo");
    // Open everything that adds controls: the toast (Accept) and the discard dialog (Edit, then Dismiss) live in body.
    expect(container.querySelectorAll("button").length).toBeGreaterThan(3);
    expect(truncationProblems(css, document.body)).toEqual([]);
    await user.click(screen.getByRole("button", { name: t("pattern.accept", "pseudo") }));
    expect(truncationProblems(css, document.body)).toEqual([]);
  });

  it("C1: the dialog's controls keep wrapping text too", async () => {
    const { user } = await renderInvoice("pseudo");
    await user.click(screen.getByRole("button", { name: t("pattern.edit", "pseudo") }));
    await user.click(screen.getByRole("button", { name: t("pattern.dismiss", "pseudo") }));
    await screen.findByRole("alertdialog");
    expect(truncationProblems(css, document.body)).toEqual([]);
  });

  it("C1: every button keeps an accessible name, in the page, the toast and the dialog", async () => {
    const { user } = await renderInvoice("pseudo");
    await user.click(screen.getByRole("button", { name: t("pattern.accept", "pseudo") }));
    await user.click(within(document.querySelector<HTMLElement>("[data-sds-live-region]")!).getByRole("button", { name: t("common.toastUndo", "pseudo") }));
    await user.click(screen.getByRole("button", { name: t("pattern.edit", "pseudo") }));
    await user.click(screen.getByRole("button", { name: t("pattern.dismiss", "pseudo") }));
    await screen.findByRole("alertdialog");
    const buttons = screen.getAllByRole("button", { hidden: true });
    expect(buttons.length).toBeGreaterThan(4);
    for (const button of buttons) expect(button).toHaveAccessibleName();
  });

  it("C2: no interactive label can be cut by ellipsis or kept from wrapping", async () => {
    const { user, container } = await renderAddress("pseudo");
    expect(container.querySelectorAll("button").length).toBeGreaterThan(1);
    expect(truncationProblems(css, document.body)).toEqual([]);
    await user.click(screen.getByRole("button", { name: t("address.suggestion.accept", "pseudo") }));
    expect(truncationProblems(css, document.body)).toEqual([]);
  });

  it("C2: every button keeps an accessible name in each state", async () => {
    const { user } = await renderAddress("pseudo");
    for (const button of screen.getAllByRole("button")) expect(button).toHaveAccessibleName();
    await user.click(screen.getByRole("button", { name: t("address.suggestion.accept", "pseudo") }));
    for (const button of screen.getAllByRole("button")) expect(button).toHaveAccessibleName();
    await act(async () => {});
  });
});
