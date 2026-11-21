import { readFileSync } from "node:fs";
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
