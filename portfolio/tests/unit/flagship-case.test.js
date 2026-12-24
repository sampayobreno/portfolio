import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { CASE_SECTIONS, getExampleProject, getExampleProjects } from "@/lib/exampleProjects";
import { FIGMA_FRAMES, FIGMA_SYSTEM_URL, PMS_DEMO_PATH } from "@/lib/site";

const screens = [
  ["01-before-after.png", 2880, 1800],
  ["02-arrivals-desk.png", 2880, 1800],
  ["03-collision-recovery.png", 2880, 1800],
  ["04-command-palette.png", 2880, 1800],
  ["05-design-system.png", 2880, 2080],
];

function pngSize(path) {
  const buffer = readFileSync(path);
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

describe("Figma-driven PMS flagship case", () => {
  it("publishes one flagship case with the arrivals-desk thumbnail", () => {
    const projects = getExampleProjects("en");
    expect(projects).toHaveLength(1);
    expect(projects[0].slug).toBe("pms-check-in");
    expect(projects[0].title).toBe("PMS Check-in & Room Assignment");
    expect(projects[0].cover.src).toBe("/images/work/pms-check-in/02-arrivals-desk.png");
    expect(projects[0].snapshot).toEqual([
      ["Role", "Design Engineer"],
      ["Domain", "Hospitality PMS"],
      ["Deliverable", "Figma System & Front-Desk Flows"],
      ["Data", "Realistic synthetic dataset"],
    ]);
    expect(getExampleProject("pms-check-in", "fr").snapshot[0][0]).toBe("Rôle");
  });

  it("keeps the five Figma exports at the designed pixel sizes", () => {
    for (const [name, width, height] of screens) {
      const path = resolve(process.cwd(), "public/images/work/pms-check-in", name);
      expect(existsSync(path)).toBe(true);
      expect(pngSize(path)).toEqual({ width, height });
    }
  });

  it("links the live Figma file and the five case frames", () => {
    expect(FIGMA_SYSTEM_URL).toBe("https://www.figma.com/design/QJAkEvSXxVvoU9nuLs2tfr");
    expect(FIGMA_FRAMES).toEqual({
      audit: `${FIGMA_SYSTEM_URL}?node-id=7-2`,
      desk: `${FIGMA_SYSTEM_URL}?node-id=8-2`,
      collision: `${FIGMA_SYSTEM_URL}?node-id=9-2`,
      keyboard: `${FIGMA_SYSTEM_URL}?node-id=10-2`,
      system: `${FIGMA_SYSTEM_URL}?node-id=11-2`,
    });
    expect(PMS_DEMO_PATH).toBe("/demos/pms-check-in");
  });

  it("renders the case from Figma screens rather than code mockup widgets", () => {
    const source = readFileSync(resolve(process.cwd(), "src/components/site/FlagshipCase.jsx"), "utf8");
    expect(source).toContain("Inspect in Figma");
    expect(source).toContain("Live Prototype");
    expect(source).toContain("PMS_DEMO_PATH");
    expect(source).toContain("/images/work/pms-check-in/01-before-after.png");
    expect(source).toContain("/images/work/pms-check-in/05-design-system.png");
    expect(source).toContain("figmaHref: FIGMA_FRAMES.audit");
    expect(source).toContain("figmaHref: FIGMA_FRAMES.system");
    expect(source).not.toMatch(/PmsDesk|StateMachine|TokenInspector|CodeViewer/);
    expect(existsSync(resolve(process.cwd(), "src/components/cases/pms/PmsDesk.jsx"))).toBe(false);
    expect(existsSync(resolve(process.cwd(), "src/lib/pms/reducer.js"))).toBe(false);
    expect(CASE_SECTIONS.en.map(([id]) => id)).toEqual(["brief", "audit", "desk", "collision", "keyboard", "system", "close"]);
  });
});
