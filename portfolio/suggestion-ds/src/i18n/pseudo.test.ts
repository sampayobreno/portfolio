import en from "./en.json";
import { pseudoLocalize } from "./pseudo";

const placeholders = (text: string) => text.match(/\{\w+\}/g) ?? [];

describe("pseudoLocalize", () => {
  it("grows 'Accept' by at least 30%", () => {
    expect(pseudoLocalize("Accept").length).toBeGreaterThanOrEqual(Math.ceil("Accept".length * 1.3));
  });

  it("accents the vowels and wraps the text in brackets, so a clipped end is visible", () => {
    const result = pseudoLocalize("Accept");
    expect(result.startsWith("[")).toBe(true);
    expect(result.endsWith("]")).toBe(true);
    expect(result).toMatch(/Á/);
    expect(result).toMatch(/é/);
    expect(result).not.toMatch(/[aeiou]/);
  });

  it("keeps {name} placeholders exactly as written, and does not accent or stretch them", () => {
    const result = pseudoLocalize("Invoice {number} matched to {poId}.");
    expect(placeholders(result)).toEqual(["{number}", "{poId}"]);
    expect(result).not.toMatch(/\{[^}]*[^\w}][^}]*\}/);
  });

  it("stays within about 30–40% growth for a longer sentence (brackets excluded)", () => {
    const text = "Review the suggestion before you apply it.";
    const grown = pseudoLocalize(text).length - 2;
    expect(grown / text.length).toBeGreaterThanOrEqual(1.3);
    expect(grown / text.length).toBeLessThanOrEqual(1.45);
  });

  it("honours the expansion argument", () => {
    const text = "Looking for a suggestion";
    expect(pseudoLocalize(text, 0.6).length).toBeGreaterThan(pseudoLocalize(text, 0.2).length);
  });

  it("keeps word breaks where they were, so wrapping behaves like real text", () => {
    const text = "Why this suggestion";
    expect(pseudoLocalize(text).split(" ")).toHaveLength(text.split(" ").length);
  });

  it("still grows text with no vowels, and text that is only a placeholder", () => {
    expect(pseudoLocalize("PO-4471").length).toBeGreaterThanOrEqual(Math.ceil(7 * 1.3));
    expect(pseudoLocalize("{count}")).toBe("[{count}~~~]");
  });

  it("is deterministic, and the empty string stays just the brackets", () => {
    expect(pseudoLocalize("Dismiss")).toBe(pseudoLocalize("Dismiss"));
    expect(pseudoLocalize("")).toBe("[]");
  });

  it("grows every English string by at least 30%, placeholders intact", () => {
    for (const [key, text] of Object.entries(en)) {
      const result = pseudoLocalize(text);
      expect(result.length, key).toBeGreaterThanOrEqual(Math.ceil(text.length * 1.3));
      expect(placeholders(result), key).toEqual(placeholders(text));
    }
  });
});
