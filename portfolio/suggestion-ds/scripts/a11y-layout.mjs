/*
 * Layout, target-size, focus-ring and keyboard checks that run in the same headless Chrome as the axe pass.
 * Imported by a11y-report.mjs; exports runLayoutChecks({ browser, baseUrl, log }).
 *
 * Everything here is measured from the rendered page (bounding boxes, computed styles, document.activeElement
 * after real keyboard presses). Nothing is estimated. What a person would judge (screen reader announcements,
 * whether a walk-through feels logical) is NOT covered here; see docs/manual-checklist.md.
 */

const LOCALES = ["en", "es", "fr", "pt", "pseudo"];

/** Largest shift of the content below the suggestion, loading to suggested, that still counts as "no jump". */
const SLOT_SHIFT_BUDGET_PX = 4;

const C1 = "demo-c1--suggested";
const C2 = "demo-c2--postcode-correction";

function storyUrl(baseUrl, id, { locale = "en", theme = "light" } = {}) {
  return `${baseUrl}/iframe.html?id=${id}&viewMode=story&globals=theme:${theme};locale:${locale}`;
}

export const SETTLE_MS = 1300; // the demos simulate a 600 ms lookup; give every story time to settle

/**
 * Call before `page.goto`. Records every failure Storybook reports on its channel while the story renders:
 * a render phase of "errored" or "aborted", and playFunctionThrewException, storyThrewException, storyErrored and
 * storyMissing. It has to be a recording, not a look at the final state: when a play function throws, the render
 * phase goes through "errored" and still ends at "finished", with the story drawn as it was.
 */
export async function installStoryErrorWatch(page) {
  await page.addInitScript(() => {
    window.__sdsStoryProblems = [];
    const note = (name, payload) => {
      const text = payload && typeof payload === "object" ? (payload.message ?? payload.error?.message ?? payload.newPhase ?? "") : String(payload ?? "");
      if (name === "storyRenderPhaseChanged") {
        if (payload && (payload.newPhase === "errored" || payload.newPhase === "aborted")) window.__sdsStoryProblems.push(`render phase "${payload.newPhase}"`);
      } else if (["playFunctionThrewException", "storyThrewException", "storyErrored", "storyMissing"].includes(name)) {
        window.__sdsStoryProblems.push(`${name}: ${text}`.slice(0, 200));
      }
    };
    let channel;
    Object.defineProperty(window, "__STORYBOOK_ADDONS_CHANNEL__", {
      configurable: true,
      get: () => channel,
      set: (value) => {
        channel = value;
        if (value && typeof value.emit === "function") {
          const emit = value.emit.bind(value);
          value.emit = (name, ...args) => {
            try {
              note(name, args[0]);
            } catch {
              /* never break the story because of the watch */
            }
            return emit(name, ...args);
          };
        }
      },
    });
  });
}

/**
 * Waits until Storybook has rendered the story and run its play function, lets fonts and the simulated lookups
 * settle, and then makes sure what is on screen is the story and not a failure. It throws when the story or its
 * play function reported an error (see installStoryErrorWatch, which must have been called before navigation),
 * when the story root is empty, and when Storybook's error display is showing, so a broken story can never be
 * scanned and reported as clean.
 */
export async function waitForStoryReady(page, { settleMs = SETTLE_MS, timeout = 20_000 } = {}) {
  await page.waitForFunction(
    () => ["completed", "played", "finished", "errored", "aborted"].includes(window.__STORYBOOK_PREVIEW__?.currentRender?.phase),
    undefined,
    { timeout },
  );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(settleMs);
  const shown = await page.evaluate(() => {
    const root = document.querySelector("#storybook-root");
    const errorDisplay = document.querySelector(".sb-errordisplay");
    const errorVisible =
      document.body.classList.contains("sb-show-errordisplay") ||
      Boolean(errorDisplay && getComputedStyle(errorDisplay).display !== "none" && errorDisplay.getClientRects().length > 0);
    return {
      problems: window.__sdsStoryProblems ?? null,
      hasContent: Boolean(root && root.children.length > 0),
      errorVisible,
      errorText: errorVisible ? (errorDisplay?.textContent ?? "").trim().slice(0, 160) : "",
    };
  });
  if (shown.problems === null) throw new Error("installStoryErrorWatch(page) was not called before navigation");
  if (shown.problems.length > 0) throw new Error(`the story reported a failure: ${[...new Set(shown.problems)].join("; ")}`);
  if (shown.errorVisible) throw new Error(`Storybook's error display is showing: ${shown.errorText}`);
  if (!shown.hasContent) throw new Error("the story root (#storybook-root) is empty");
}

async function openStory(browser, baseUrl, id, { width, height = 900, locale = "en", theme = "light" }) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce", colorScheme: theme });
  try {
    const page = await context.newPage();
    await installStoryErrorWatch(page);
    await page.goto(storyUrl(baseUrl, id, { locale, theme }), { waitUntil: "load" });
    await waitForStoryReady(page);
    return { page, close: () => context.close() };
  } catch (error) {
    await context.close().catch(() => {});
    throw new Error(`${id}: ${error instanceof Error ? error.message : error}`);
  }
}

/* ---------- in-page measurement helpers (serialised into the page) ---------- */

const measureOverflow = () => {
  const doc = document.documentElement;
  const root = document.querySelector(".demo-address, .demo-invoice");
  const offenders = [];
  for (const el of document.querySelectorAll("#storybook-root *")) {
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;
    if (rect.right > doc.clientWidth + 1 || rect.left < -1) {
      // An element inside its own scrolling region is clipped on purpose; report only the ones that are not.
      let clippedByAncestor = false;
      for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
        const overflowX = getComputedStyle(node).overflowX;
        if (overflowX !== "visible" && node.getBoundingClientRect().right <= doc.clientWidth + 1) {
          clippedByAncestor = true;
          break;
        }
      }
      if (!clippedByAncestor) offenders.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0] ?? ""}`);
    }
  }
  return {
    documentScrollWidth: doc.scrollWidth,
    documentClientWidth: doc.clientWidth,
    rootScrollWidth: root?.scrollWidth ?? null,
    rootClientWidth: root?.clientWidth ?? null,
    offenders: offenders.slice(0, 6),
  };
};

const measureClipping = () => {
  const results = [];
  const check = (el, kind) => {
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;
    const doc = document.documentElement;
    // The visible box a nowrap tag must stay inside: its nearest positioned/clipping container or the viewport.
    const container = el.closest(".sds-suggestion__evidence-item, .sds-suggestion, th, td") ?? el.parentElement;
    const containerRect = container.getBoundingClientRect();
    const style = getComputedStyle(el);
    const textClipped = el.scrollWidth > el.clientWidth + 1 && style.overflowX !== "visible";
    const spillsContainer = rect.right > containerRect.right + 1;
    const spillsViewport = rect.right > doc.clientWidth + 1;
    if (textClipped || spillsContainer || spillsViewport) {
      results.push({
        kind,
        text: (el.textContent ?? "").trim().slice(0, 40),
        textClipped,
        spillsContainer,
        spillsViewport,
        width: Math.round(rect.width),
      });
    }
  };
  for (const el of document.querySelectorAll(".sds-suggestion__evidence-tag")) check(el, "evidence-tag");
  for (const el of document.querySelectorAll("th")) check(el, "table-header");
  const checked = document.querySelectorAll(".sds-suggestion__evidence-tag, th").length;
  return { checked, problems: results };
};

const collectTargets = () => {
  const selector = [
    "a[href]",
    "button",
    "input:not([type=hidden])",
    "select",
    "textarea",
    "[role=button]",
    "[role=checkbox]",
    "[role=radio]",
    "[role=switch]",
    '[tabindex]:not([tabindex="-1"])',
  ].join(",");
  const out = [];
  const seen = new Set();
  for (const el of document.querySelectorAll(selector)) {
    if (el.closest("[inert], [hidden]") || el.hasAttribute("disabled")) continue;
    let target = el;
    // A visually hidden native checkbox/radio is activated through its label row: that row is the target.
    if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) {
      target = el.closest("label") ?? el;
    } else if (el.closest(".sds-field__control")) {
      // A text field or select sits inside a bordered control box. The box is the visible field, and
      // TextField forwards a press anywhere in it to the input, so the box is the target.
      target = el.closest(".sds-field__control");
    }
    if (seen.has(target)) continue;
    seen.add(target);
    const rect = target.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    const style = getComputedStyle(target);
    if (style.visibility === "hidden" || style.display === "none") continue;
    const label = (el.getAttribute("aria-label") ?? el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40) || el.tagName.toLowerCase();
    out.push({
      element: `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}`,
      label,
      width: Math.round(rect.width * 10) / 10,
      height: Math.round(rect.height * 10) / 10,
    });
  }
  return out;
};

/** Press Tab through the page and describe the focus indicator at every stop. */
async function focusWalk(page, maxStops = 40) {
  const stops = [];
  const first = await page.evaluate(() => {
    document.activeElement?.blur?.();
    return null;
  });
  void first;
  for (let i = 0; i < maxStops; i += 1) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return { body: true };
      // Where the indicator is drawn: the element itself, or the control box around a text field or select
      // (:focus-within), or the box drawn next to a visually hidden checkbox or radio.
      const hasRing = (node) => {
        if (!node) return false;
        const cs = getComputedStyle(node);
        return (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== "none";
      };
      const candidates = [el, el.closest(".sds-field__control"), el.nextElementSibling?.matches?.(".sds-choice__box") ? el.nextElementSibling : null];
      const indicator = candidates.find(hasRing) ?? el;
      const style = getComputedStyle(indicator);
      const rect = indicator.getBoundingClientRect();
      const toRgba = (css) => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = css;
        ctx.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
        return { r, g, b, a: a / 255 };
      };
      const over = (top, bottom) => ({
        r: top.r * top.a + bottom.r * (1 - top.a),
        g: top.g * top.a + bottom.g * (1 - top.a),
        b: top.b * top.a + bottom.b * (1 - top.a),
        a: 1,
      });
      // Effective background: composite ancestors' backgrounds over white.
      const chain = [];
      // An offset ring is drawn on the surface around the element, so start from its parent.
      const offset = parseFloat(style.outlineOffset) || 0;
      for (let node = offset > 0 ? indicator.parentElement : indicator; node; node = node.parentElement) chain.push(toRgba(getComputedStyle(node).backgroundColor));
      let background = { r: 255, g: 255, b: 255, a: 1 };
      for (const layer of chain.reverse()) if (layer.a > 0) background = over(layer, background);
      const lum = ({ r, g, b }) => {
        const f = (v) => {
          const s = v / 255;
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
      };
      const ratio = (a, b) => {
        const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
        return (hi + 0.05) / (lo + 0.05);
      };
      const outlineWidth = parseFloat(style.outlineWidth) || 0;
      const hasOutline = style.outlineStyle !== "none" && outlineWidth > 0;
      let outlineContrast = null;
      if (hasOutline) {
        const colour = toRgba(style.outlineColor);
        outlineContrast = Math.round(ratio(over(colour, background), background) * 100) / 100;
      }
      const hasShadow = style.boxShadow !== "none";
      const insideViewport = rect.top >= 0 && rect.left >= 0 && rect.bottom <= window.innerHeight && rect.right <= window.innerWidth;
      const name = (el.getAttribute("aria-label") ?? el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40) || el.tagName.toLowerCase();
      return {
        body: false,
        element: `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}`,
        name,
        focusVisible: el.matches(":focus-visible"),
        indicatorOn: indicator === el ? "element" : indicator.className.split(" ")[0],
        outlineStyle: style.outlineStyle,
        outlineWidth,
        outlineOffset: style.outlineOffset,
        outlineContrast,
        boxShadow: hasShadow ? style.boxShadow.slice(0, 80) : "none",
        hasIndicator: hasOutline || hasShadow,
        insideViewport,
        key: `${el.tagName}|${el.id}|${Math.round(el.getBoundingClientRect().x)}|${Math.round(el.getBoundingClientRect().y)}`,
      };
    });
    if (info.body) {
      stops.push({ wrapped: true });
      break;
    }
    if (stops.length && stops[0].key === info.key) break;
    stops.push(info);
  }
  return stops;
}

/**
 * Height of the C2 suggestion slot while it loads and once the result is in, for the same address (the story's
 * own `initial`), per width and locale. The loading height is read as soon as the placeholder is on screen,
 * before the simulated 600 ms lookup answers.
 */
export async function measureSlotHeights({ browser, baseUrl, stories = ["demo-c2--postcode-correction"], widths = [390, 320], locales = LOCALES }) {
  const rows = [];
  const measureSlot = (page) =>
    page.evaluate(() => {
      const slot = document.querySelector(".demo-address__slot");
      const form = document.querySelector(".demo-address__form");
      const slotRect = slot?.getBoundingClientRect();
      const next = slot?.nextElementSibling ?? form?.lastElementChild;
      return { slotHeight: slotRect ? Math.round(slotRect.height * 10) / 10 : null, nextTop: next ? Math.round(next.getBoundingClientRect().top * 10) / 10 : null };
    });
  for (const story of stories) {
    for (const width of widths) {
      for (const locale of locales) {
        const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: "reduce", colorScheme: "light" });
        const page = await context.newPage();
        try {
          await installStoryErrorWatch(page);
          await page.goto(storyUrl(baseUrl, story, { locale }), { waitUntil: "load" });
          await page.waitForSelector('.demo-address__slot .sds-suggestion[aria-busy="true"]', { timeout: 10_000 });
          await page.evaluate(() => document.fonts.ready);
          const loadingBox = await measureSlot(page);
          await page.waitForSelector('.demo-address__slot .sds-suggestion:not([aria-busy])', { timeout: 10_000 });
          await page.waitForTimeout(300);
          const resultBox = await measureSlot(page);
          rows.push({
            story,
            width,
            locale,
            loadingHeight: loadingBox.slotHeight,
            resultHeight: resultBox.slotHeight,
            delta: loadingBox.slotHeight !== null && resultBox.slotHeight !== null ? Math.round((resultBox.slotHeight - loadingBox.slotHeight) * 10) / 10 : null,
            contentBelowShiftsBy: loadingBox.nextTop !== null && resultBox.nextTop !== null ? Math.round((resultBox.nextTop - loadingBox.nextTop) * 10) / 10 : null,
          });
        } finally {
          await context.close();
        }
      }
    }
  }
  return rows;
}

/* ---------- the checks ---------- */

export async function runLayoutChecks({ browser, baseUrl, log = () => {} }) {
  const checks = [];
  const record = (check) => {
    checks.push(check);
    log(`${check.pass ? "PASS" : "FAIL"} ${check.id}: ${check.summary}`);
  };

  /* 1. C1 columns by bounding boxes. */
  const columnResults = {};
  for (const width of [1440, 1024]) {
    const { page, close } = await openStory(browser, baseUrl, C1, { width });
    try {
      const boxes = await page.evaluate(() => {
        const rect = (selector) => {
          const el = document.querySelector(selector);
          const r = el?.getBoundingClientRect();
          return r ? { x: r.x, y: r.y, right: r.right, bottom: r.bottom, width: r.width } : null;
        };
        return { main: rect(".demo-invoice__main"), aside: rect(".demo-invoice__aside") };
      });
      const twoColumns = Boolean(boxes.main && boxes.aside && boxes.aside.x >= boxes.main.right - 1);
      const oneColumn = Boolean(boxes.main && boxes.aside && boxes.aside.y >= boxes.main.bottom - 1 && Math.abs(boxes.aside.x - boxes.main.x) < 2);
      const overflow = await page.evaluate(measureOverflow);
      columnResults[width] = { boxes, twoColumns, oneColumn, overflow };
    } finally {
      await close();
    }
  }
  record({
    id: "C1-columns-1440",
    pass: columnResults[1440].twoColumns,
    summary: `aside right of main: ${columnResults[1440].twoColumns} (main right edge ${Math.round(columnResults[1440].boxes.main?.right ?? 0)}px, aside left edge ${Math.round(columnResults[1440].boxes.aside?.x ?? 0)}px)`,
    data: columnResults[1440].boxes,
  });
  record({
    id: "C1-columns-1024",
    pass: columnResults[1024].oneColumn,
    summary: `aside below main, same left edge: ${columnResults[1024].oneColumn} (main bottom ${Math.round(columnResults[1024].boxes.main?.bottom ?? 0)}px, aside top ${Math.round(columnResults[1024].boxes.aside?.y ?? 0)}px)`,
    data: columnResults[1024].boxes,
  });
  for (const width of [1440, 1024]) {
    const o = columnResults[width].overflow;
    record({
      id: `C1-overflow-${width}`,
      pass: o.documentScrollWidth <= o.documentClientWidth && (o.rootScrollWidth ?? 0) <= (o.rootClientWidth ?? 0) && o.offenders.length === 0,
      summary: `document ${o.documentScrollWidth}/${o.documentClientWidth}, demo root ${o.rootScrollWidth}/${o.rootClientWidth}, unclipped offenders ${o.offenders.length}`,
      data: o,
    });
  }

  /* 2. C2 overflow and clipping at 390 and 320, five locales, several states. */
  const c2States = [
    "demo-c2--postcode-correction",
    "demo-c2--low-confidence",
    "demo-c2--accent-only",
    "demo-c2--lookup-failed",
    "demo-c2--loading",
  ];
  const overflowRows = [];
  const clippingRows = [];
  for (const width of [390, 320]) {
    for (const locale of LOCALES) {
      for (const state of c2States) {
        const { page, close } = await openStory(browser, baseUrl, state, { width, height: 844, locale });
        try {
          const overflow = await page.evaluate(measureOverflow);
          const clipping = await page.evaluate(measureClipping);
          overflowRows.push({ width, locale, state, ...overflow });
          clippingRows.push({ width, locale, state, ...clipping });
        } finally {
          await close();
        }
      }
    }
  }
  const overflowFails = overflowRows.filter(
    (row) => row.documentScrollWidth > row.documentClientWidth || (row.rootScrollWidth ?? 0) > (row.rootClientWidth ?? 0) || row.offenders.length > 0,
  );
  record({
    id: "C2-no-horizontal-overflow",
    pass: overflowFails.length === 0,
    summary: `${overflowRows.length} combinations (2 widths x ${LOCALES.length} locales x ${c2States.length} states), ${overflowFails.length} with overflow`,
    data: { failures: overflowFails },
  });
  const clipFails = clippingRows.filter((row) => row.problems.length > 0);
  record({
    id: "C2-no-clipped-evidence-tags",
    pass: clipFails.length === 0,
    summary: `${clippingRows.length} combinations, ${clippingRows.reduce((n, row) => n + row.checked, 0)} tags/headers measured, ${clipFails.length} combinations with clipped or spilling text`,
    data: { failures: clipFails },
  });

  /* 3. C1 clipping (evidence tags and table headers) at 1440 and 1024, five locales. */
  const c1ClipRows = [];
  for (const width of [1440, 1024]) {
    for (const locale of LOCALES) {
      for (const state of ["demo-c1--suggested", "demo-c1--low-confidence"]) {
        const { page, close } = await openStory(browser, baseUrl, state, { width, locale });
        try {
          c1ClipRows.push({ width, locale, state, ...(await page.evaluate(measureClipping)), overflow: await page.evaluate(measureOverflow) });
        } finally {
          await close();
        }
      }
    }
  }
  const c1ClipFails = c1ClipRows.filter(
    (row) => row.problems.length > 0 || row.overflow.documentScrollWidth > row.overflow.documentClientWidth || row.overflow.offenders.length > 0,
  );
  record({
    id: "C1-no-clipped-text-or-overflow",
    pass: c1ClipFails.length === 0,
    summary: `${c1ClipRows.length} combinations (2 widths x ${LOCALES.length} locales x 2 states), ${c1ClipFails.length} with clipped text or overflow`,
    data: { failures: c1ClipFails },
  });

  /* 4. C2 suggestion slot height, loading vs result (the placeholder must reserve the result's room). */
  const slotRows = await measureSlotHeights({
    browser,
    baseUrl,
    stories: ["demo-c2--postcode-correction", "demo-c2--accent-only", "demo-c2--low-confidence"],
  });
  const suggestedRows = slotRows.filter((row) => row.story !== "demo-c2--low-confidence");
  const lowRows = slotRows.filter((row) => row.story === "demo-c2--low-confidence");
  const worst = suggestedRows.reduce((max, row) => Math.max(max, Math.abs(row.delta ?? 0)), 0);
  const range = (rows) => `${Math.min(...rows.map((r) => r.delta ?? 0))} to ${Math.max(...rows.map((r) => r.delta ?? 0))}px`;
  record({
    id: "C2-slot-height-change",
    // Loading to suggested must not move the content below by more than a few px. Loading to none or error
    // collapses upward and is not part of this check. Low confidence adds a warning box and a confirmation
    // the placeholder cannot know about, so it is recorded, not asserted.
    pass: worst <= SLOT_SHIFT_BUDGET_PX,
    summary: `loading to suggested (postcode correction and accent only), ${suggestedRows.length} combinations (2 stories x 2 widths x ${LOCALES.length} locales): largest shift ${worst}px (budget ${SLOT_SHIFT_BUDGET_PX}px). Loading to low confidence (not asserted, adds a warning box and a confirmation): ${range(lowRows)}`,
    data: { budgetPx: SLOT_SHIFT_BUDGET_PX, suggested: suggestedRows, lowConfidence: lowRows },
  });

  /* 5. Target sizes. */
  const targetSets = [];
  {
    const { page, close } = await openStory(browser, baseUrl, C2, { width: 390, height: 844 });
    try {
      const suggested = await page.evaluate(collectTargets);
      targetSets.push({ screen: "C2 @390 (suggestion shown)", min: 44, targets: suggested });
      await page.getByRole("button", { name: "Use suggestion" }).click();
      await page.waitForTimeout(400);
      targetSets.push({ screen: "C2 @390 (after Use suggestion: in-place Undo)", min: 44, targets: await page.evaluate(collectTargets) });
    } finally {
      await close();
    }
  }
  {
    const { page, close } = await openStory(browser, baseUrl, C1, { width: 1440 });
    try {
      targetSets.push({ screen: "C1 @1440 (suggestion shown)", min: 24, targets: await page.evaluate(collectTargets) });
      await page.getByRole("button", { name: "Accept", exact: true }).click();
      await page.waitForTimeout(400);
      targetSets.push({ screen: "C1 @1440 (after Accept: toast and undo)", min: 24, targets: await page.evaluate(collectTargets) });
    } finally {
      await close();
    }
  }
  for (const set of targetSets) {
    const small = set.targets.filter((target) => target.width < set.min || target.height < set.min);
    record({
      id: `targets-${set.screen.split(" (")[0].replace(/\s+/g, "")}-${set.screen.includes("after") ? "after" : "initial"}`,
      pass: small.length === 0 && set.targets.length > 0,
      summary: `${set.screen}: ${set.targets.length} interactive targets, minimum required ${set.min}x${set.min}, ${small.length} smaller`,
      data: { min: set.min, count: set.targets.length, smallest: [...set.targets].sort((a, b) => Math.min(a.width, a.height) - Math.min(b.width, b.height)).slice(0, 3), failures: small },
    });
  }

  /* 6. Focus indicators on real Tab presses. */
  for (const [screen, id, width] of [
    ["C2 @390", C2, 390],
    ["C1 @1440", C1, 1440],
  ]) {
    for (const theme of ["light", "dark"]) {
      const { page, close } = await openStory(browser, baseUrl, id, { width, height: 844, theme });
      try {
        const stops = (await focusWalk(page)).filter((stop) => !stop.wrapped);
        const failures = stops.filter((stop) => !stop.hasIndicator || !stop.focusVisible || !stop.insideViewport || (stop.outlineContrast !== null && stop.outlineContrast < 3));
        record({
          id: `focus-${screen.split(" ")[0]}-${theme}`,
          pass: stops.length > 0 && failures.length === 0,
          summary: `${screen} ${theme}: ${stops.length} Tab stops, ${failures.length} without a visible, in-viewport indicator or with outline contrast under 3:1 (lowest outline contrast ${Math.min(...stops.map((s) => s.outlineContrast ?? Infinity))})`,
          data: { stops: stops.map(({ key, body, wrapped, ...rest }) => rest), failures: failures.map(({ key, ...rest }) => rest) },
        });
      } finally {
        await close();
      }
    }
  }

  /* 7. Toast (C1, Accept): the live region exists before the toast, announces it, and outlives the 8 s default. */
  {
    const { page, close } = await openStory(browser, baseUrl, C1, { width: 1440 });
    try {
      const region = () =>
        page.evaluate(() => {
          const node = document.querySelector(".sds-toast-region");
          if (!node) return null;
          return {
            live: node.getAttribute("aria-live"),
            toasts: node.querySelectorAll(".sds-toast").length,
            text: (node.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 120),
            buttons: [...node.querySelectorAll("button")].map((b) => (b.textContent || b.getAttribute("aria-label") || "").trim()),
          };
        });
      const before = await region();
      await page.getByRole("button", { name: "Accept", exact: true }).click();
      await page.waitForTimeout(400);
      const after = await region();
      await page.waitForTimeout(9000);
      const later = await region();
      const hasUndo = Boolean(after?.buttons.some((label) => /^undo$/i.test(label)));
      record({
        id: "toast-live-region-and-duration",
        pass: Boolean(before && before.live === "polite" && before.toasts === 0 && after && after.toasts > 0 && hasUndo && later && later.toasts > 0),
        summary: `C1 Accept: live region present before the toast (aria-live=${before?.live}, ${before?.toasts} toasts); after Accept it holds ${after?.toasts} toast with buttons [${after?.buttons.join(", ")}]; 9.4 s later ${later?.toasts} toast(s) still there (default 8 s, 20 s with Undo)`,
        data: { before, after, after9400ms: later },
      });
    } catch (error) {
      record({ id: "toast-live-region-and-duration", pass: false, summary: `check could not run: ${String(error).split("\n")[0]}`, data: { error: String(error).slice(0, 400) } });
    } finally {
      await close();
    }
  }

  /* 8. Dialog: focus moves in, Tab/Shift+Tab stay inside, Escape closes, focus returns to the opener. */
  for (const [id, label, opener] of [
    ["components-dialog--default", "dialog", "Add note"],
    ["components-dialog--destructive", "alertdialog", null],
  ]) {
    const { page, close } = await openStory(browser, baseUrl, id, { width: 1024 });
    try {
      const openerButton = opener ? page.getByRole("button", { name: opener }) : page.locator("#storybook-root button").first();
      const openerLabel = (await openerButton.textContent())?.trim() ?? "";
      // The stories open the dialog in their play function. Close it first (Escape) so the check below
      // starts from the same place a person would: dialog closed, focus on the opener.
      if (await page.locator("[role=dialog], [role=alertdialog]").count()) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(400);
      }
      await openerButton.focus();
      await openerButton.click();
      await page.waitForTimeout(300);
      const role = label;
      const inDialog = () => page.evaluate((r) => Boolean(document.activeElement?.closest(`[role=${r}]`)), role);
      const focusInAtOpen = await inDialog();
      let trapped = true;
      for (let i = 0; i < 8; i += 1) {
        await page.keyboard.press("Tab");
        if (!(await inDialog())) trapped = false;
      }
      for (let i = 0; i < 8; i += 1) {
        await page.keyboard.press("Shift+Tab");
        if (!(await inDialog())) trapped = false;
      }
      await page.keyboard.press("Escape");
      await page.waitForTimeout(300);
      const closed = await page.evaluate((r) => !document.querySelector(`[role=${r}]`), role);
      const focusReturned = await page.evaluate((text) => (document.activeElement?.textContent ?? "").trim() === text, openerLabel);
      record({
        id: `dialog-keyboard-${label}`,
        pass: focusInAtOpen && trapped && closed && focusReturned,
        summary: `${label}: focus inside on open ${focusInAtOpen}; 16 Tab/Shift+Tab presses stay inside ${trapped}; Escape closes ${closed}; focus back on "${openerLabel}" ${focusReturned}`,
        data: { focusInAtOpen, trapped, closed, focusReturned, opener: openerLabel },
      });
    } catch (error) {
      record({ id: `dialog-keyboard-${label}`, pass: false, summary: `check could not run: ${String(error).split("\n")[0]}`, data: { error: String(error).slice(0, 400) } });
    } finally {
      await close();
    }
  }

  /* 9. Dialog with long content: the story opens it in its play function; the panel must start at the top. */
  {
    let opened;
    try {
      opened = await openStory(browser, baseUrl, "components-dialog--long-content", { width: 1024, height: 700 });
      const state = await opened.page.evaluate(() => {
        const panel = document.querySelector("[role=dialog]");
        const title = panel?.querySelector(".sds-dialog__title");
        const panelRect = panel?.getBoundingClientRect();
        const titleRect = title?.getBoundingClientRect();
        return {
          panelScrolls: Boolean(panel && panel.scrollHeight > panel.clientHeight + 1),
          scrollTop: panel?.scrollTop ?? null,
          focusOnPanel: document.activeElement === panel,
          focusedElement: document.activeElement?.tagName.toLowerCase() ?? null,
          titleVisible: Boolean(panelRect && titleRect && titleRect.top >= panelRect.top && titleRect.bottom <= panelRect.bottom),
        };
      });
      await opened.page.keyboard.press("Tab");
      const afterTab = await opened.page.evaluate(() => ({ inside: Boolean(document.activeElement?.closest("[role=dialog]")), onPanel: document.activeElement === document.querySelector("[role=dialog]") }));
      record({
        id: "dialog-long-content-initial-focus",
        pass: state.panelScrolls && state.focusOnPanel && state.scrollTop === 0 && state.titleVisible && afterTab.inside && !afterTab.onPanel,
        summary: `long content (panel scrolls: ${state.panelScrolls}): focus starts on the dialog itself ${state.focusOnPanel}, scrollTop ${state.scrollTop}, title in view ${state.titleVisible}; one Tab moves focus to a control inside it ${afterTab.inside && !afterTab.onPanel}`,
        data: { state, afterTab },
      });
    } catch (error) {
      record({ id: "dialog-long-content-initial-focus", pass: false, summary: `check could not run: ${String(error).split("\n")[0]}`, data: { error: String(error).slice(0, 400) } });
    } finally {
      await opened?.close();
    }
  }

  const failed = checks.filter((check) => !check.pass && !check.informational);
  return {
    note: "Measured in headless Chrome by scripts/a11y-layout.mjs. Automated keyboard assertions here do not replace the human keyboard and screen reader walk-throughs in docs/manual-checklist.md.",
    summary: { total: checks.length, passed: checks.length - failed.length, failed: failed.length },
    checks,
  };
}
