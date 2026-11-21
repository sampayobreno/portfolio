import type { Result, SuggestionEvidence } from "../patterns/Suggestion/types";
import data from "./data/invoices.json";

export interface PurchaseOrder {
  id: string;
  supplier: string;
  amount: number;
  currency: string;
  reference: string;
  deliveryDate: string;
}

export interface Invoice {
  id: string;
  number: string;
  supplier: string;
  date: string;
  amount: number;
  currency: string;
  reference: string;
  description: string;
  candidates: Array<{ poId: string; confidence: number }>;
}

/**
 * When the system stays quiet. Above `amountLimit` a person always decides (the stakes are high);
 * below `noSuggestionBelow` the best candidate is too weak to be worth showing. Both are normal
 * states, not errors. Between that and `minConfidence` a candidate is shown with a warning.
 */
export const policy = {
  amountLimit: 10_000,
  noSuggestionBelow: 0.5,
  minConfidence: 0.75,
} as const;

export const EXAMPLE_NOTICE: string = data._notice;
export const purchaseOrders: PurchaseOrder[] = data.purchaseOrders;
export const invoices: Invoice[] = data.invoices;

export const findInvoice = (id: string): Invoice | undefined => invoices.find((invoice) => invoice.id === id);
export const findPurchaseOrder = (id: string): PurchaseOrder | undefined => purchaseOrders.find((order) => order.id === id);

/** The candidate purchase orders of an invoice, best first. */
export function candidateOrders(invoice: Invoice): PurchaseOrder[] {
  return invoice.candidates.flatMap(({ poId }) => findPurchaseOrder(poId) ?? []);
}

const money = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency }).format(amount);
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const formatMoney = money;
export const formatDate = (iso: string) => day.format(new Date(`${iso}T00:00:00Z`));

const DAY_MS = 86_400_000;
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

/** Why `suggestPurchaseOrder` returned nothing, for the line under the quiet `none` state. */
export type NoSuggestionReason = "amount-limit" | "low-confidence" | "other";

export function noSuggestionReason(invoice: Invoice): NoSuggestionReason {
  if (invoice.amount > policy.amountLimit) return "amount-limit";
  const best = invoice.candidates[0];
  if (!best || best.confidence < policy.noSuggestionBelow) return "low-confidence";
  return "other";
}

/** The words in the evidence rows. The demo passes `invoiceMatchCopy.evidence`, so they live with the rest of the copy. */
export interface EvidenceLabels {
  supplier: string;
  amount: string;
  reference: string;
  deliveryDate: string;
  daysFromDeliveryToInvoice: string;
  none: string;
}

/** What changed between the invoice and one purchase order, as evidence rows. */
export function evidenceFor(invoice: Invoice, order: PurchaseOrder, labels: EvidenceLabels): SuggestionEvidence[] {
  const rows: SuggestionEvidence[] = [
    { label: labels.supplier, original: invoice.supplier, suggested: order.supplier },
    { label: labels.amount, original: money(invoice.amount, invoice.currency), suggested: money(order.amount, order.currency) },
  ];
  if (invoice.reference || order.reference) {
    rows.push({ label: labels.reference, original: invoice.reference || labels.none, suggested: order.reference || labels.none });
  }
  rows.push({ label: labels.deliveryDate, suggested: formatDate(order.deliveryDate) });
  const gap = daysBetween(order.deliveryDate, invoice.date);
  if (gap > 30) rows.push({ label: labels.daysFromDeliveryToInvoice, suggested: String(gap) });
  return rows;
}

/**
 * The simulated "model": the best candidate for an invoice, or `null` when it should not suggest
 * (amount above the limit, or confidence under the floor). The matched value is a purchase order id.
 */
export function suggestPurchaseOrder(invoice: Invoice, labels: EvidenceLabels): Result<string | null> {
  if (invoice.amount > policy.amountLimit) return null;
  const best = invoice.candidates[0];
  const order = best ? findPurchaseOrder(best.poId) : undefined;
  if (!best || !order || best.confidence < policy.noSuggestionBelow) return null;
  return { value: order.id, confidence: best.confidence, evidence: evidenceFor(invoice, order, labels) };
}
