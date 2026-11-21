import { describe, expect, it } from "vitest";
import { isLocalizedHub, languageFromPath, localizedPath } from "@/lib/locales";
import { PORTFOLIO_CASE_SLUGS } from "@/lib/portfolioCases3";

describe("locale routes", () => {
  it.each([
    ["/", "en"],
    ["/work", "en"],
    ["/fr", "fr"],
    ["/fr/about", "fr"],
  ])("derives %s", (path, lang) => expect(languageFromPath(path)).toBe(lang));

  it.each([
    ["/", "fr", "/fr"],
    ["/#contact", "fr", "/fr#contact"],
    ["/fr/about", "en", "/about"],
    ["/work", "fr", "/fr/work"],
    ["/work/access-restored", "fr", "/work/access-restored"],
    ["/work/invoice-exceptions", "fr", "/fr/work/invoice-exceptions"],
    ["/fr/work/address-correction", "en", "/work/address-correction"],
    ["/work/one-pattern-two-products#result", "fr", "/fr/work/one-pattern-two-products#result"],
  ])("maps %s to %s", (path, lang, expected) => {
    expect(localizedPath(path, lang)).toBe(expected);
  });

  it("localizes the hubs and the three case routes, and nothing retired", () => {
    expect(isLocalizedHub("/about")).toBe(true);
    expect(isLocalizedHub("/fr/work")).toBe(true);
    expect(isLocalizedHub("/labs")).toBe(false);
    expect(isLocalizedHub("/work/taskroom")).toBe(false);
    expect(isLocalizedHub("/work/access-restored")).toBe(false);
  });

  it("moves between /work/<slug> and /fr/work/<slug> for every case slug", () => {
    for (const slug of PORTFOLIO_CASE_SLUGS) {
      expect(isLocalizedHub(`/work/${slug}`)).toBe(true);
      expect(isLocalizedHub(`/fr/work/${slug}`)).toBe(true);
      expect(localizedPath(`/work/${slug}`, "fr")).toBe(`/fr/work/${slug}`);
      expect(localizedPath(`/fr/work/${slug}`, "en")).toBe(`/work/${slug}`);
    }
  });
});
