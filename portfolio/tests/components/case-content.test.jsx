import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { CaseContent } from "@/components/site/CaseContent";
import { getPortfolioCase } from "@/lib/portfolioCases3";

vi.mock("next/image", () => ({
  default: ({ fill: _fill, priority: _priority, ...props }) => <img alt="" {...props} />,
}));

beforeAll(() => {
  globalThis.IntersectionObserver ??= class { observe() {} unobserve() {} disconnect() {} };
});
afterEach(cleanup);

describe("CaseContent for the concept cases", () => {
  it("labels the page as a conceptual project and renders no demo, Storybook or GitHub button while no href is set", () => {
    render(<CaseContent project={getPortfolioCase("invoice-exceptions", "en")} lang="en" />);
    expect(screen.getAllByText("Conceptual project").length).toBeGreaterThan(0);
    expect(screen.queryByText(/example project/i)).toBeNull();
    for (const name of [/live demo/i, /storybook/i, /github/i]) expect(screen.queryByRole("link", { name })).toBeNull();
  });

  it("renders a button only for the hrefs that are set", () => {
    const project = { ...getPortfolioCase("invoice-exceptions", "en"), demoHref: "/work/invoice-exceptions/demo", githubHref: "https://github.com/example-org/repo" };
    render(<CaseContent project={project} lang="en" />);
    expect(screen.getByRole("link", { name: /live demo/i })).toHaveAttribute("href", "/work/invoice-exceptions/demo");
    expect(screen.getByRole("link", { name: /github/i })).toHaveAttribute("href", "https://github.com/example-org/repo");
    expect(screen.queryByRole("link", { name: /storybook/i })).toBeNull();
  });

  it("cycles the next project inside the three cases", () => {
    const { container } = render(<CaseContent project={getPortfolioCase("one-pattern-two-products", "en")} lang="en" />);
    const next = container.querySelector('section[aria-labelledby="next-title"]');
    expect(within(next).getByRole("link", { name: /Invoice Exceptions/ })).toHaveAttribute("href", "/work/invoice-exceptions");
  });

  it("does not mark the guide on the English page", () => {
    const { container } = render(<CaseContent project={getPortfolioCase("address-correction", "en")} lang="en" />);
    expect(container.querySelector("nav ol")).not.toHaveAttribute("lang");
  });

  it("shows the French notice on /fr and keeps the case content in English", () => {
    const { container } = render(<CaseContent project={getPortfolioCase("address-correction", "fr")} lang="fr" />);
    expect(screen.getByText("Cette étude de cas est disponible en anglais.")).toBeInTheDocument();
    expect(screen.getAllByText("Projet conceptuel").length).toBeGreaterThan(0);
    const english = [...container.querySelectorAll('[lang="en"]')].map((node) => node.textContent).join(" ");
    expect(english).toContain("Address Correction");
    expect(english).toContain("KEY DECISIONS");
    expect(english).toContain("E-commerce");
    expect(screen.getByText("Cette étude de cas est disponible en anglais.").closest("[lang]")).toBeNull();
    // The side guide keeps its French accessible name, but its English section labels are marked.
    const guideList = container.querySelector("nav ol");
    expect(guideList).toHaveAttribute("lang", "en");
    expect(guideList).toHaveTextContent("Problem");
  });
});
