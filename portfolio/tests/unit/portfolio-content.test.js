import { describe, expect, it } from "vitest";
import { getPortfolioV2 } from "@/lib/portfolioV2";
import { getCases } from "@/lib/cases";
import { FIGMA_SYSTEM_URL, LINKEDIN_URL } from "@/lib/site";

describe("portfolio content", () => {
  it.each(["en", "fr"])("publishes three live cases in %s", (lang) => {
    expect(getCases(lang).map(({ slug }) => slug)).toEqual(["relay-ops", "system-to-code", "pms-checkin"]);
  });

  it("uses the corrected LinkedIn URL and live Figma system URL", () => {
    expect(LINKEDIN_URL).toBe("https://www.linkedin.com/in/brenossampaio");
    expect(getPortfolioV2("en").links.linkedin).toBe(LINKEDIN_URL);
    expect(FIGMA_SYSTEM_URL).toBe("https://www.figma.com/design/E9Z4ISwMJGTSwizALK0QcM");
  });

  it("uses the current Gmail address as the single contact destination", () => {
    expect(getPortfolioV2("en").links.email).toBe("sampayobreno@gmail.com");
    expect(getPortfolioV2("fr").links.email).toBe("sampayobreno@gmail.com");
  });
});
