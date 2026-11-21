import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import {
  FR_CASE_NOTICE,
  PORTFOLIO_CASE_SLUGS,
  getCaseMetadata,
  getPortfolioCase,
  getPortfolioCases,
  getWorkLabels,
} from "@/lib/portfolioCases3";

const SLUGS = ["invoice-exceptions", "address-correction", "one-pattern-two-products"];

function strings(value, out = []) {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => strings(item, out));
  else if (value && typeof value === "object") Object.values(value).forEach((item) => strings(item, out));
  return out;
}

describe("portfolio cases (three concept projects)", () => {
  it("has exactly the three cases with the agreed, unique slugs, in order", () => {
    expect(PORTFOLIO_CASE_SLUGS).toEqual(SLUGS);
    for (const lang of ["en", "fr"]) {
      const cases = getPortfolioCases(lang);
      expect(cases).toHaveLength(3);
      expect(cases.map((item) => item.slug)).toEqual(SLUGS);
      expect(new Set(cases.map((item) => item.slug)).size).toBe(3);
    }
  });

  it("looks a case up by slug and returns undefined for anything else", () => {
    expect(getPortfolioCase("address-correction", "en").title).toBe("Address Correction");
    for (const slug of ["harbor", "waypoint", "atlas", "tessera", "relay", ""]) {
      expect(getPortfolioCase(slug, "en")).toBeUndefined();
    }
  });

  it("gives every case the shape the case template consumes", () => {
    for (const item of getPortfolioCases("en")) {
      for (const key of ["title", "headline", "sector", "year", "role", "summary"]) expect(item[key], key).toBeTruthy();
      expect(item.snapshot.length).toBeGreaterThanOrEqual(3);
      for (const key of ["problem", "evidence", "options", "solution", "outcomes", "reflection"]) expect(item.sections[key], key).toBeTruthy();
      expect(item.sections.decisions.length).toBeGreaterThanOrEqual(3);
      for (const [title, body] of item.sections.decisions) {
        expect(title).toBeTruthy();
        expect(body).toBeTruthy();
      }
    }
  });

  it("is marked as a concept project and never as an example, a placeholder or client work", () => {
    for (const lang of ["en", "fr"]) {
      for (const item of getPortfolioCases(lang)) {
        expect(item.status).toBe("concept");
        const text = strings(item).join("\n");
        expect(text).not.toMatch(/TODO/i);
        expect(text).not.toMatch(/Lorem/i);
        expect(text).not.toMatch(/example project/i);
        expect(text).not.toMatch(/projet d.exemple/i);
      }
    }
  });

  it("does not claim a published demo, Storybook or repository yet, nor an unfinished Figma library", () => {
    for (const item of getPortfolioCases("en")) {
      expect(item.demoHref).toBeUndefined();
      expect(item.storybookHref).toBeUndefined();
      expect(item.githubHref).toBeUndefined();
    }
    const pattern = getPortfolioCase("one-pattern-two-products", "en");
    expect(strings(pattern).join("\n")).toContain("Figma library: pending");
  });

  it("marks everything that needs people as to be validated", () => {
    const text = strings(getPortfolioCases("en")).join("\n");
    expect(text).toMatch(/To be validated/);
    expect(text).not.toMatch(/conversion|adoption rate|\bROI\b/i);
  });

  it("does not need a cover image file: covers are typographic mocks", () => {
    for (const item of getPortfolioCases("en")) {
      expect(item.mock).toBeTruthy();
      expect(item.cover).toBeUndefined();
    }
  });

  it("renders the French routes in English with a short French notice", () => {
    expect(FR_CASE_NOTICE).toBe("Cette étude de cas est disponible en anglais.");
    const fr = getPortfolioCase("invoice-exceptions", "fr");
    const en = getPortfolioCase("invoice-exceptions", "en");
    expect(fr.notice).toBe(FR_CASE_NOTICE);
    expect(fr.contentLang).toBe("en");
    expect(fr.sections).toEqual(en.sections);
    expect(en.notice).toBeUndefined();
    expect(en.contentLang).toBe("en");
  });

  it("allows indexing only for the three cases, with sane alternates", () => {
    for (const slug of SLUGS) {
      const meta = getCaseMetadata(slug, "en");
      expect(meta.robots).toEqual({ index: true, follow: true });
      expect(meta.title).toContain(getPortfolioCase(slug, "en").title);
      expect(meta.description).toBe(getPortfolioCase(slug, "en").summary);
      expect(meta.alternates.canonical).toBe(`/work/${slug}`);
      // The French route holds the same English text: it points at the English page.
      const fr = getCaseMetadata(slug, "fr");
      expect(fr.alternates.canonical).toBe(`/work/${slug}`);
      expect(fr.robots.index).toBe(false);
    }
    expect(getCaseMetadata("harbor", "en")).toEqual({});
  });

  it("lists the three case URLs in the sitemap and none of the old examples", () => {
    const urls = sitemap().map((entry) => entry.url);
    for (const slug of SLUGS) expect(urls).toContain(`https://brenosampaio.vercel.app/work/${slug}`);
    expect(urls.some((url) => /harbor|waypoint|atlas|tessera/.test(url))).toBe(false);
  });

  it("describes the hub honestly in English and French", () => {
    const en = getWorkLabels("en");
    const fr = getWorkLabels("fr");
    expect(en.badge).toBe("Conceptual project");
    expect(fr.badge).toBe("Projet conceptuel");
    expect(en.count(3)).toMatch(/3 CONCEPT PROJECTS/);
    expect(fr.count(3)).toMatch(/3 PROJETS CONCEPTUELS/);
    expect(en.note).toMatch(/^Concept projects with fictional data/);
    expect(fr.note).toMatch(/^Projets conceptuels avec des données fictives/);
    for (const labels of [en, fr]) expect(JSON.stringify(labels)).not.toMatch(/example|exemple/i);
  });
});
