import { describe, expect, it } from "vitest";
import { CASE_SLUGS, getCase, getCases } from "@/lib/cases";
import { FIGMA_SYSTEM_URL } from "@/lib/site";

describe("flagship cases", () => {
  it("exposes the three live case slugs", () => {
    expect(CASE_SLUGS).toEqual(["relay-ops", "system-to-code", "pms-checkin"]);
  });

  it.each(["en", "fr"])("keeps honest live-tool framing in %s", (lang) => {
    for (const item of getCases(lang)) {
      expect(item.summary).toBeTruthy();
      expect(item.tradeoffs).toHaveLength(3);
      expect(item).not.toHaveProperty("client");
      expect(item).not.toHaveProperty("impact");
    }
  });

  it("returns null for unknown cases and keeps the Figma URL on the system case", () => {
    expect(getCase("unknown", "en")).toBeNull();
    expect(getCase("system-to-code", "en").slug).toBe("system-to-code");
    expect(FIGMA_SYSTEM_URL).toContain("figma.com/design/E9Z4ISwMJGTSwizALK0QcM");
  });
});
