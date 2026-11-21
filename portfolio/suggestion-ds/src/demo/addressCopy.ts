import { t } from "../i18n";
import type { Locale } from "../i18n";
import { suggestionLabels } from "../i18n/labels";
import type { Address } from "./compareAddress";

/**
 * Every string a person reads on screen M2, resolved for one locale (the words live in
 * `src/i18n/*.json`). "Automatic suggestion" comes from the Suggestion labels: translated, but still
 * saying it is automatic.
 */
export function addressCopy(locale: Locale = "en") {
  return {
    step: t("address.step", locale, { current: 2, total: 4 }),
    title: t("address.title", locale),
    exampleData: t("demo.exampleData", locale),
    exampleNote: t("address.exampleNote", locale),
    simulationNote: t("demo.simulationNote", locale),
    fields: {
      street: t("address.field.street", locale),
      postcode: t("address.field.postcode", locale),
      city: t("address.field.city", locale),
      country: t("address.field.country", locale),
    } satisfies Record<keyof Address, string>,
    /** The options of the country select, by ISO code. Country names are UI copy, so they are translated. */
    countries: [
      { value: "ES", label: t("address.country.ES", locale) },
      { value: "FR", label: t("address.country.FR", locale) },
      { value: "PT", label: t("address.country.PT", locale) },
      { value: "IT", label: t("address.country.IT", locale) },
    ],
    notEntered: t("address.notEntered", locale),
    changedHint: t("address.changedHint", locale),
    /** The pattern's labels, with the checkout's own wording for the three that name the action. */
    suggestion: {
      ...suggestionLabels(locale),
      suggested: t("address.suggestion.suggested", locale),
      accept: t("address.suggestion.accept", locale),
      dismiss: t("address.suggestion.dismiss", locale),
    },
    continue: t("address.continue", locale),
    saved: t("address.saved", locale),
  };
}

export type AddressCopy = ReturnType<typeof addressCopy>;

/** The English copy, for tests and anything that does not care about the locale. */
export const addressStepCopy: AddressCopy = addressCopy("en");
