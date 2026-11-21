import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { buildTokens } from "../scripts/build-tokens.mjs";
import type { TokensJson } from "../scripts/build-tokens.mjs";

const root = resolve(__dirname, "..");
const json = JSON.parse(readFileSync(join(root, "tokens/tokens.json"), "utf8")) as TokensJson;
const css = buildTokens(json);

/* ---------- helpers ---------- */

const PRIMITIVE_COLOR_REF = /--color-(neutral|terracotta|red|amber|green)-\d+/;

function findPrimitiveRefs(source: string): string[] {
  return source.match(new RegExp(PRIMITIVE_COLOR_REF, "g")) ?? [];
}

function listFiles(dir: string, extensions: string[]): string[] {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return [];
  }
  return entries.flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return listFiles(full, extensions);
    return extensions.some((ext) => full.endsWith(ext)) ? [full] : [];
  });
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [
    number,
    number,
    number,
  ];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

type Leaf = { $value: string; $description?: string };

function isLeaf(node: unknown): node is Leaf {
  return typeof node === "object" && node !== null && "$value" in node;
}

function get(node: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, key) => (acc as Record<string, unknown> | undefined)?.[key], node);
}

function resolveHex(value: string): string {
  const match = /^\{(.+)\}$/.exec(value);
  if (!match) return value;
  const target = get(json.primitive, match[1]!);
  if (!isLeaf(target)) throw new Error(`Unresolved reference ${value}`);
  return resolveHex(target.$value);
}

function semanticColor(theme: "light" | "dark", name: string): { hex: string; description: string } {
  const token = get(json.semantic[theme].color, name);
  if (!isLeaf(token)) throw new Error(`Missing semantic token ${theme} color.${name}`);
  return { hex: resolveHex(token.$value), description: token.$description ?? "" };
}

function flatten(node: unknown, prefix: string[] = []): Array<{ path: string; leaf: Leaf }> {
  if (isLeaf(node)) return [{ path: prefix.join("."), leaf: node }];
  if (typeof node !== "object" || node === null) return [];
  return Object.entries(node).flatMap(([key, child]) =>
    key.startsWith("$") ? [] : flatten(child, [...prefix, key]),
  );
}

/** Every component, pattern and demo source file: the semantic-token and control-height rules hold for all three. */
function styledSourceFiles(): string[] {
  return ["src/components", "src/patterns", "src/demo"].flatMap((dir) => listFiles(join(root, dir), [".css", ".ts", ".tsx"]));
}

/* ---------- required variables ---------- */

describe("buildTokens output", () => {
  it.each([
    "--color-text-primary",
    "--color-text-secondary",
    "--color-surface-base",
    "--color-surface-raised",
    "--color-border-default",
    "--color-border-focus",
    "--color-accent",
    "--color-status-danger",
    "--color-status-info",
    "--color-status-warning",
    "--color-status-success",
  ])("defines %s", (name) => {
    expect(css).toMatch(new RegExp(`${name}:\\s*[^;]+;`));
  });

  it("defines the full spacing scale 4..64px as --space-1..8", () => {
    const expected = [4, 8, 12, 16, 24, 32, 48, 64];
    expected.forEach((px, i) => {
      expect(css).toContain(`--space-${i + 1}: ${px}px;`);
    });
    expect(css).not.toMatch(/--space-9:/);
  });

  it("defines radius, border, shadow and density levels", () => {
    for (const name of ["--radius-sm", "--radius-md", "--radius-lg"]) expect(css).toContain(`${name}:`);
    for (const name of ["--shadow-1", "--shadow-2", "--shadow-3"]) expect(css).toContain(`${name}:`);
    expect(css).toMatch(/--border-width-\w+:/);
    expect(css).toMatch(/--density-control-height:/);
    expect(css).toMatch(/--density-padding-inline:/);
    expect(css).toMatch(/--density-gap:/);
    expect(css).toMatch(/\[data-density="compact"\]/);
  });

  it("emits light by default and dark via data-theme and prefers-color-scheme", () => {
    expect(css).toContain(':root[data-theme="dark"]');
    expect(css).toContain("@media (prefers-color-scheme: dark)");
    expect(css).toContain(':root:not([data-theme="light"])');
  });

  it("semantic variables reference primitives instead of repeating hex values", () => {
    const semanticLine = css.match(/--color-text-primary:\s*([^;]+);/)?.[1];
    expect(semanticLine).toMatch(/^var\(--color-neutral-\d+\)$/);
  });

  it("is deterministic and matches the committed src/tokens.css (run `npm run tokens`)", () => {
    expect(buildTokens(json)).toBe(css);
    expect(readFileSync(join(root, "src/tokens.css"), "utf8")).toBe(css);
  });
});

/* ---------- token structure ---------- */

describe("tokens.json structure", () => {
  it("has 6-7 type sizes, each with a line-height, and weights", () => {
    const sizes = Object.keys(json.primitive.font.size);
    expect(sizes.length).toBeGreaterThanOrEqual(6);
    expect(sizes.length).toBeLessThanOrEqual(7);
    expect(Object.keys(json.primitive.font["line-height"]).sort()).toEqual([...sizes].sort());
    expect(Object.keys(json.primitive.font.weight).length).toBeGreaterThanOrEqual(3);
  });

  it("has 3-4 levels of radius, border width and shadow", () => {
    const radius = Object.keys(json.primitive.radius).filter((k) => k !== "full");
    expect(radius.length).toBeGreaterThanOrEqual(3);
    expect(radius.length).toBeLessThanOrEqual(4);
    const borders = Object.keys(json.primitive["border-width"]);
    expect(borders.length).toBeGreaterThanOrEqual(3);
    expect(borders.length).toBeLessThanOrEqual(4);
    expect(Object.keys(json.semantic.light.shadow)).toEqual(["1", "2", "3"]);
  });

  it("ships one accent (terracotta) with the reference light and dark values", () => {
    const accent = Object.keys(json.primitive.color).filter((k) => !["neutral", "red", "amber", "green"].includes(k));
    expect(accent).toEqual(["terracotta"]);
    expect(semanticColor("light", "accent").hex.toLowerCase()).toBe("#a44a28");
    expect(semanticColor("dark", "accent").hex.toLowerCase()).toBe("#e3916b");
  });

  it("uses the Pedra neutral paper and ink references", () => {
    expect(semanticColor("light", "surface.base").hex.toLowerCase()).toBe("#f6f6f4");
    expect(semanticColor("dark", "surface.base").hex.toLowerCase()).toBe("#151513");
  });

  it("light and dark define exactly the same semantic tokens", () => {
    const light = flatten(json.semantic.light).map((t) => t.path);
    const dark = flatten(json.semantic.dark).map((t) => t.path);
    expect(dark).toEqual(light);
  });

  it("compact and comfortable densities define the same tokens", () => {
    expect(Object.keys(json.density.compact).sort()).toEqual(Object.keys(json.density.comfortable).sort());
  });

  it("every semantic reference resolves to a primitive", () => {
    for (const theme of ["light", "dark"] as const) {
      for (const { path, leaf } of flatten(json.semantic[theme].color)) {
        if (!/^[{#]/.test(leaf.$value)) continue; // literal values such as the scrim rgba
        expect(() => resolveHex(leaf.$value), `${theme} ${path}`).not.toThrow();
        expect(resolveHex(leaf.$value), `${theme} ${path}`).toMatch(/^#[0-9a-f]{6}$/i);
      }
    }
  });
});

/* ---------- contrast (WCAG 2.2) ---------- */

type Pair = { fg: string; bg: string; min: number };

const TEXT = 4.5;
const NON_TEXT = 3;

const pairs: Pair[] = [
  ...["surface.base", "surface.raised", "surface.sunken"].flatMap((bg) => [
    { fg: "text.primary", bg, min: TEXT },
    { fg: "text.secondary", bg, min: TEXT },
    { fg: "text.muted", bg, min: TEXT },
    { fg: "text.accent", bg, min: TEXT },
  ]),
  { fg: "text.accent", bg: "accent-subtle", min: TEXT },
  { fg: "text.on-accent", bg: "accent", min: TEXT },
  { fg: "text.on-accent", bg: "accent-hover", min: TEXT },
  { fg: "text.inverse", bg: "surface.inverse", min: TEXT },
  ...["surface.base", "surface.raised"].flatMap((bg) => [
    { fg: "border.default", bg, min: NON_TEXT },
    { fg: "border.focus", bg, min: NON_TEXT },
    { fg: "border.strong", bg, min: NON_TEXT },
    { fg: "accent", bg, min: NON_TEXT },
  ]),
  ...["danger", "warning", "success", "info"].flatMap((status) => [
    { fg: `status.${status}`, bg: "surface.base", min: TEXT },
    { fg: `status.${status}`, bg: "surface.raised", min: TEXT },
    { fg: `status.${status}`, bg: `status.${status}-subtle`, min: TEXT },
    // InlineAlert body text sits on the tone's subtle surface.
    { fg: "text.primary", bg: `status.${status}-subtle`, min: TEXT },
  ]),
  // DataTable selected rows.
  { fg: "text.primary", bg: "accent-subtle", min: TEXT },
];

describe("contrast ratios", () => {
  for (const theme of ["light", "dark"] as const) {
    it.each(pairs)(`${theme}: $fg on $bg >= $min:1`, ({ fg, bg, min }) => {
      const ratio = contrast(semanticColor(theme, fg).hex, semanticColor(theme, bg).hex);
      expect(ratio).toBeGreaterThanOrEqual(min);
    });
  }

  it("annotates text/primary, border/focus and status/danger ratios in $description and they match the computation", () => {
    for (const theme of ["light", "dark"] as const) {
      for (const name of ["text.primary", "text.secondary", "border.default", "border.focus", "status.danger"]) {
        const { hex, description } = semanticColor(theme, name);
        const annotated = [...description.matchAll(/(\d+(?:\.\d+)?):1 on ([a-z.-]+)/g)];
        expect(annotated.length, `${theme} ${name} must annotate at least one ratio`).toBeGreaterThan(0);
        for (const [, ratioText, against] of annotated) {
          const actual = contrast(hex, semanticColor(theme, against!).hex);
          // annotations are truncated to one decimal so they never overstate the ratio
          const delta = actual - Number(ratioText);
          expect(delta, `${theme} ${name} vs ${against}`).toBeGreaterThanOrEqual(-0.001);
          expect(delta, `${theme} ${name} vs ${against}`).toBeLessThan(0.1);
        }
      }
    }
  });
});

/* ---------- components may only use semantic variables ---------- */

describe("component styles use only semantic variables", () => {
  it("the scanner flags primitive color variables", () => {
    expect(findPrimitiveRefs("color: var(--color-neutral-500);")).toEqual(["--color-neutral-500"]);
    expect(findPrimitiveRefs("color: var(--color-terracotta-600);")).toHaveLength(1);
    expect(findPrimitiveRefs("color: var(--color-text-primary);")).toEqual([]);
  });

  it("no file under src/components, src/patterns or src/demo references --color-neutral-* or other primitives", () => {
    const files = styledSourceFiles();
    expect(files.some((file) => file.includes("src/patterns"))).toBe(true);
    expect(files.some((file) => file.includes("src/demo") && file.endsWith(".css"))).toBe(true);
    const offenders = files.flatMap((file) =>
      findPrimitiveRefs(readFileSync(file, "utf8")).map((ref) => `${file}: ${ref}`),
    );
    expect(offenders).toEqual([]);
  });
});

/* ---------- control height has one source of truth ---------- */

describe("density control height is the single source of truth", () => {
  const px = (value: string) => Number.parseFloat(value);
  const comfortable = px(json.density.comfortable["control-height"]!.$value);
  const compact = px(json.density.compact["control-height"]!.$value);

  // Declarations that size a box. A pixel literal that equals a density control height would
  // restate the token and could drift from it.
  const SIZE_DECLARATION = /(?:^|[;{\s])(min-block-size|min-inline-size|min-height|min-width|block-size|inline-size|height|width)\s*:\s*([^;}]+)/g;

  function duplicatedHeights(source: string): string[] {
    return [...source.matchAll(SIZE_DECLARATION)].flatMap(([, property, value]) => {
      const literal = /^\s*(\d+(?:\.\d+)?)px\s*$/.exec(value!);
      return literal && [comfortable, compact].includes(Number(literal[1])) ? [`${property}: ${value!.trim()}`] : [];
    });
  }

  it("holds at least 44px for comfortable and 24px for compact (WCAG target size)", () => {
    expect(comfortable).toBeGreaterThanOrEqual(44);
    expect(compact).toBeGreaterThanOrEqual(24);
  });

  it("the scanner flags a hardcoded height equal to a density token", () => {
    expect(duplicatedHeights(`.a { min-block-size: ${comfortable}px; }`)).toHaveLength(1);
    expect(duplicatedHeights(`.a { height:${compact}px }`)).toHaveLength(1);
    expect(duplicatedHeights(".a { min-block-size: var(--density-control-height); inline-size: 20px; }")).toEqual([]);
  });

  it("no component, pattern or demo CSS restates the control height or keeps a second target-size variable", () => {
    const files = styledSourceFiles();
    const offenders = files.flatMap((file) => {
      const source = readFileSync(file, "utf8");
      return [
        ...duplicatedHeights(source).map((hit) => `${file}: ${hit}`),
        ...(source.includes("--sds-target-size") ? [`${file}: --sds-target-size`] : []),
      ];
    });
    expect(offenders).toEqual([]);
  });

  it("controls size themselves from var(--density-control-height)", () => {
    for (const file of ["src/components/shared.css", "src/components/Button/Button.css", "src/components/internal/choice.css"]) {
      expect(readFileSync(join(root, file), "utf8"), file).toMatch(/min-block-size:\s*var\(--density-control-height\)/);
    }
  });

  it("does not ship the unused .sds-focus-ring rule", () => {
    expect(readFileSync(join(root, "src/components/shared.css"), "utf8")).not.toContain("sds-focus-ring");
  });
});
