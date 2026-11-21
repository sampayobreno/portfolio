import en from "./en.json";
import es from "./es.json";
import fr from "./fr.json";
import pt from "./pt.json";
import { pseudoLocalize } from "./pseudo";

export { formatDate, formatMoney, htmlLang, intlTag } from "./format";
export { pseudoLocalize } from "./pseudo";

/**
 * Copy lives here, outside the components. The components take their strings as `labels` props and
 * know no language; the demos and stories resolve copy through `t()` and pass it down.
 *
 * Locales:
 * - `en` is the source. Every key exists here; a key missing from `en.json` throws.
 * - `es` is Spain Spanish (tú), `fr` is France French (vous), `pt` is European Portuguese
 *   (Portugal: "fatura", "morada", "nota de encomenda", not Brazilian usage).
 * - `pseudo` is `en` run through `pseudoLocalize`: accented, ~35% longer, wrapped in `[ ]`.
 *
 * Placeholders are `{name}`, filled from `params`. A placeholder with no value is left as written.
 * Fictional data (company names, purchase order ids, street names) is never translated: only UI copy.
 */
export type Locale = "en" | "es" | "fr" | "pt" | "pseudo";
export const LOCALES: readonly Locale[] = ["en", "es", "fr", "pt", "pseudo"];

export type Params = Record<string, string | number>;
export type Catalog = Record<string, string>;
type TranslatedLocale = Exclude<Locale, "pseudo">;

const fill = (text: string, params?: Params): string =>
  params ? text.replace(/\{(\w+)\}/g, (placeholder, name: string) => (name in params ? String(params[name]) : placeholder)) : text;

/**
 * Builds a `t` over some catalogs. A non-English locale that lacks a key falls back to English (the
 * key-parity test in `i18n.test.ts` is what catches that). A key English lacks throws: showing the raw
 * key in a story would hide the mistake.
 */
export function createTranslator(catalogs: { en: Catalog } & Partial<Record<Exclude<TranslatedLocale, "en">, Catalog>>) {
  return function translate(key: string, locale: Locale, params?: Params): string {
    const source = catalogs.en[key];
    if (source === undefined) throw new Error(`i18n: unknown key "${key}" (it is not in en.json)`);
    if (locale === "pseudo") return fill(pseudoLocalize(source), params);
    return fill((locale === "en" ? undefined : catalogs[locale]?.[key]) ?? source, params);
  };
}

export const t: (key: string, locale: Locale, params?: Params) => string = createTranslator({ en, es, fr, pt });
