import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/** Reads a CSS file that sits next to a test: `readCss(__dirname, "X.css")`. */
export function readCss(dir: string, file: string): string {
  return readFileSync(join(dir, file), "utf8");
}

/** Returns the body of every `@media (prefers-reduced-motion: reduce) { ... }` block, brace-balanced. */
export function reducedMotionBlocks(css: string): string[] {
  const blocks: string[] = [];
  const opener = /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{/g;
  for (let match = opener.exec(css); match; match = opener.exec(css)) {
    let depth = 1;
    let i = opener.lastIndex;
    while (i < css.length && depth > 0) {
      if (css[i] === "{") depth += 1;
      else if (css[i] === "}") depth -= 1;
      i += 1;
    }
    blocks.push(css.slice(opener.lastIndex, i - 1));
  }
  return blocks;
}

/** CSS with every reduced-motion block removed, to find motion that is not switched off. */
export function withoutReducedMotion(css: string): string {
  return reducedMotionBlocks(css).reduce((acc, block) => acc.replace(block, ""), css);
}

/** True when a reduced-motion block sets `property: none` for `selector`. */
export function reducedMotionDisables(css: string, selector: string, property: "animation" | "transition"): boolean {
  return reducedMotionBlocks(css).some((block) => {
    const rule = new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`, "g");
    return [...block.matchAll(rule)].some(([, body]) => new RegExp(`${property}\\s*:\\s*none`).test(body!));
  });
}

const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");

/** Brace-balanced body of every `@container ... { ... }` block. */
export function containerQueryBlocks(css: string): string[] {
  const source = stripComments(css);
  const blocks: string[] = [];
  const opener = /@container[^{]*\{/g;
  for (let match = opener.exec(source); match; match = opener.exec(source)) {
    let depth = 1;
    let i = opener.lastIndex;
    while (i < source.length && depth > 0) {
      if (source[i] === "{") depth += 1;
      else if (source[i] === "}") depth -= 1;
      i += 1;
    }
    blocks.push(source.slice(opener.lastIndex, i - 1));
  }
  return blocks;
}

/** Every selector (comma-split) of the plain `selector { declarations }` rules in a CSS fragment. */
export function ruleSelectors(css: string): string[] {
  return [...stripComments(css).matchAll(/([^{}]+)\{[^{}]*\}/g)].flatMap(([, selectors]) =>
    selectors!.split(",").map((selector) => selector.trim()),
  );
}

/** Selectors of the rules that declare `container-type` (the query containers). */
export function containerSelectors(css: string): string[] {
  return [...stripComments(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, selectors, body]) =>
    /(?:^|[;\s])container-type\s*:/.test(body!) ? selectors!.split(",").map((selector) => selector.trim()) : [],
  );
}

/**
 * Problems with how `@container` rules relate to the rendered DOM. A container query can only style
 * descendants of the container, so for every selector used inside a query, each element it matches
 * must NOT be a container itself and MUST have a container ancestor. Returns human-readable problems;
 * an empty list means the structure is sound. Also reports a query that matches nothing (vacuous).
 */
export function containerQueryProblems(css: string, root: ParentNode): string[] {
  const containers = containerSelectors(css);
  const isContainer = (element: Element) => containers.some((selector) => element.matches(selector));
  const problems: string[] = [];
  for (const block of containerQueryBlocks(css)) {
    for (const selector of ruleSelectors(block)) {
      const matched = [...root.querySelectorAll(selector)];
      if (matched.length === 0) problems.push(`${selector}: matches nothing in the rendered DOM`);
      for (const element of matched) {
        if (isContainer(element)) problems.push(`${selector}: styles the container itself`);
        else if (!containers.some((container) => element.parentElement?.closest(container))) {
          problems.push(`${selector}: has no container ancestor`);
        }
      }
    }
  }
  return problems;
}

/** The text of every `.css` file under these directories, joined. */
export function cssUnder(...dirs: string[]): string {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (name.endsWith(".css")) files.push(path);
    }
  };
  dirs.forEach(walk);
  return files.map((file) => readFileSync(file, "utf8")).join("\n");
}

const INTERACTIVE = 'button, a[href], input, select, textarea, summary, label, [role="button"], [role="radio"], [role="checkbox"], [role="switch"]';

const describeElement = (element: Element) =>
  `<${element.localName}${element.className && typeof element.className === "string" ? `.${element.className.trim().split(/\s+/).join(".")}` : ""}>`;

/**
 * Pseudo-localization makes text longer, so an interactive label must be free to wrap. jsdom cannot
 * measure a layout, so this is a structural check of the CSS: for every interactive element in `root`,
 * report a `text-overflow: ellipsis` (the text is cut and the end is lost), and a `white-space: nowrap`
 * or `pre` that reaches its text (the text cannot wrap, so it pushes or clips).
 *
 * `white-space` is inherited, so it reaches an element from itself or an ancestor; the nearest element
 * that matches a rule declaring `white-space` decides (specificity and order are not modelled, which is
 * enough while a rule that resets it, like `white-space: normal`, targets the element itself).
 * Text for screen readers only (`.sds-visually-hidden`) is ignored: it is never on screen.
 * The real check, at 320px, is visual and happens in the browser.
 */
export function truncationProblems(css: string, root: ParentNode): string[] {
  const rules = [...stripComments(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, selectors, body]) => {
    const whiteSpace = /(?:^|[;\s])white-space\s*:\s*([\w-]+)/.exec(body!)?.[1];
    const ellipsis = /text-overflow\s*:\s*ellipsis/.test(body!);
    if (!whiteSpace && !ellipsis) return [];
    return selectors!
      .split(",")
      .map((selector) => selector.trim())
      .filter((selector) => selector && !selector.startsWith("@"))
      .map((selector) => ({ selector, whiteSpace, ellipsis }));
  });
  const noWrap = (value: string | undefined) => value === "nowrap" || value === "pre";
  const hidden = (element: Element) => element.closest(".sds-visually-hidden") !== null;

  const problems: string[] = [];
  for (const element of root.querySelectorAll(INTERACTIVE)) {
    if (hidden(element)) continue;
    const name = describeElement(element);

    for (const { selector } of rules.filter((rule) => rule.ellipsis)) {
      if (element.matches(selector) || [...element.querySelectorAll(selector)].some((inner) => !hidden(inner))) {
        problems.push(`${name}: text-overflow: ellipsis (${selector})`);
      }
    }

    for (let node: Element | null = element; node; node = node.parentElement) {
      const decided = rules.find((rule) => rule.whiteSpace !== undefined && node!.matches(rule.selector));
      if (!decided) continue;
      if (noWrap(decided.whiteSpace)) problems.push(`${name}: white-space: ${decided.whiteSpace} (${decided.selector})`);
      break;
    }
    for (const { selector, whiteSpace } of rules.filter((rule) => noWrap(rule.whiteSpace))) {
      if ([...element.querySelectorAll(selector)].some((inner) => !hidden(inner))) problems.push(`${name}: inner text with white-space: ${whiteSpace} (${selector})`);
    }
  }
  return [...new Set(problems)];
}
