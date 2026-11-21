import { defaultSuggestionLabels } from "../patterns/Suggestion/Suggestion";
import { EXAMPLE_NOTICE } from "./invoiceMatching";
import { SIMULATION_NOTICE } from "./simulate";

/**
 * Every string a person reads on this screen, in one place so it can move to i18n later (English only
 * for now). "Automatic suggestion" is fixed by the pattern and comes from the Suggestion component.
 */
export const invoiceMatchCopy = {
  title: (number: string) => `Invoice ${number}`,
  exampleData: "Example data",
  exampleNote: `${EXAMPLE_NOTICE} The lookup is simulated.`,
  simulationNote: SIMULATION_NOTICE,
  notFoundTitle: "Invoice not found",
  notFoundDescription: "This example has no invoice with that id.",
  statusUnmatched: "Unmatched",
  statusMatched: (poId: string) => `Matched to ${poId}`,
  facts: {
    heading: "Invoice",
    supplier: "Supplier",
    date: "Invoice date",
    amount: "Amount",
    reference: "Reference",
    description: "Description",
    noReference: "None on the invoice",
  },
  table: {
    caption: "Candidate purchase orders",
    pick: (poId: string) => `Select ${poId}`,
    purchaseOrder: "Purchase order",
    supplier: "Supplier",
    amount: "Amount",
    delivery: "Delivery date",
    amountSame: "Same amount",
    amountLower: (difference: string) => `${difference} lower`,
    amountHigher: (difference: string) => `${difference} higher`,
    matched: "Matched",
    suggestedMark: defaultSuggestionLabels.automatic,
  },
  actions: {
    matchSelected: "Match selected PO",
    clearSelection: "Clear selection",
    removeMatch: "Remove match",
    hint: "Choose the purchase order that belongs to this invoice, then match it.",
  },
  /** Labels of the evidence rows the simulated model returns, and the words inside them. */
  evidence: {
    supplier: "Supplier",
    amount: "Amount",
    reference: "Reference",
    deliveryDate: "Delivery date",
    daysFromDeliveryToInvoice: "Days from delivery to invoice",
    none: "None",
  },
  manualMatchNote: "Matched by hand. Any automatic suggestion stays hidden while this match stands.",
  toastMatched: (number: string, poId: string) => `Invoice ${number} matched to ${poId}.`,
  suggestionHeading: "Purchase order match",
  noSuggestion: {
    "amount-limit": (limit: string) => `The system does not suggest a match above ${limit}. Choose the purchase order in the table.`,
    "low-confidence": "The system is not confident enough to suggest a match. Choose the purchase order in the table.",
    other: "The system could not find a purchase order it can recommend. Choose it in the table.",
  },
  discard: {
    title: "Discard your selection?",
    body: "You chose a purchase order to edit this suggestion. Dismissing the suggestion discards that selection.",
    keep: "Keep editing",
    confirm: "Discard selection and dismiss",
  },
};
