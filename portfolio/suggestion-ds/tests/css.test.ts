import { containerQueryBlocks, containerQueryProblems, containerSelectors, ruleSelectors } from "./css";

function dom(html: string): HTMLElement {
  const root = document.createElement("div");
  root.innerHTML = html;
  return root;
}

describe("container query structure check", () => {
  const buggy = `
    /* comment with @container (min-width: 1px) { .x { y: z } } */
    .box { container-type: inline-size; display: grid; }
    @container (min-width: 60rem) { .box { grid-template-columns: 1fr 1fr; } }
  `;
  const sound = `
    .box { container-type: inline-size; }
    .grid { display: grid; }
    @container (min-width: 60rem) { .grid, .grid > .side { grid-template-columns: 1fr 1fr; } }
  `;

  it("parses blocks, selectors and containers", () => {
    expect(containerQueryBlocks(buggy)).toHaveLength(1);
    expect(ruleSelectors(containerQueryBlocks(sound)[0]!)).toEqual([".grid", ".grid > .side"]);
    expect(containerSelectors(sound)).toEqual([".box"]);
  });

  it("flags a query that restyles its own container (the D4 layout bug)", () => {
    const problems = containerQueryProblems(buggy, dom('<div class="box"><p>x</p></div>'));
    expect(problems).toEqual([".box: styles the container itself"]);
  });

  it("accepts a grid that is a descendant of the container", () => {
    const html = '<div class="box"><div class="grid"><div class="side"></div></div></div>';
    expect(containerQueryProblems(sound, dom(html))).toEqual([]);
  });

  it("flags a styled element outside any container, and a query that matches nothing", () => {
    expect(containerQueryProblems(sound, dom('<div class="grid"><div class="side"></div></div>'))).toContain(
      ".grid: has no container ancestor",
    );
    expect(containerQueryProblems(sound, dom('<div class="box"></div>'))).toContain(".grid: matches nothing in the rendered DOM");
  });
});
