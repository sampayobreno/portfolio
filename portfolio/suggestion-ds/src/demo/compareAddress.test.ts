import { compareAddress } from "./compareAddress";
import type { Address } from "./compareAddress";

const base: Address = { street: "Carrer de Colón 12", postcode: "46005", city: "València", country: "ES" };

describe("compareAddress", () => {
  it("returns nothing for identical addresses", () => {
    expect(compareAddress(base, { ...base })).toEqual([]);
  });

  it("reports only the fields that differ, in form order, with both values", () => {
    expect(compareAddress(base, { ...base, postcode: "46004" })).toEqual([
      { field: "postcode", original: "46005", suggested: "46004" },
    ]);
    expect(compareAddress(base, { ...base, city: "Valencia", street: "Calle Colón 12" })).toEqual([
      { field: "street", original: "Carrer de Colón 12", suggested: "Calle Colón 12" },
      { field: "city", original: "València", suggested: "Valencia" },
    ]);
  });

  describe("non-ASCII text", () => {
    it("is stable for ç, ñ and é: the same text compares equal", () => {
      const a: Address = { street: "Rúa do Cañón 3", postcode: "15001", city: "A Coruña", country: "ES" };
      expect(compareAddress(a, { ...a })).toEqual([]);
      const b: Address = { street: "Rue François 8", postcode: "75001", city: "Besançon", country: "FR" };
      expect(compareAddress(b, { ...b })).toEqual([]);
    });

    it("treats precomposed and decomposed forms of the same letter as equal (Unicode NFC)", () => {
      const composed = { ...base, city: "Señora de Café" };
      const decomposed = { ...base, city: "Señora de Café" };
      expect(composed.city).not.toBe(decomposed.city);
      expect(compareAddress(composed, decomposed)).toEqual([]);
    });

    it("decision: accent-only differences ARE differences (Málaga vs Malaga), shown as a change to review", () => {
      const result = compareAddress({ ...base, city: "Malaga" }, { ...base, city: "Málaga" });
      expect(result).toEqual([{ field: "city", original: "Malaga", suggested: "Málaga" }]);
    });

    it("decision: case-only differences ARE differences too (valencia vs València is a visible correction)", () => {
      const result = compareAddress({ ...base, city: "valència" }, { ...base, city: "València" });
      expect(result).toEqual([{ field: "city", original: "valència", suggested: "València" }]);
    });
  });

  describe("whitespace", () => {
    it("trims and collapses it, so padding alone is not a difference", () => {
      expect(compareAddress({ ...base, street: "  Carrer de Colón   12 " }, base)).toEqual([]);
    });

    it("returns the cleaned value for a real difference", () => {
      expect(compareAddress({ ...base, postcode: " 46005 " }, { ...base, postcode: "46004" })).toEqual([
        { field: "postcode", original: "46005", suggested: "46004" },
      ]);
    });
  });

  describe("missing postcode", () => {
    it("does not crash on an empty or undefined postcode, and counts missing = empty", () => {
      const missing = { street: base.street, city: base.city, country: base.country } as Partial<Address>;
      expect(() => compareAddress(missing, base)).not.toThrow();
      expect(() => compareAddress(base, { ...base, postcode: undefined })).not.toThrow();
      expect(compareAddress(missing, { ...base, postcode: "" })).toEqual([]);
      expect(compareAddress({ ...base, postcode: "" }, { ...base, postcode: undefined })).toEqual([]);
    });

    it("reports a postcode that was empty and is now suggested (original is the empty string)", () => {
      expect(compareAddress({ ...base, postcode: "" }, base)).toEqual([{ field: "postcode", original: "", suggested: "46005" }]);
      expect(compareAddress({ ...base, postcode: undefined }, base)).toEqual([{ field: "postcode", original: "", suggested: "46005" }]);
    });

    it("tolerates a completely empty address", () => {
      expect(compareAddress({}, {})).toEqual([]);
    });
  });
});
