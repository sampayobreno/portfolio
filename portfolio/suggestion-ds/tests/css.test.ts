import { containerQueryBlocks, containerQueryProblems, containerSelectors, ruleSelectors, truncationProblems } from "./css";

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

describe("truncation structure check (pseudo-localization)", () => {
  it("flags ellipsis and nowrap that reach an interactive label, including through an ancestor", () => {
    const css = `
      .cell { white-space: nowrap; }
      .cut { overflow: hidden; text-overflow: ellipsis; }
      .tag, .tag-wrap { white-space: nowrap; }
    `;
    const html = '<table><tr><th class="cell"><button>Sort</button></th><td><a href="#" class="cut">Open</a></td><td><button><span class="tag">x</span></button></td></tr></table>';
    expect(truncationProblems(css, dom(html))).toEqual([
      "<button>: white-space: nowrap (.cell)",
      "<a.cut>: text-overflow: ellipsis (.cut)",
      "<button>: inner text with white-space: nowrap (.tag)",
    ]);
  });

  it("accepts an interactive element that resets white-space on itself, and nowrap on non-interactive or hidden text", () => {
    const css = `
      .cell { white-space: nowrap; }
      .sort { white-space: normal; }
      .badge { white-space: nowrap; }
      .sds-visually-hidden { white-space: nowrap; }
    `;
    const html =
      '<table><tr><th class="cell"><button class="sort">Sort</button></th><td><span class="badge">New</span></td><td><label><span class="sds-visually-hidden">Pick</span></label></td></tr></table>';
    expect(truncationProblems(css, dom(html))).toEqual([]);
  });
});
