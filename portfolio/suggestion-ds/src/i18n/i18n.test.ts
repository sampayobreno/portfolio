import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import en from "./en.json";
import es from "./es.json";
import fr from "./fr.json";
import pt from "./pt.json";
import { createTranslator, formatDate, formatMoney, htmlLang, LOCALES, t } from "./index";
import type { Locale } from "./index";
import { pseudoLocalize } from "./pseudo";

const catalogs = { en, es, fr, pt } as const;
const translated = ["es", "fr", "pt"] as const;
const placeholders = (text: string) => [...(text.match(/\{\w+\}/g) ?? [])].sort();

describe("catalog key parity", () => {
  for (const locale of translated) {
    it(`${locale}.json has every key of en.json, and no extra key`, () => {
      const reference = Object.keys(en).sort();
      const keys = Object.keys(catalogs[locale]).sort();
      expect(reference.filter((key) => !keys.includes(key)), "missing").toEqual([]);
      expect(keys.filter((key) => !reference.includes(key)), "extra").toEqual([]);
    });

    it(`${locale}.json keeps the same {placeholders} as English in every string`, () => {
      for (const [key, text] of Object.entries(en)) {
        expect(placeholders((catalogs[locale] as Record<string, string>)[key] ?? ""), key).toEqual(placeholders(text));
      }
    });

    it(`${locale}.json has no empty string`, () => {
      for (const [key, text] of Object.entries(catalogs[locale])) expect(text.trim(), key).not.toBe("");
    });
  }

  // A string identical to English is almost always a forgotten translation. These are real cognates or names.
  const sameAsEnglish: Record<string, readonly string[]> = {
    "address.country.PT": ["es", "fr", "pt"],
    "address.country.FR": ["fr"],
    "invoice.facts.description": ["fr"],
  };
  it("flags a translation that is still the English text, except real cognates", () => {
    for (const locale of translated) {
      for (const [key, text] of Object.entries(en)) {
        if (sameAsEnglish[key]?.includes(locale)) continue;
        expect((catalogs[locale] as Record<string, string>)[key], `${locale} ${key}`).not.toBe(text);
      }
    }
  });

  it("never gives one visible phrase to two different actions (French: undo vs remove match)", () => {
    for (const locale of translated) {
      const catalog = catalogs[locale] as Record<string, string>;
      // Actions that can be on screen together on D4: undo, dismiss, remove match, clear selection, edit, accept.
      const actions = ["pattern.undo", "common.toastUndo", "pattern.dismiss", "invoice.actions.removeMatch", "invoice.actions.clearSelection", "pattern.edit", "pattern.accept", "pattern.retry"];
      const sameMeaning = new Set(["pattern.undo", "common.toastUndo"]);
      for (const a of actions) {
        for (const b of actions) {
          if (a >= b || (sameMeaning.has(a) && sameMeaning.has(b))) continue;
          expect(catalog[a], `${locale}: ${a} vs ${b}`).not.toBe(catalog[b]);
        }
      }
    }
    expect(fr["invoice.actions.removeMatch"]).not.toMatch(/^Annuler/);
  });

  it("keeps the label automatic in every language (the pattern's honest label)", () => {
    expect(t("pattern.automatic", "en")).toMatch(/automatic/i);
    expect(t("pattern.automatic", "es")).toMatch(/autom[aá]tica/i);
    expect(t("pattern.automatic", "fr")).toMatch(/automatique/i);
    expect(t("pattern.automatic", "pt")).toMatch(/autom[aá]tica/i);
    expect(t("pattern.automatic", "pseudo")).toBe(pseudoLocalize("Automatic suggestion"));
  });
});

describe("t", () => {
  it("returns the string of the locale", () => {
    expect(t("pattern.accept", "en")).toBe("Accept");
    expect(t("pattern.accept", "es")).toBe("Aceptar");
    expect(t("pattern.accept", "fr")).toBe("Accepter");
    expect(t("pattern.accept", "pt")).toBe("Aceitar");
  });

  it("pseudo-localizes the English string", () => {
    expect(t("pattern.accept", "pseudo")).toBe(pseudoLocalize("Accept"));
  });

  it("fills {name} placeholders, and leaves an unknown one visible rather than printing undefined", () => {
    expect(t("invoice.status.matched", "en", { poId: "PO-4471" })).toBe("Matched to PO-4471");
    expect(t("invoice.status.matched", "en")).toBe("Matched to {poId}");
    expect(t("invoice.status.matched", "pseudo", { poId: "PO-4471" })).toContain("PO-4471");
    expect(t("invoice.status.matched", "pseudo", { poId: "PO-4471" })).not.toContain("{");
  });

  it("accepts numbers as values", () => {
    expect(t("pattern.confidence", "en", { percent: 92 })).toBe("Confidence 92%");
  });

  it("lists the five locales", () => {
    expect(LOCALES).toEqual(["en", "es", "fr", "pt", "pseudo"]);
  });
});

describe("createTranslator (fallback rules)", () => {
  const translate = createTranslator({ en: { a: "Hello {name}", b: "Only English" }, es: { a: "Hola {name}" }, fr: {}, pt: {} });

  it("falls back to English when a non-English locale lacks the key", () => {
    expect(translate("b", "es")).toBe("Only English");
    expect(translate("a", "es", { name: "Ana" })).toBe("Hola Ana");
  });

  it("throws for a key English does not have, instead of showing the raw key", () => {
    expect(() => translate("missing", "en")).toThrow(/missing/);
    expect(() => translate("missing", "es")).toThrow(/missing/);
  });
});

describe("every literal key used in the source exists in en.json", () => {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.(ts|tsx)$/.test(name) && !/\.(test|stories)\./.test(name)) files.push(path);
    }
  };
  walk(join(__dirname, ".."));

  it("finds t(\"...\") calls and checks them", () => {
    const used = new Set<string>();
    for (const file of files) {
      for (const match of readFileSync(file, "utf8").matchAll(/\bt\(\s*["'`]([\w.]+)["'`]/g)) used.add(match[1]!);
    }
    expect(used.size).toBeGreaterThan(20);
    expect([...used].filter((key) => !(key in en))).toEqual([]);
  });
});

describe("formatting follows the locale", () => {
  const cases: Array<[Locale, RegExp, RegExp]> = [
    ["en", /^€1,240\.00$/, /^3 Nov 2026$/],
    ["es", /^1240,00\s€$/, /^3 nov 2026$/],
    ["fr", /^1\s240,00\s€$/, /^3 nov\. 2026$/],
    ["pt", /^1240,00\s€$/, /^3\/11\/2026$/],
    ["pseudo", /^€1,240\.00$/, /^3 Nov 2026$/],
  ];
  for (const [locale, money, date] of cases) {
    it(`${locale}: € amounts and dates`, () => {
      expect(formatMoney(1240, "EUR", locale)).toMatch(money);
      expect(formatDate("2026-11-03", locale)).toMatch(date);
    });
  }

  it("defaults to English", () => {
    expect(formatMoney(1240, "EUR")).toBe("€1,240.00");
  });

  it("sets a valid lang for the HTML root, with a private pseudo tag", () => {
    expect(LOCALES.map(htmlLang)).toEqual(["en", "es", "fr", "pt", "en-XA"]);
  });
});
