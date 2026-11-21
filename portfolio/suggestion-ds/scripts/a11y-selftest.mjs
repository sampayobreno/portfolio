/*
 * Negative controls for the accessibility pass: proof that the scan can fail.
 *   npm run a11y -- --self-test
 * It needs only the installed Chrome (headless, temporary profile). No Storybook build, no server.
 *
 * 1. axe, with the same tags the report uses, flags a #bbb-on-white paragraph (color-contrast) and an unnamed
 *    button (button-name), and stays quiet on a clean page.
 * 2. waitForStoryReady (the gate every story passes before it is scanned) rejects a story that reports a render
 *    phase "errored" or "aborted" or a thrown play function on Storybook's channel (the way a real play failure
 *    shows: the phase still ends at "finished"), whose root is empty, or whose error display is showing, and
 *    accepts a good one.
 */
import AxeBuilder from "@axe-core/playwright";

import { installStoryErrorWatch, waitForStoryReady } from "./a11y-layout.mjs";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/**
 * A stand-in for Storybook's iframe: the preview object, and a channel that emits what Storybook emits.
 * `events` are replayed on the channel, then the render ends at "finished", as it does for a failed play function.
 */
const page = (body, { events = [] } = {}) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>self-test</title>
<style>.sb-errordisplay{display:none}.sb-show-errordisplay .sb-errordisplay{display:block}</style>
<script>
  window.__STORYBOOK_ADDONS_CHANNEL__ = { emit() {} };
  window.__STORYBOOK_PREVIEW__ = { currentRender: { phase: "finished" } };
  for (const [name, payload] of ${JSON.stringify(events)}) window.__STORYBOOK_ADDONS_CHANNEL__.emit(name, payload);
</script>
</head>${body}</html>`;

async function withPage(browser, html, run) {
  const context = await browser.newContext();
  try {
    const p = await context.newPage();
    await installStoryErrorWatch(p);
    // A real navigation (not setContent), so the init script that records Storybook's channel runs first.
    await p.route("http://selftest.invalid/**", (route) => route.fulfill({ contentType: "text/html; charset=utf-8", body: html }));
    await p.goto("http://selftest.invalid/page.html");
    return await run(p);
  } finally {
    await context.close();
  }
}

export async function runSelfTest(browser, log = console.log) {
  const results = [];
  const check = (name, pass, detail = "") => {
    results.push({ name, pass, detail });
    log(`${pass ? "PASS" : "FAIL"} ${name}${detail ? `: ${detail}` : ""}`);
  };

  // 1. axe can fail
  const bad = await withPage(browser, page('<body><main><h1>Title</h1><p style="color:#bbb;background:#fff">Low contrast text</p><button></button></main></body>'), (p) =>
    new AxeBuilder({ page: p }).withTags(WCAG_TAGS).analyze(),
  );
  const ids = bad.violations.map((violation) => violation.id);
  check("axe flags #bbb text on white (color-contrast)", ids.includes("color-contrast"), ids.join(", "));
  check("axe flags a button with no name (button-name)", ids.includes("button-name"), ids.join(", "));

  const good = await withPage(browser, page('<body><main><h1>Title</h1><p style="color:#111;background:#fff">Readable text</p><button>Go</button></main></body>'), (p) =>
    new AxeBuilder({ page: p }).withTags(WCAG_TAGS).analyze(),
  );
  check("axe stays quiet on a clean page", good.violations.length === 0, good.violations.map((violation) => violation.id).join(", "));

  // 2. the readiness gate can fail
  const gate = (body, events) =>
    withPage(browser, page(body, { events }), (p) => waitForStoryReady(p, { settleMs: 0, timeout: 3000 }).then(() => "resolved", (error) => `rejected: ${error.message}`));
  const content = '<body><div id="storybook-root"><button>Story</button></div><div class="sb-errordisplay">oops</div></body>';
  {
    const outcome = await gate(content, [["storyRenderPhaseChanged", { newPhase: "playing" }]]);
    check("gate accepts a story that rendered and played cleanly", outcome === "resolved", outcome);
  }
  check(
    'gate rejects a play function that threw (phase "errored", final phase "finished")',
    String(await gate(content, [["storyRenderPhaseChanged", { newPhase: "errored" }], ["playFunctionThrewException", { message: "boom" }]])).startsWith("rejected"),
  );
  check('gate rejects phase "errored" alone', String(await gate(content, [["storyRenderPhaseChanged", { newPhase: "errored" }]])).startsWith("rejected"));
  check('gate rejects phase "aborted"', String(await gate(content, [["storyRenderPhaseChanged", { newPhase: "aborted" }]])).startsWith("rejected"));
  check("gate rejects storyThrewException", String(await gate(content, [["storyThrewException", { message: "render threw" }]])).startsWith("rejected"));
  check("gate rejects an empty story root", String(await gate('<body><div id="storybook-root"></div></body>', [])).startsWith("rejected"));
  check(
    "gate rejects a visible Storybook error display",
    String(await gate('<body class="sb-show-errordisplay"><div id="storybook-root"><button>Story</button></div><div class="sb-errordisplay">Error: boom</div></body>', [])).startsWith("rejected"),
  );

  return { passed: results.filter((r) => r.pass).length, failed: results.filter((r) => !r.pass).length, results };
}
