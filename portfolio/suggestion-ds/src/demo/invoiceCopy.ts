import { t } from "../i18n";
import type { Locale } from "../i18n";
import { dataTableLabels, suggestionLabels, toastLabels } from "../i18n/labels";

/**
 * Every string a person reads on screen D4, resolved for one locale. The words live in
 * `src/i18n/*.json`; this only gives them the shape the screen uses. "Automatic suggestion" is fixed
 * by the pattern: it comes from the Suggestion labels, translated but always saying it is automatic.
 */
export function invoiceCopy(locale: Locale = "en") {
  return {
    title: (number: string) => t("invoice.title", locale, { number }),
    exampleData: t("demo.exampleData", locale),
    exampleNote: t("invoice.exampleNote", locale),
    simulationNote: t("demo.simulationNote", locale),
    notFoundTitle: t("invoice.notFound.title", locale),
    notFoundDescription: t("invoice.notFound.description", locale),
    statusUnmatched: t("invoice.status.unmatched", locale),
    statusMatched: (poId: string) => t("invoice.status.matched", locale, { poId }),
    facts: {
      heading: t("invoice.facts.heading", locale),
      supplier: t("invoice.facts.supplier", locale),
      date: t("invoice.facts.date", locale),
      amount: t("invoice.facts.amount", locale),
      reference: t("invoice.facts.reference", locale),
      description: t("invoice.facts.description", locale),
      noReference: t("invoice.facts.noReference", locale),
    },
    table: {
      caption: t("invoice.table.caption", locale),
      pick: (poId: string) => t("invoice.table.pick", locale, { poId }),
      purchaseOrder: t("invoice.table.purchaseOrder", locale),
      supplier: t("invoice.table.supplier", locale),
      amount: t("invoice.table.amount", locale),
      delivery: t("invoice.table.delivery", locale),
      amountSame: t("invoice.table.amountSame", locale),
      amountLower: (difference: string) => t("invoice.table.amountLower", locale, { difference }),
      amountHigher: (difference: string) => t("invoice.table.amountHigher", locale, { difference }),
      matched: t("invoice.table.matched", locale),
      suggestedMark: t("pattern.automatic", locale),
    },
    actions: {
      matchSelected: t("invoice.actions.matchSelected", locale),
      clearSelection: t("invoice.actions.clearSelection", locale),
      removeMatch: t("invoice.actions.removeMatch", locale),
      hint: t("invoice.actions.hint", locale),
    },
    /** Labels of the evidence rows the simulated model returns, and the words inside them. */
    evidence: {
      supplier: t("invoice.evidence.supplier", locale),
      amount: t("invoice.evidence.amount", locale),
      reference: t("invoice.evidence.reference", locale),
      deliveryDate: t("invoice.evidence.deliveryDate", locale),
      daysFromDeliveryToInvoice: t("invoice.evidence.daysFromDeliveryToInvoice", locale),
      none: t("invoice.evidence.none", locale),
    },
    manualMatchNote: t("invoice.manualMatchNote", locale),
    toastMatched: (number: string, poId: string) => t("invoice.toastMatched", locale, { number, poId }),
    suggestionHeading: t("invoice.suggestionHeading", locale),
    noSuggestion: {
      "amount-limit": (limit: string) => t("invoice.noSuggestion.amountLimit", locale, { limit }),
      "low-confidence": t("invoice.noSuggestion.lowConfidence", locale),
      other: t("invoice.noSuggestion.other", locale),
    },
    discard: {
      title: t("invoice.discard.title", locale),
      body: t("invoice.discard.body", locale),
      keep: t("invoice.discard.keep", locale),
      confirm: t("invoice.discard.confirm", locale),
    },
    close: t("common.close", locale),
    /** Props for the library components, which take every string as `labels`. */
    suggestion: suggestionLabels(locale),
    toast: toastLabels(locale),
    dataTable: dataTableLabels(locale),
  };
}

export type InvoiceCopy = ReturnType<typeof invoiceCopy>;

/** The English copy, for tests and anything that does not care about the locale. */
export const invoiceMatchCopy: InvoiceCopy = invoiceCopy("en");
