import { expect, test } from "@playwright/test";

const viewports = [
  { width: 360, height: 800 },
  { width: 601, height: 900 },
  { width: 768, height: 1024 },
  { width: 1280, height: 900 },
  { width: 1440, height: 1000 },
];
const nonCaseRoutes = ["/", "/work", "/about", "/fr", "/fr/work", "/fr/about"];

function routeName(route) {
  return route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
}

async function settleAndReveal(page) {
  await page.waitForTimeout(1100);
  await page.evaluate(async () => {
    const step = Math.max(240, Math.floor(window.innerHeight * 0.72));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => window.setTimeout(resolve, 70));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(900);
}

async function revealCodeVeilOnBackground(page) {
  const point = await page.evaluate(() => {
    const backgroundTags = new Set(["BODY", "HTML", "MAIN", "SECTION"]);

    for (let y = 140; y <= window.innerHeight - 100; y += 40) {
      for (let x = 120; x <= window.innerWidth - 120; x += 40) {
        const element = document.elementFromPoint(x, y);
        if (element && backgroundTags.has(element.tagName)) return { x, y };
      }
    }

    throw new Error("No unobstructed background point was found for the code-veil capture.");
  });

  await page.mouse.move(point.x, point.y);
}

for (const route of nonCaseRoutes) {
  for (const viewport of viewports) {
    for (const theme of ["light", "dark"]) {
      test(`capture ${route} ${viewport.width} ${theme}`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
        await page.goto(route);
        await expect(page.locator("main h1")).toBeVisible();
        await settleAndReveal(page);
        const overflow = await page.evaluate(() => ({
          clientWidth: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
        }));
        expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
        await page.screenshot({
          path: `artifacts/visual/${theme}-${viewport.width}-${routeName(route)}.png`,
          fullPage: true,
        });
      });
    }
  }
}

// fixme: written for the pre-remodel markup (.hero__media--art, .section-jump-nav); needs a rewrite against the current site.
test.fixme("capture protected interaction surfaces", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.goto("/");
  await page.screenshot({ path: "artifacts/visual/surface-mobile-initial.png" });
  await page.waitForTimeout(1100);
  await page.screenshot({ path: "artifacts/visual/surface-mobile-settled.png" });

  await page.getByRole("button", { name: /more|tools|menu/i }).click();
  await page.screenshot({ path: "artifacts/visual/surface-mobile-header-open.png" });
  await page.keyboard.press("Escape");

  await page.locator(".hero__media--art").evaluate((element) => window.scrollTo(0, element.offsetTop - 500));
  await page.waitForTimeout(800);
  await page.screenshot({ path: "artifacts/visual/surface-mobile-dock-dark-region.png" });

  await page.locator(".section-jump-nav a").first().focus();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "artifacts/visual/surface-jump-navigation.png" });

  await page.locator("#contact").evaluate((element) => {
    element.tabIndex = -1;
    element.focus();
    window.scrollTo(0, element.offsetTop - 96);
  });
  await page.waitForTimeout(700);
  await page.screenshot({ path: "artifacts/visual/surface-mobile-contact-dock.png" });
  await context.close();
});

// fixme: written for the pre-remodel markup (#investigation); needs a rewrite against the current site.
test.fixme("capture desktop progress and reduced-motion states", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.locator("#approach").evaluate((element) => window.scrollTo(0, element.offsetTop - 110));
  await page.waitForTimeout(1100);
  await page.screenshot({ path: "artifacts/visual/surface-desktop-rail.png" });

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await page.screenshot({ path: "artifacts/visual/surface-reduced-motion.png" });

  await page.goto("/work/address-correction");
  await page.locator("#investigation").evaluate((element) => window.scrollTo(0, element.offsetTop - 110));
  await page.screenshot({ path: "artifacts/visual/surface-case-reduced-motion.png" });
});

// fixme: written for the pre-remodel markup (#incident, .case-visual__imageLink, .collapsible__toggle); needs a rewrite against the current site.
test.fixme("capture case disclosure, evidence and expanded-image states", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/work/address-correction");
  await settleAndReveal(page);

  const incident = page.locator("#incident");
  await incident.evaluate((element) => window.scrollTo(0, element.offsetTop - 110));
  await page.waitForTimeout(1100);
  await page.screenshot({ path: "artifacts/visual/surface-case-section-expanded.png" });
  const toggle = incident.locator(".collapsible__toggle");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await page.waitForTimeout(400);
  await page.screenshot({ path: "artifacts/visual/surface-case-section-collapsed.png" });

  const evidence = page.locator("#evidence");
  await evidence.evaluate((element) => window.scrollTo(0, element.offsetTop - 110));
  await page.waitForTimeout(1100);
  await page.screenshot({ path: "artifacts/visual/surface-case-dense-evidence.png" });

  const visualLink = page.locator(".case-visual__imageLink").first();
  await visualLink.scrollIntoViewIfNeeded();
  const popupPromise = page.waitForEvent("popup");
  await visualLink.click();
  const popup = await popupPromise;
  await popup.waitForLoadState();
  await popup.screenshot({ path: "artifacts/visual/surface-case-image-expanded.png" });
  await popup.close();
});

test("capture desktop code veil in light and dark themes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await settleAndReveal(page);

  const veil = page.locator(".code-veil");
  await revealCodeVeilOnBackground(page);
  await expect(veil).toHaveAttribute("data-active", "true");
  await page.screenshot({ path: "artifacts/visual/surface-code-veil-light.png" });

  const contactReason = page.locator(".contact-form select");
  await contactReason.scrollIntoViewIfNeeded();
  await revealCodeVeilOnBackground(page);
  await expect(veil).toHaveAttribute("data-active", "true");
  await contactReason.hover();
  await expect(veil).toHaveAttribute("data-active", "false");
  await expect(veil).toHaveCSS("opacity", "0");
  await page.screenshot({ path: "artifacts/visual/surface-code-veil-contact-protected.png" });

  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await settleAndReveal(page);
  await revealCodeVeilOnBackground(page);
  await expect(veil).toHaveAttribute("data-active", "true");
  await page.screenshot({ path: "artifacts/visual/surface-code-veil-dark.png" });
});

test("capture effective 200-percent reflow", async ({ page }) => {
  await page.setViewportSize({ width: 160, height: 720 });
  await page.goto("/");
  await page.waitForTimeout(1100);
  await page.screenshot({ path: "artifacts/visual/surface-200-percent-reflow.png" });
});
