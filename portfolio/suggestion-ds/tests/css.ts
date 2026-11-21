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
