#!/usr/bin/env node
/*
 * Screenshots for the three case pages on the portfolio, taken from the Suggestion DS Storybook.
 *
 *   node scripts/capture-case-images.mjs                 build Storybook, capture, write WebP files
 *   node scripts/capture-case-images.mjs --reuse-build   use the existing storybook-static/
 *
 * Why it lives here and not in the Next app: the pictures are of this design system's stories. The script
 * reuses this package's Playwright, its Storybook build, its static server and the readiness gate the a11y
 * report uses (`waitForStoryReady`), so a story that errors is never captured as if it were fine.
 *
 * How it runs (nothing here touches your screen or your browser profile):
 *   - storybook-static/ is served on 127.0.0.1 with an ephemeral port;
 *   - Playwright launches the installed Google Chrome (channel "chrome") HEADLESS, with its own fresh
 *     temporary profile; never headed, never the user's profile;
 *   - every screen is captured at a device pixel ratio of 2, with reduced motion;
 *   - side-by-side boards are laid out as plain HTML in the same headless browser and screenshotted;
 *   - PNG captures are encoded to WebP by the same browser (canvas), so no image library is needed;
 *   - the server and the browser are always closed in `finally`.
 *
 * Output: ../public/images/cases/<slug>/<name>.webp (the portfolio's public folder). The case data in
 * portfolio/src/lib/portfolioCases3.js lists each file with its size and alt text; a portfolio unit test
 * checks that every listed file exists and has the listed dimensions. The diagrams (*.svg) in the same
 * folders are written by hand and are not touched by this script.
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright";

import { installStoryErrorWatch, waitForStoryReady } from "./a11y-layout.mjs";
import { startStaticServer } from "./static-server.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const staticDir = join(root, "storybook-static");
const outRoot = resolve(root, "..", "public", "images", "cases");
const reuseBuild = process.argv.includes("--reuse-build");

const DPR = 2;
const WEBP_QUALITY = 0.84;
// Next/Image serves smaller variants; the source files only need to be sharp at the widest figure (about 1000 CSS px).
const MAX_WIDTH = 2400;

/** Portfolio paper and surface tokens (light), so the boards sit on the page like the rest of it. */
const BOARD = {
  surface: "#eeeeeb",
  ink3: "#686660",
  shadow: "0 14px 36px rgb(27 26 23 / 0.14)",
  radius: 14,
};

const en = JSON.parse(await readFile(join(root, "src/i18n/en.json"), "utf8"));

function runBuild() {
  return new Promise((resolveBuild, rejectBuild) => {
    console.log("Building Storybook ...");
    const child = spawn(process.execPath, ["node_modules/storybook/dist/bin/dispatcher.js", "build"], {
      cwd: root,
      stdio: ["ignore", "inherit", "inherit"],
    });
    child.on("exit", (code) => (code === 0 ? resolveBuild() : rejectBuild(new Error(`storybook build exited with ${code}`))));
    child.on("error", rejectBuild);
  });
}

function storyUrl(baseUrl, id, { locale, theme, args }) {
  const argString = args ? `&args=${Object.entries(args).map(([key, value]) => `${key}:${value}`).join(";")}` : "";
  return `${baseUrl}/iframe.html?id=${id}&viewMode=story&globals=theme:${theme};locale:${locale}${argString}`;
}

/**
 * Opens one story in a fresh context, waits for it to be ready (and fails if Storybook reports an error),
 * optionally acts on it, and returns a PNG buffer.
 * - `fullPage`: the whole scrollable story; otherwise the viewport only.
 * - `selector`: crop to that element instead.
 * - `scrollTo`: scroll that element to the top of the viewport (less `scrollOffset`) and capture the viewport, which is
 *   what a person sees on the phone at that moment.
 * - `args`: story args set through the URL (simple values only).
 * - `band`: { from, to, pad } selectors; captures the full-width band of the page from the top of `from` to the
 *   bottom of `to` (`pad` px above, half of it below), for a tall screen where only one part tells the story.
 */
async function shoot(browser, baseUrl, id, { width, height = 900, locale = "en", theme = "light", fullPage = true, selector, act, scrollTo, scrollOffset = 96, args, band } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: DPR, reducedMotion: "reduce", colorScheme: theme });
  try {
    const page = await context.newPage();
    await installStoryErrorWatch(page);
    await page.goto(storyUrl(baseUrl, id, { locale, theme, args }), { waitUntil: "load" });
    await waitForStoryReady(page);
    await page.evaluate(() => document.fonts.ready);
    if (act) await act(page);
    // Park the pointer away from every control so no hover style is captured.
    await page.mouse.move(0, 0);
    await page.waitForTimeout(250);
    if (selector) return await page.locator(selector).first().screenshot({ animations: "disabled" });
    if (band) {
      const clip = await page.evaluate(({ from, to, pad }) => {
        const top = document.querySelector(from).getBoundingClientRect().top + window.scrollY - pad;
        const bottom = document.querySelector(to).getBoundingClientRect().bottom + window.scrollY + Math.round(pad / 2);
        return { x: 0, y: Math.max(0, top), width: document.documentElement.clientWidth, height: bottom - Math.max(0, top) };
      }, { pad: 24, ...band });
      return await page.screenshot({ fullPage: true, clip, animations: "disabled" });
    }
    if (scrollTo) {
      await page.locator(scrollTo).first().evaluate((element, offset) => {
        element.scrollIntoView({ block: "start" });
        window.scrollBy(0, -offset);
      }, scrollOffset);
      await page.waitForTimeout(150);
      return await page.screenshot({ fullPage: false, animations: "disabled" });
    }
    return await page.screenshot({ fullPage, animations: "disabled" });
  } catch (error) {
    throw new Error(`${id} (${locale}, ${theme}, ${width}px): ${error instanceof Error ? error.message : error}`);
  } finally {
    await context.close();
  }
}

const dataUrl = (png) => `data:image/png;base64,${png.toString("base64")}`;

/**
 * Lays out screenshots on a board (portfolio surface colour) and captures it.
 * `items`: [{ png, width, frame }] where width is the CSS width of that screen on the board. `frame: false` drops the
 * rounded corners and shadow, for crops of a component that already draws its own border.
 * `fixed`: { width, height } for a board of an exact size (the covers are 16:10); otherwise it fits its content.
 * `columns`: lay the screens out in a grid of that many columns (every item then needs the same width).
 */
async function board(browser, items, { gap = 48, padding = 64, align = "start", fixed, columns } = {}) {
  const context = await browser.newContext({ viewport: { width: fixed?.width ?? 1600, height: fixed?.height ?? 1000 }, deviceScaleFactor: DPR });
  try {
    const page = await context.newPage();
    const screens = items
      .map(({ png, width, frame = true }) => `<img src="${dataUrl(png)}" style="width:${width}px"${frame ? ' class="framed"' : ""} alt="">`)
      .join("");
    const size = fixed ? `width:${fixed.width}px;height:${fixed.height}px;overflow:hidden;` : "width:max-content;";
    await page.setContent(`<!doctype html><html><head><style>
      html,body{margin:0;background:${BOARD.surface}}
      .board{${size}box-sizing:border-box;display:${columns ? "grid" : "flex"};${columns ? `grid-template-columns:repeat(${columns},${items[0].width}px);` : ""}justify-content:center;align-items:${align};gap:${gap}px;padding:${padding}px;background:${BOARD.surface}}
      .board img{display:block;height:auto}
      .board img.framed{border-radius:${BOARD.radius}px;box-shadow:${BOARD.shadow}}
    </style></head><body><div class="board">${screens}</div></body></html>`);
    await page.evaluate(() => Promise.all([...document.images].map((img) => img.decode())));
    return await page.locator(".board").screenshot();
  } finally {
    await context.close();
  }
}

/** Encodes a PNG to WebP in the browser (canvas), scaled down to MAX_WIDTH when wider. */
async function toWebp(browser, png) {
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    return await page.evaluate(
      async ({ src, quality, maxWidth }) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.naturalWidth * scale);
        canvas.height = Math.round(img.naturalHeight * scale);
        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const url = canvas.toDataURL("image/webp", quality);
        if (!url.startsWith("data:image/webp")) throw new Error("this Chrome cannot encode WebP");
        return { base64: url.slice(url.indexOf(",") + 1), width: canvas.width, height: canvas.height };
      },
      { src: dataUrl(png), quality: WEBP_QUALITY, maxWidth: MAX_WIDTH },
    );
  } finally {
    await context.close();
  }
}

async function save(browser, slug, name, png, written) {
  const { base64, width, height } = await toWebp(browser, png);
  const bytes = Buffer.from(base64, "base64");
  const dir = join(outRoot, slug);
  await mkdir(dir, { recursive: true });
  const file = join(dir, `${name}.webp`);
  await writeFile(file, bytes);
  written.push({ file: relative(resolve(root, ".."), file), width, height, kb: Math.round(bytes.length / 1024) });
  console.log(`  ${slug}/${name}.webp  ${width}x${height}  ${Math.round(bytes.length / 1024)} KB`);
}

/* ---------- actions on the demos (labels from the English catalog, the language of the case pages) ---------- */

const click = (name) => async (page) => {
  await page.getByRole("button", { name, exact: true }).first().click();
};
const acceptInvoice = async (page) => {
  await click(en["pattern.accept"])(page);
  await page.locator(".sds-toast").first().waitFor();
};
const useAddress = async (page) => {
  await click(en["address.suggestion.accept"])(page);
  await page.getByRole("button", { name: en["pattern.undo"], exact: true }).first().waitFor();
};
const keepMine = async (page) => {
  await click(en["address.suggestion.dismiss"])(page);
  await page.getByText(en["pattern.dismissed"]).first().waitFor();
};

const C1 = (story) => `demo-c1--${story}`;
const C2 = (story) => `demo-c2--${story}`;
const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };

async function captureAll(browser, baseUrl) {
  const written = [];
  const shot = (id, options) => shoot(browser, baseUrl, id, options);

  // Case 1: Invoice Exceptions (screen D4, desktop).
  console.log("Case 1: invoice-exceptions");
  {
    const slug = "invoice-exceptions";
    await save(browser, slug, "cover", await shot(C1("suggested"), { ...DESKTOP, fullPage: false }), written);
    await save(browser, slug, "d4-accepted-undo", await shot(C1("suggested"), { ...DESKTOP, fullPage: false, act: acceptInvoice }), written);
    const lowAside = await shot(C1("low-confidence"), { ...DESKTOP, selector: ".demo-invoice__aside .sds-suggestion" });
    await save(browser, slug, "d4-low-confidence", await board(browser, [{ png: lowAside, width: 380, frame: false }]), written);
    await save(browser, slug, "d4-none-amount-limit", await shot(C1("no-suggestion-amount-limit"), { ...DESKTOP, fullPage: false }), written);
    // At 1024 only the seam matters: the candidate table, and the suggestion panel now below it.
    await save(browser, slug, "d4-at-1024", await shot(C1("at-1024"), { width: 1024, height: 768, band: { from: ".demo-invoice__main > .demo-invoice__panel:nth-of-type(2)", to: ".demo-invoice__aside .sds-suggestion" } }), written);
  }

  // Case 2: Address Correction (screen M2, mobile 390).
  console.log("Case 2: address-correction");
  {
    const slug = "address-correction";
    const suggested = await shot(C2("postcode-correction"), PHONE);
    const kept = await shot(C2("postcode-correction"), { ...PHONE, act: keepMine });
    const loading = await shot(C2("loading"), PHONE);
    const low = await shot(C2("low-confidence"), PHONE);
    const pseudo = await shot(C2("postcode-correction"), { ...PHONE, locale: "pseudo" });
    // The cover shows the phone as the shopper sees it, scrolled to the suggestion: suggested, used (Undo), kept.
    const inView = { ...PHONE, scrollTo: ".demo-address__form", scrollOffset: 0 };
    const phones = [
      await shot(C2("postcode-correction"), inView),
      await shot(C2("postcode-correction"), { ...inView, act: useAddress }),
      await shot(C2("postcode-correction"), { ...inView, act: keepMine }),
    ].map((png) => ({ png, width: 390 }));
    await save(browser, slug, "cover", await board(browser, phones, { fixed: { width: 1600, height: 1000 }, gap: 56, align: "center" }), written);
    await save(browser, slug, "m2-keep-mine", await board(browser, [{ png: suggested, width: 360 }, { png: kept, width: 360 }]), written);
    await save(browser, slug, "m2-low-confidence", await board(browser, [{ png: low, width: 390 }]), written);
    await save(browser, slug, "m2-loading-vs-result", await board(browser, [{ png: loading, width: 360 }, { png: suggested, width: 360 }]), written);
    await save(browser, slug, "m2-pseudo", await board(browser, [{ png: suggested, width: 360 }, { png: pseudo, width: 360 }]), written);
  }

  // Case 3: One Pattern, Two Products (the system).
  console.log("Case 3: one-pattern-two-products");
  {
    const slug = "one-pattern-two-products";
    const desktop = await shot(C1("suggested"), { ...DESKTOP, fullPage: false });
    const phone = await shot(C2("postcode-correction"), { ...PHONE, scrollTo: ".demo-address__form", scrollOffset: 0 });
    await save(browser, slug, "cover", await board(browser, [{ png: desktop, width: 1040 }, { png: phone, width: 380 }], { fixed: { width: 1600, height: 1000 }, gap: 48, align: "center" }), written);
    // The seven states of the card variant, each rendered from real props (the low-confidence story carries a weak candidate).
    const states = [];
    for (const state of ["loading", "suggested", "lowConfidence", "accepted", "dismissed", "error", "none"]) {
      const id = state === "lowConfidence" ? "patterns-suggestion--low-confidence" : "patterns-suggestion--playground";
      states.push({ png: await shot(id, { ...DESKTOP, args: { state }, selector: ".sds-suggestion" }), width: 400, frame: false });
    }
    await save(browser, slug, "state-grid", await board(browser, states, { columns: 4, gap: 40 }), written);
    const tokens = await shot("foundations-tokens--semantic-colors", { ...DESKTOP, selector: "#storybook-root" });
    await save(browser, slug, "tokens-semantic", await board(browser, [{ png: tokens, width: 1200, frame: false }], { padding: 48 }), written);
    const card = await shot("patterns-suggestion--invoice-card", { ...DESKTOP, selector: ".sds-suggestion" });
    const inline = await shot("patterns-suggestion--address-inline", { ...DESKTOP, selector: ".sds-suggestion" });
    await save(browser, slug, "variants-card-inline", await board(browser, [{ png: card, width: 480, frame: false }, { png: inline, width: 480, frame: false }]), written);
    const enCard = await shot(C1("suggested"), { ...DESKTOP, selector: ".demo-invoice__aside .sds-suggestion" });
    const pseudoCard = await shot(C1("suggested"), { ...DESKTOP, locale: "pseudo", selector: ".demo-invoice__aside .sds-suggestion" });
    await save(browser, slug, "pseudo-before-after", await board(browser, [{ png: enCard, width: 420, frame: false }, { png: pseudoCard, width: 420, frame: false }]), written);
    const phones = [];
    for (const locale of ["es", "fr", "pt"]) phones.push({ png: await shot(C2("postcode-correction"), { ...PHONE, locale }), width: 340 });
    await save(browser, slug, "languages-es-fr-pt", await board(browser, phones), written);
    const darkDesktop = await shot(C1("suggested"), { ...DESKTOP, theme: "dark", fullPage: false });
    const darkPhone = await shot(C2("postcode-correction"), { ...PHONE, theme: "dark", scrollTo: ".demo-address__form", scrollOffset: 0 });
    await save(browser, slug, "dark-theme", await board(browser, [{ png: darkDesktop, width: 1040 }, { png: darkPhone, width: 380 }], { align: "center" }), written);
  }

  return written;
}

async function main() {
  if (!reuseBuild) await runBuild();
  if (!existsSync(join(staticDir, "index.json"))) throw new Error("storybook-static/index.json is missing; run without --reuse-build");
  let server;
  let browser;
  try {
    const started = await startStaticServer(staticDir);
    server = started.server;
    const baseUrl = started.baseUrl;
    browser = await chromium.launch({ channel: "chrome", headless: true });
    const written = await captureAll(browser, baseUrl);
    console.log(`\n${written.length} images written under ${relative(process.cwd(), outRoot) || outRoot}`);
  } finally {
    await browser?.close().catch(() => {});
    await new Promise((done) => (server ? server.close(() => done()) : done()));
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
