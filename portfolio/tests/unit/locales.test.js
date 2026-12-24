import { describe, expect, it } from "vitest";
import { isLocalizedHub, languageFromPath, localizedPath } from "@/lib/locales";

describe("locale routes", () => {
  it.each([
    ["/", "en"],
    ["/work", "en"],
    ["/fr", "fr"],
    ["/fr/about", "fr"],
    ["/work/relay-ops", "en"],
    ["/fr/work/system-to-code", "fr"],
  ])("derives %s", (path, lang) => expect(languageFromPath(path)).toBe(lang));

  it.each([
    ["/", "fr", "/fr"],
    ["/#contact", "fr", "/fr#contact"],
    ["/fr/about", "en", "/about"],
    ["/work", "fr", "/fr/work"],
    ["/work/relay-ops", "fr", "/fr/work/relay-ops"],
    ["/fr/work/pms-checkin", "en", "/work/pms-checkin"],
  ])("maps %s to %s", (path, lang, expected) => {
    expect(localizedPath(path, lang)).toBe(expected);
  });

  it("localizes hubs and case pages", () => {
    expect(isLocalizedHub("/work")).toBe(true);
    expect(isLocalizedHub("/fr/work")).toBe(true);
    expect(isLocalizedHub("/work/relay-ops")).toBe(true);
    expect(isLocalizedHub("/labs")).toBe(false);
  });
});
