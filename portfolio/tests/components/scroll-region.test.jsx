import { act, cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CaseContent } from "@/components/site/CaseContent";
import { ScrollRegion } from "@/components/site/ScrollRegion";
import { getPortfolioCase } from "@/lib/portfolioCases3";

vi.mock("next/image", () => ({
  default: ({ fill: _fill, priority: _priority, preload: _preload, ...props }) => <img alt="" {...props} />,
}));

// jsdom has no layout: fake the two sizes the component compares, per element, and capture the observer.
let sizes;
let observers;
beforeEach(() => {
  sizes = { scrollWidth: 0, clientWidth: 0 };
  observers = [];
  globalThis.IntersectionObserver ??= class { observe() {} unobserve() {} disconnect() {} };
  globalThis.ResizeObserver = class {
    constructor(callback) { this.callback = callback; this.targets = []; this.disconnected = false; observers.push(this); }
    observe(target) { this.targets.push(target); }
    unobserve() {}
    disconnect() { this.disconnected = true; }
  };
  Object.defineProperty(HTMLElement.prototype, "scrollWidth", { configurable: true, get() { return sizes.scrollWidth; } });
  Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, get() { return sizes.clientWidth; } });
});
afterEach(() => {
  cleanup();
  delete HTMLElement.prototype.scrollWidth;
  delete HTMLElement.prototype.clientWidth;
  delete globalThis.ResizeObserver;
});

describe("ScrollRegion", () => {
  it("is plain content, not a tab stop, while nothing overflows", () => {
    render(<ScrollRegion label="Wide figure"><img alt="x" /></ScrollRegion>);
    expect(screen.queryByRole("region")).toBeNull();
    expect(document.querySelector("[tabindex]")).toBeNull();
  });

  it("becomes a focusable, named region as soon as the content is wider than the box", () => {
    sizes = { scrollWidth: 640, clientWidth: 320 };
    render(<ScrollRegion label="Wide figure"><img alt="x" /></ScrollRegion>);
    const region = screen.getByRole("region", { name: "Wide figure" });
    expect(region).toHaveAttribute("tabindex", "0");
  });

  it("follows the box when it is resized, in both directions", () => {
    render(<ScrollRegion label="Wide figure"><img alt="x" /></ScrollRegion>);
    expect(screen.queryByRole("region")).toBeNull();
    sizes = { scrollWidth: 640, clientWidth: 320 };
    act(() => observers[0].callback());
    expect(screen.getByRole("region", { name: "Wide figure" })).toHaveAttribute("tabindex", "0");
    sizes = { scrollWidth: 320, clientWidth: 320 };
    act(() => observers[0].callback());
    expect(screen.queryByRole("region")).toBeNull();
    expect(document.querySelector("[tabindex]")).toBeNull();
  });

  it("ignores a one pixel rounding difference", () => {
    sizes = { scrollWidth: 321, clientWidth: 320 };
    render(<ScrollRegion label="Wide figure"><img alt="x" /></ScrollRegion>);
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("disconnects its observer on unmount", () => {
    sizes = { scrollWidth: 640, clientWidth: 320 };
    const { unmount } = render(<ScrollRegion label="Wide figure"><img alt="x" /></ScrollRegion>);
    unmount();
    expect(observers[0].disconnected).toBe(true);
  });

  it("works on a code excerpt: the pre is named after its caption only while it scrolls", () => {
    sizes = { scrollWidth: 900, clientWidth: 400 };
    const { container } = render(<CaseContent project={getPortfolioCase("one-pattern-two-products", "en")} lang="en" />);
    const code = within(container.querySelector("#decisions")).getByRole("region", { name: /^Code excerpt: Excerpt, shortened and annotated/ });
    expect(code.tagName).toBe("PRE");
    expect(code).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("region", { name: /Figure 1, scrolls sideways/ })).toHaveAttribute("tabindex", "0");
  });
});
