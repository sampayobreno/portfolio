import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import {
  CASE_SECTIONS,
  FR_CASE_NOTICE,
  PORTFOLIO_CASE_SLUGS,
  getCaseMetadata,
  getCaseSections,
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

const PUBLIC = join(process.cwd(), "public");
const words = (text) => text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
const bodyWords = (item) => words(strings(item.sections).join(" "));
const imagesOf = (item) => [item.cover, ...Object.values(item.figures ?? {}).flat().filter((figure) => figure.src)].filter(Boolean);

/** Reads the pixel size from a WebP (VP8, VP8L or VP8X) or the width/height attributes of an SVG. */
function imageSize(file) {
  const buffer = readFileSync(file);
  if (file.endsWith(".svg")) {
    const svg = buffer.toString("utf8");
    return { width: Number(svg.match(/<svg[^>]*\swidth="(\d+)"/)[1]), height: Number(svg.match(/<svg[^>]*\sheight="(\d+)"/)[1]) };
  }
  expect(buffer.toString("ascii", 0, 4)).toBe("RIFF");
  expect(buffer.toString("ascii", 8, 12)).toBe("WEBP");
  const chunk = buffer.toString("ascii", 12, 16);
  if (chunk === "VP8 ") return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
  if (chunk === "VP8L") {
    const bits = buffer.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  if (chunk === "VP8X") return { width: buffer.readUIntLE(24, 3) + 1, height: buffer.readUIntLE(27, 3) + 1 };
  throw new Error(`unknown WebP chunk ${chunk} in ${file}`);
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
      for (const [id] of getCaseSections(item)) expect(item.sections[id], `${item.slug}.${id}`).toBeTruthy();
      expect(item.sections.decisions.length).toBeGreaterThanOrEqual(3);
      for (const [title, body] of item.sections.decisions) {
        expect(title).toBeTruthy();
        expect(body).toBeTruthy();
      }
      for (const id of Object.keys(item.figures ?? {})) expect(getCaseSections(item).map(([sectionId]) => sectionId), `${item.slug} figure section ${id}`).toContain(id);
    }
  });

  it("keeps the shared case template for cases 1 and 2 and the brief's structure for case 3", () => {
    expect(getCaseSections(getPortfolioCase("invoice-exceptions"))).toBe(CASE_SECTIONS);
    expect(getCaseSections(getPortfolioCase("address-correction"))).toBe(CASE_SECTIONS);
    expect(getCaseSections(getPortfolioCase("one-pattern-two-products")).map(([id]) => id)).toEqual([
      "result", "problem", "pattern", "foundations", "decisions", "accessibility", "validation", "ai", "reflection",
    ]);
    const decisions = getPortfolioCase("one-pattern-two-products").sections.decisions;
    expect(decisions.length).toBeGreaterThanOrEqual(3);
    expect(decisions.length).toBeLessThanOrEqual(5);
  });

  it("keeps each case inside its word budget (case 3: 800 to 1,100; cases 1 and 2: 600 to 900)", () => {
    const pattern = bodyWords(getPortfolioCase("one-pattern-two-products"));
    expect(pattern).toBeGreaterThanOrEqual(800);
    expect(pattern).toBeLessThanOrEqual(1100);
    for (const slug of ["invoice-exceptions", "address-correction"]) {
      const count = bodyWords(getPortfolioCase(slug));
      expect(count, slug).toBeGreaterThanOrEqual(600);
      expect(count, slug).toBeLessThanOrEqual(900);
    }
  });

  it("points every cover and figure at a real file, with alt text, a caption and its true size", () => {
    for (const item of getPortfolioCases("en")) {
      expect(item.cover.credit).toBe("Screenshot from the Suggestion DS demo");
      for (const image of imagesOf(item)) {
        expect(image.src.startsWith(`/images/cases/${item.slug}/`), image.src).toBe(true);
        const file = join(PUBLIC, image.src);
        expect(existsSync(file), image.src).toBe(true);
        expect(imageSize(file), image.src).toEqual({ width: image.width, height: image.height });
        expect(image.alt.length, `${image.src} alt`).toBeGreaterThan(40);
      }
      for (const figure of Object.values(item.figures ?? {}).flat()) expect(figure.caption, figure.src ?? "code").toBeTruthy();
    }
  });

  it("has 8 to 10 images for case 3 and 4 to 6 for cases 1 and 2, covers included", () => {
    const count = (slug) => imagesOf(getPortfolioCase(slug)).length;
    expect(count("one-pattern-two-products")).toBeGreaterThanOrEqual(8);
    expect(count("one-pattern-two-products")).toBeLessThanOrEqual(10);
    for (const slug of ["invoice-exceptions", "address-correction"]) {
      expect(count(slug), slug).toBeGreaterThanOrEqual(4);
      expect(count(slug), slug).toBeLessThanOrEqual(6);
    }
  });

  it("never claims authorship of code or scripts that Claude wrote", () => {
    const text = strings(getPortfolioCases("en")).join("\n");
    expect(text).not.toMatch(/my own measuring script/i);
    expect(text).not.toMatch(/\b(I|my own)\b[^.]{0,40}\b(script|code|scenario)\b/);
    expect(strings(getPortfolioCase("one-pattern-two-products").sections.accessibility).join("\n")).toContain("Three were mistakes in the measuring script.");
  });

  it("states what AI did in case 3 factually and keeps human validation open", () => {
    const pattern = getPortfolioCase("one-pattern-two-products");
    const ai = strings(pattern.sections.ai).join("\n");
    expect(ai).toMatch(/Claude Code/);
    expect(ai).toMatch(/reviewer/);
    expect(ai).toMatch(/8 seconds/);
    expect(ai).toMatch(/snapshot/);
    const validation = strings(pattern.sections.validation).join("\n");
    expect(validation).toMatch(/224 runs, 0 violations/);
    expect(validation.match(/To be validated/g).length).toBeGreaterThanOrEqual(2);
    expect(strings(pattern).join("\n")).not.toMatch(/Figma library (is|was) (built|ready|published)|in the Figma library\b/i);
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
      // The French route holds the same English text: one signal, the canonical is the English page,
      // and the alternates are the same set as on the English route, so they never contradict.
      const fr = getCaseMetadata(slug, "fr");
      expect(fr.alternates.canonical).toBe(`/work/${slug}`);
      expect(fr.alternates.languages).toEqual(meta.alternates.languages);
      expect(fr.robots).toEqual({ index: true, follow: true });
    }
    expect(getCaseMetadata("harbor", "en")).toEqual({});
  });

  it("says the demos run locally and sets no demo, Storybook or GitHub link while nothing is published", () => {
    for (const slug of SLUGS) {
      const item = getPortfolioCase(slug, "en");
      for (const key of ["demoHref", "storybookHref", "githubHref"]) expect(item[key]).toBeUndefined();
      expect(strings(item.sections).join(" ")).toMatch(/locally[^.]*Storybook[^.]*\.[^.]*(links|published)|Storybook[^.]*links/i);
    }
  });

  it("lists the three case URLs in the sitemap and none of the old examples", () => {
    const urls = sitemap().map((entry) => entry.url);
    for (const slug of SLUGS) expect(urls).toContain(`https://brenosampaio.vercel.app/work/${slug}`);
    expect(urls.some((url) => /harbor|waypoint|atlas|tessera/.test(url))).toBe(false);
  });

  it("counts the components as ten and never says eleven", () => {
    for (const lang of ["en", "fr"]) {
      const text = strings(getPortfolioCases(lang)).join("\n");
      expect(text).not.toMatch(/eleven/i);
    }
    expect(strings(getPortfolioCase("one-pattern-two-products", "en")).join("\n")).toMatch(/ten React and TypeScript components/);
  });

  it("describes the checked numbers and the equal actions accurately", () => {
    const text = strings(getPortfolioCase("invoice-exceptions", "en")).join("\n");
    expect(text).toContain("across all 101 of the design system");
    expect(text).not.toMatch(/stories that include this demo/);
    expect(text).not.toMatch(/Accept, edit and dismiss are equal|Three equal actions/);
    expect(text).toMatch(/Edit is a lighter action/);
    expect(text).toMatch(/The pattern has seven states/);
  });

  it("does not imply fieldwork, and names tokens.json and the pending Figma library", () => {
    const first = strings(getPortfolioCase("invoice-exceptions", "en")).join("\n");
    expect(first).not.toMatch(/described publicly/);
    expect(first).toMatch(/desk work/);
    const third = strings(getPortfolioCase("one-pattern-two-products", "en")).join("\n");
    expect(third).not.toMatch(/the two files/i);
    expect(third).toMatch(/Figma library does not exist yet/);
    expect(third).toMatch(/tokens\.json/);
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
