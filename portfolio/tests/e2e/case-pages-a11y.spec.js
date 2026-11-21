import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// A real axe pass (WCAG 2.0, 2.1 and 2.2, levels A and AA) over the three concept case pages, in English and
// French, on a desktop and a phone viewport, in the light and the dark theme. Every impact level counts.
// Automated checks cover a minority of WCAG problems: this is not a conformance claim.
const SLUGS = ["invoice-exceptions", "address-correction", "one-pattern-two-products"];
const ROUTES = SLUGS.flatMap((slug) => [`/work/${slug}`, `/fr/work/${slug}`]);
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const VIEWPORTS = [
  { name: "desktop", width: 1280, height: 900 },
  { name: "phone", width: 390, height: 844 },
];

const summary = (violations) => violations.map((v) => ({
  id: v.id,
  impact: v.impact,
  help: v.help,
  nodes: v.nodes.slice(0, 5).map((node) => node.target.join(" ")),
}));

for (const theme of ["light", "dark"]) {
  for (const viewport of VIEWPORTS) {
    for (const route of ROUTES) {
      test(`@a11y-cases ${route} has no axe violations (${viewport.name}, ${theme})`, async ({ page }) => {
        await page.addInitScript((value) => { try { localStorage.setItem("theme", value); } catch {} }, theme);
        await page.emulateMedia({ reducedMotion: "reduce", colorScheme: theme });
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(route);
        await expect(page.locator("main h1, article h1").first()).toBeVisible();
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        expect(summary(results.violations), `${route} (${viewport.name}, ${theme})`).toEqual([]);
        // The scan is not vacuous: it ran a meaningful number of rules on a page with real content.
        expect(results.passes.length).toBeGreaterThan(20);
      });
    }
  }
}

// Scroll regions are focusable and named exactly when they overflow, and not otherwise.
for (const viewport of VIEWPORTS) {
  test(`@a11y-cases figures and code excerpts are tab stops only while they scroll (${viewport.name})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    let candidates = 0;
    let overflowing = 0;
    for (const route of ROUTES) {
      await page.goto(route);
      await expect(page.locator("article h1").first()).toBeVisible();
      // Give the measuring effect (ResizeObserver) a frame after hydration.
      await page.waitForTimeout(300);
      const report = await page.evaluate(() => [...document.querySelectorAll('article figure div[style*="--scroll-width"], article figure pre')].map((element) => ({
        overflows: element.scrollWidth > element.clientWidth + 1,
        tabindex: element.getAttribute("tabindex"),
        role: element.getAttribute("role"),
        label: element.getAttribute("aria-label"),
      })));
      candidates += report.length;
      for (const item of report) {
        if (item.overflows) {
          overflowing += 1;
          expect(item, route).toMatchObject({ tabindex: "0", role: "region" });
          expect(item.label, route).toBeTruthy();
        } else {
          expect(item, route).toMatchObject({ tabindex: null, role: null, label: null });
        }
      }
    }
    // Only case 3 carries wide figures and code excerpts.
    expect(candidates).toBeGreaterThan(0);
    // Phones overflow at least one wide figure; desktop screens are wide enough for all of them.
    if (viewport.name === "phone") expect(overflowing).toBeGreaterThan(0);
  });
}
