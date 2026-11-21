import type { Result, SuggestionEvidence } from "../patterns/Suggestion/types";
import data from "./data/addresses.json";
import type { Locale } from "../i18n";
import { addressCopy } from "./addressCopy";
import { ADDRESS_FIELDS, cleanField, compareAddress } from "./compareAddress";
import type { Address } from "./compareAddress";

export const countryName = (code: string, locale: Locale = "en") => addressCopy(locale).countries.find((option) => option.value === code)?.label ?? code;

interface AddressExample {
  id: string;
  note: string;
  initial: Address;
  suggested: Address | null;
  confidence: number;
}

const examples: AddressExample[] = data.addresses;

/** Example addresses for stories and tests: the same ones the simulated lookup knows. */
export const exampleAddresses = Object.fromEntries(examples.map((example) => [example.id, example])) as Record<string, AddressExample>;

/** Text for the evidence list: country as a name, and a missing value in words. */
export function displayField(field: keyof Address, value: string, empty: string, locale: Locale = "en"): string {
  if (value === "") return empty;
  return field === "country" ? countryName(value, locale) : value;
}

export function evidenceForAddress(original: Address, suggested: Address, labels: Record<keyof Address, string>, empty: string, locale: Locale = "en"): SuggestionEvidence[] {
  return ADDRESS_FIELDS.map((field) => ({
    label: labels[field],
    original: displayField(field, cleanField(original[field]), empty, locale),
    suggested: displayField(field, cleanField(suggested[field]), empty, locale),
  }));
}

/**
 * The simulated "model": looks the typed address up among the known examples (ignoring padding), and
 * suggests the correction recorded for it. Returns `null` when the address is unknown, when no clear
 * alternative is recorded, or when the typed text already equals the suggestion. Deterministic.
 */
export function suggestAddress(typed: Address, locale: Locale = "en"): Result<Address> {
  const known = examples.find((example) => compareAddress(example.initial, typed).length === 0);
  if (!known || !known.suggested) return null;
  if (compareAddress(typed, known.suggested).length === 0) return null;
  const copy = addressCopy(locale);
  return { value: known.suggested, confidence: known.confidence, evidence: evidenceForAddress(typed, known.suggested, copy.fields, copy.notEntered, locale) };
}
