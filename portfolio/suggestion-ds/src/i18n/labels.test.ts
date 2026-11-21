import { defaultSuggestionLabels } from "../patterns/Suggestion/Suggestion";
import { LOCALES } from "./index";
import { dataTableLabels, suggestionLabels, toastLabels } from "./labels";

describe("component labels built from the catalogs", () => {
  it("English labels equal the component's own English defaults, so the two cannot drift apart", () => {
    const labels = suggestionLabels("en");
    expect(Object.keys(labels).sort()).toEqual(Object.keys(defaultSuggestionLabels).sort());
    for (const [key, value] of Object.entries(defaultSuggestionLabels)) {
      if (typeof value === "string") expect(labels[key as keyof typeof labels], key).toBe(value);
    }
    expect(labels.confidence(0.92)).toBe(defaultSuggestionLabels.confidence(0.92));
  });

  it("every locale gives a non-empty string for every Suggestion label", () => {
    for (const locale of LOCALES) {
      for (const [key, value] of Object.entries(suggestionLabels(locale))) {
        const text = typeof value === "function" ? value(0.64) : value;
        expect(text.trim(), `${locale} ${key}`).not.toBe("");
      }
    }
  });

  it("formats the confidence per language (French puts a space before the percent sign)", () => {
    expect(suggestionLabels("es").confidence(0.9)).toBe("Confianza 90 %");
    expect(suggestionLabels("fr").confidence(0.9)).toBe("Confiance : 90 %");
    expect(suggestionLabels("pt").confidence(0.9)).toBe("Confiança 90%");
  });

  it("translates the toast and the table's sort announcement", () => {
    expect(toastLabels("es")).toEqual({ undo: "Deshacer", dismiss: "Descartar" });
    expect(dataTableLabels("fr").sortedBy?.("Montant", "descending")).toBe("Trié par Montant, par ordre décroissant");
    expect(dataTableLabels("en").sortedBy?.("Amount", "ascending")).toBe("Sorted by Amount, ascending");
  });
});
