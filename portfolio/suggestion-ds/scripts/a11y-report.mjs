#!/usr/bin/env node
/*
 * Automated accessibility report for every Storybook story.
 *
 *   npm run a11y                  build Storybook, run axe + layout checks, write docs/a11y-report.json
 *   npm run a11y -- --reuse-build skip the Storybook build and use the existing storybook-static/
 *   npm run a11y -- --no-layout   axe only
 *   npm run a11y -- --self-test   negative controls: prove axe and the readiness gate can fail (no build needed)
 *   npm run a11y -- --only=<regex> audit only the stories whose id matches (prints a summary, writes no report)
 *   npm run a11y -- --layout-only run only the layout checks and merge them into the existing report (fast loop)
 *   npm run a11y -- --save-baseline  also store this run as the "first run" baseline (docs/a11y-baseline.json)
 *
 * How it runs (nothing here touches your screen or your browser profile):
 *   - a tiny static file server on 127.0.0.1 and an ephemeral port serves storybook-static/;
 *   - Playwright launches the installed Google Chrome (channel "chrome") HEADLESS with Playwright's own
 *     fresh temporary profile (never the user's profile, never headed);
 *   - the server and the browser are always closed in `finally`.
 *
 * Every story is opened in its iframe (`iframe.html?id=...&viewMode=story`) in the light and the dark
 * theme, and checked with axe-core for WCAG 2.0/2.1/2.2 A and AA, colour contrast included. Motion is
 * reduced so that contrast is measured on settled colours, not mid-transition.
 */
import { spawn } from "node:child_process";
import { createReadStream, existsSync } from "node:fs";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";

import { SETTLE_MS, installStoryErrorWatch, runLayoutChecks, waitForStoryReady } from "./a11y-layout.mjs";
import { runSelfTest } from "./a11y-selftest.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const staticDir = join(root, "storybook-static");
const docsDir = join(root, "docs");
const reportPath = join(docsDir, "a11y-report.json");
const baselinePath = join(docsDir, "a11y-baseline.json");

const args = new Set(process.argv.slice(2));
const reuseBuild = args.has("--reuse-build");
const withLayout = !args.has("--no-layout");
const saveBaseline = args.has("--save-baseline");
const layoutOnly = args.has("--layout-only");
const selfTest = args.has("--self-test");
const only = process.argv.slice(2).find((arg) => arg.startsWith("--only="))?.slice("--only=".length);

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const THEMES = ["light", "dark"];
const CONCURRENCY = 4;
// Playwright's real mouse applies :hover, so these stories are also audited with each control hovered in turn.
const HOVER_STORIES = new Set([
  "components-button--variants",
  "components-textfield--default",
  "components-select--default",
  "components-checkbox--default",
  "components-radio--group",
  "components-datatable--selectable",
  "components-datatable--expandable-rows",
  "patterns-suggestion--invoice-card",
  "patterns-suggestion--address-inline",
  "demo-c1--suggested",
  "demo-c2--postcode-correction",
]);
const HOVER_TARGETS = 'a[href], button:not(:disabled), input:not([type=hidden]):not(:disabled), select:not(:disabled), textarea:not(:disabled), [role=button], summary, label';

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".map": "application/json",
};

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

function startStaticServer() {
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? "/", "http://127.0.0.1");
      let relative = normalize(decodeURIComponent(url.pathname)).replace(/^([/\\])+/, "");
      if (relative === "") relative = "index.html";
      const file = resolve(staticDir, relative);
      if (file !== staticDir && !file.startsWith(staticDir + sep)) {
        response.writeHead(403).end("Forbidden");
        return;
      }
      const info = await stat(file);
      const target = info.isDirectory() ? join(file, "index.html") : file;
      response.writeHead(200, { "content-type": MIME[extname(target)] ?? "application/octet-stream", "cache-control": "no-store" });
      createReadStream(target).pipe(response);
    } catch {
      response.writeHead(404).end("Not found");
    }
  });
  return new Promise((resolveServer, rejectServer) => {
    server.once("error", rejectServer);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolveServer({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

function toRun(entry, theme, state, result) {
  return {
    story: entry.id,
    title: `${entry.title} / ${entry.name}`,
    theme,
    state,
    violations: result.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      nodes: violation.nodes.length,
      targets: violation.nodes.slice(0, 4).map((node) => node.target.join(" ")),
      help: violation.help,
    })),
    incomplete: result.incomplete.map((item) => ({
      id: item.id,
      nodes: item.nodes.length,
      targets: item.nodes.slice(0, 3).map((node) => node.target.join(" ")),
      reason: item.nodes[0]?.any?.[0]?.message ?? item.nodes[0]?.all?.[0]?.message ?? null,
    })),
    passes: result.passes.length,
    axeVersion: result.testEngine.version,
  };
}

/** Runs axe on the story at rest and, for the listed stories, once per control while it is really hovered. */
async function auditStory(browser, baseUrl, entry, theme) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce", colorScheme: theme });
  const page = await context.newPage();
  const runs = [];
  try {
    const url = `${baseUrl}/iframe.html?id=${encodeURIComponent(entry.id)}&viewMode=story&globals=theme:${theme}`;
    await installStoryErrorWatch(page);
    await page.goto(url, { waitUntil: "load" });
    await waitForStoryReady(page);
    runs.push(toRun(entry, theme, "rest", await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()));

    if (HOVER_STORIES.has(entry.id)) {
      const count = await page.evaluate((selector) => {
        let n = 0;
        for (const el of document.querySelectorAll(`#storybook-root ${selector.split(", ").join(", #storybook-root ")}`)) {
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0 && getComputedStyle(el).visibility !== "hidden") el.setAttribute("data-a11y-hover", String(n++));
        }
        return n;
      }, HOVER_TARGETS);
      const merged = new Map();
      let hovered = 0;
      let last = null;
      for (let i = 0; i < Math.min(count, 14); i += 1) {
        await page.hover(`[data-a11y-hover="${i}"]`, { timeout: 3000 }).catch(() => {});
        await page.waitForTimeout(80);
        hovered += 1;
        const hoverRun = toRun(entry, theme, "hover", await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze());
        last = hoverRun;
        for (const violation of hoverRun.violations) {
          const known = merged.get(violation.id);
          if (known) {
            known.nodes += violation.nodes;
            known.targets.push(...violation.targets.filter((t) => !known.targets.includes(t)));
          } else merged.set(violation.id, { ...violation });
        }
      }
      if (last) runs.push({ ...last, violations: [...merged.values()], hoveredControls: hovered });
    }
    return runs;
  } catch (error) {
    return [{ story: entry.id, title: `${entry.title} / ${entry.name}`, theme, state: "rest", error: String(error), violations: [], incomplete: [], passes: 0 }];
  } finally {
    await context.close();
  }
}

/** Runs `worker` over `items` with a small pool and returns the results in input order. */
async function pool(items, size, worker) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await worker(items[i]);
      }
    }),
  );
  return results;
}

function summarise(runs) {
  const byRule = {};
  const byImpact = {};
  let violationInstances = 0;
  let nodes = 0;
  let incompleteInstances = 0;
  const keys = new Set();
  for (const run of runs) {
    for (const violation of run.violations) {
      violationInstances += 1;
      nodes += violation.nodes;
      keys.add(`${run.story}|${run.theme}|${run.state ?? "rest"}|${violation.id}`);
      byRule[violation.id] ??= { storyRuns: 0, nodes: 0, impact: violation.impact };
      byRule[violation.id].storyRuns += 1;
      byRule[violation.id].nodes += violation.nodes;
      byImpact[violation.impact ?? "unknown"] = (byImpact[violation.impact ?? "unknown"] ?? 0) + 1;
    }
    incompleteInstances += run.incomplete.length;
  }
  return {
    storyRuns: runs.length,
    runsWithErrors: runs.filter((run) => run.error).length,
    runsWithViolations: runs.filter((run) => run.violations.length > 0).length,
    violationInstances,
    nodes,
    incompleteInstances,
    byRule,
    byImpact,
    _keys: [...keys],
  };
}

async function runSelfTestMode() {
  let browser;
  try {
    browser = await chromium.launch({ channel: "chrome", headless: true });
    const outcome = await runSelfTest(browser, (line) => console.log(`  ${line}`));
    console.log(`Self-test: ${outcome.passed} passed, ${outcome.failed} failed`);
    process.exitCode = outcome.failed > 0 ? 1 : 0;
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}

async function main() {
  if (selfTest) return runSelfTestMode();
  if (!reuseBuild && !only) await runBuild();
  if (!existsSync(join(staticDir, "index.json"))) throw new Error("storybook-static/index.json is missing; run without --reuse-build");

  const { server, baseUrl } = await startStaticServer();
  let browser;
  try {
    browser = await chromium.launch({ channel: "chrome", headless: true });
    const chromeVersion = browser.version();
    if (layoutOnly) {
      const existing = await readJson(reportPath);
      existing.layout = await runLayoutChecks({ browser, baseUrl, log: (line) => console.log(`  ${line}`) });
      existing.layout.generatedAt = new Date().toISOString();
      if (existsSync(baselinePath)) {
        const base = (await readJson(baselinePath)).layout;
        if (base) existing.layout.firstRun = base;
      }
      await writeFile(reportPath, JSON.stringify(existing, null, 2) + "\n");
      console.log(`Layout checks: ${existing.layout.summary.passed} passed, ${existing.layout.summary.failed} failed. Merged into ${reportPath}`);
      process.exitCode = existing.layout.summary.failed > 0 ? 1 : 0;
      return;
    }
    const index = await readJson(join(staticDir, "index.json"));
    const entries = Object.values(index.entries).filter((entry) => entry.type === "story" && (!only || new RegExp(only).test(entry.id)));
    console.log(`Auditing ${entries.length} stories x ${THEMES.length} themes in headless Chrome ${chromeVersion} ...`);

    const jobs = entries.flatMap((entry) => THEMES.map((theme) => ({ entry, theme })));
    const runGroups = await pool(jobs, CONCURRENCY, async ({ entry, theme }) => {
      const group = await auditStory(browser, baseUrl, entry, theme);
      for (const run of group) {
        const flag = run.error ? `ERROR ${run.error.split("\n")[0]}` : run.violations.length ? `${run.violations.length} violation(s)` : "ok";
        console.log(`  ${run.story} [${theme}, ${run.state}]: ${flag}`);
      }
      return group;
    });
    const runs = runGroups.flat();

    const summary = summarise(runs);
    const keys = new Set(summary._keys);
    delete summary._keys;

    const totals = { stories: entries.length, themes: THEMES, ...summary };

    if (saveBaseline && !only) {
      await mkdir(docsDir, { recursive: true });
      await writeFile(
        baselinePath,
        JSON.stringify({ recordedAt: new Date().toISOString(), totals: { ...summary }, keys: [...keys].sort() }, null, 2) + "\n",
      );
      console.log(`Baseline saved to ${baselinePath}`);
    }

    if (existsSync(baselinePath)) {
      const baseline = await readJson(baselinePath);
      const baselineKeys = new Set(baseline.keys);
      const stillThere = [...baselineKeys].filter((key) => keys.has(key));
      const fixed = [...baselineKeys].filter((key) => !keys.has(key));
      const introduced = [...keys].filter((key) => !baselineKeys.has(key));
      totals.firstRun = {
        recordedAt: baseline.recordedAt,
        found: baselineKeys.size,
        nodes: baseline.totals.nodes,
        byRule: baseline.totals.byRule,
      };
      totals.found = baselineKeys.size;
      totals.fixed = fixed.length;
      totals.remaining = stillThere.length;
      totals.introducedSinceFirstRun = introduced.length;
      totals.unit = "violation instances = distinct (story, theme, state, axe rule) tuples; state is rest or hover";
    }

    const report = {
      generatedAt: new Date().toISOString(),
      tools: {
        playwright: (await readJson(join(root, "node_modules/playwright/package.json"))).version,
        axeCorePlaywright: (await readJson(join(root, "node_modules/@axe-core/playwright/package.json"))).version,
        axeCore: runs.find((run) => run.axeVersion)?.axeVersion ?? null,
        browser: `Google Chrome ${chromeVersion} (headless, fresh temporary profile)`,
        storybook: (await readJson(join(root, "node_modules/storybook/package.json"))).version,
      },
      config: { wcagTags: WCAG_TAGS, themes: THEMES, reducedMotion: true, settleMs: SETTLE_MS, viewport: "1280x900", hoverStories: [...HOVER_STORIES] },
      stories: runs.map(({ axeVersion, ...rest }) => rest),
      totals,
    };

    if (withLayout && !only) {
      console.log("Running layout, target-size and focus checks ...");
      report.layout = await runLayoutChecks({ browser, baseUrl, log: (line) => console.log(`  ${line}`) });
      if (existsSync(baselinePath)) {
        const base = (await readJson(baselinePath)).layout;
        if (base) report.layout.firstRun = base;
      }
    }

    if (only) {
      console.log(`\n--only=${only}: ${runs.length} runs, ${totals.runsWithErrors} with errors, ${totals.violationInstances} violation instances. No report written.`);
      process.exitCode = totals.violationInstances > 0 || totals.runsWithErrors > 0 ? 1 : 0;
      return;
    }

    await mkdir(docsDir, { recursive: true });
    await writeFile(reportPath, JSON.stringify(report, null, 2) + "\n");

    console.log("\nSummary");
    console.log(`  story runs: ${totals.storyRuns} (${totals.stories} stories x ${THEMES.length} themes, plus hover passes), with errors: ${totals.runsWithErrors}`);
    console.log(`  runs with violations: ${totals.runsWithViolations}; violation instances: ${totals.violationInstances}; nodes: ${totals.nodes}`);
    for (const [rule, info] of Object.entries(totals.byRule)) console.log(`    ${rule} (${info.impact}): ${info.storyRuns} story runs, ${info.nodes} nodes`);
    if (totals.found !== undefined) {
      console.log(`  vs first run: found ${totals.found}, fixed ${totals.fixed}, remaining ${totals.remaining}, introduced since ${totals.introducedSinceFirstRun}`);
    }
    if (report.layout) console.log(`  layout checks: ${report.layout.summary.passed} passed, ${report.layout.summary.failed} failed`);
    console.log(`Report written to ${reportPath}`);

    const failed = totals.violationInstances > 0 || totals.runsWithErrors > 0 || (report.layout?.summary.failed ?? 0) > 0;
    process.exitCode = failed ? 1 : 0;
  } finally {
    if (browser) await browser.close().catch(() => {});
    await new Promise((done) => server.close(() => done()));
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 2;
});
