import type { Locale } from "./index";

/**
 * The BCP 47 tag `Intl` formats with. English uses Ireland: the demos show euro amounts, and `en-IE`
 * puts the symbol first ("€1,240.00") with day-month-year dates. Pseudo formats like English.
 */
const INTL_TAG: Record<Locale, string> = { en: "en-IE", es: "es-ES", fr: "fr-FR", pt: "pt-PT", pseudo: "en-IE" };

export const intlTag = (locale: Locale): string => INTL_TAG[locale];

/** The `lang` attribute for text in this locale. Pseudo is English with a private region (en-XA, the usual pseudo-locale tag). */
export const htmlLang = (locale: Locale): string => (locale === "pseudo" ? "en-XA" : locale);

export const formatMoney = (amount: number, currency: string, locale: Locale = "en"): string =>
  new Intl.NumberFormat(intlTag(locale), { style: "currency", currency }).format(amount);

/** A calendar date (`2026-11-03`) without time zone shifts. */
export const formatDate = (iso: string, locale: Locale = "en"): string =>
  new Intl.DateTimeFormat(intlTag(locale), { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
