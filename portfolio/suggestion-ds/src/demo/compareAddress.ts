/** A shipping address as the checkout form holds it. Every field is free text except `country` (an ISO code). */
export interface Address {
  street: string;
  postcode: string;
  city: string;
  country: string;
}

/** Form order. The result of `compareAddress` follows it. */
export const ADDRESS_FIELDS = ["street", "postcode", "city", "country"] as const satisfies readonly (keyof Address)[];

export interface AddressDifference {
  field: keyof Address;
  original: string;
  suggested: string;
}

/**
 * Cleans one field for comparison and display: missing becomes "", text is put in Unicode NFC
 * (so "e" + a combining accent equals the precomposed "é"), trimmed, and runs of whitespace collapse.
 */
export function cleanField(value: string | undefined | null): string {
  return (value ?? "").normalize("NFC").trim().replace(/\s+/g, " ");
}

/**
 * The fields that differ between what the person typed and what the system suggests.
 *
 * Decisions, deliberately:
 * - Comparison is exact after `cleanField`. Whitespace padding and NFC/NFD forms of the same letter are
 *   NOT differences: the person would see nothing change.
 * - Accent-only ("Malaga" → "Málaga") and case-only ("valència" → "València") changes ARE differences.
 *   They are visible in the address that gets printed on a parcel, so they are shown as a change to
 *   review instead of being folded silently into a match.
 * - A missing or `undefined` field is the empty string, so a missing postcode never throws, and
 *   "no postcode" → "46005" is reported with `original: ""`.
 *
 * `original` and `suggested` in the result are the cleaned values.
 */
export function compareAddress(original: Partial<Address>, suggested: Partial<Address>): AddressDifference[] {
  return ADDRESS_FIELDS.flatMap((field) => {
    const before = cleanField(original[field]);
    const after = cleanField(suggested[field]);
    return before === after ? [] : [{ field, original: before, suggested: after }];
  });
}
