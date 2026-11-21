import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { CaseContent } from "@/components/site/CaseContent";
import { ProjectCard } from "@/components/site/ProjectCard";
import { getPortfolioCase } from "@/lib/portfolioCases3";

vi.mock("next/image", () => ({
  default: ({ fill: _fill, priority: _priority, preload: _preload, ...props }) => <img alt="" {...props} />,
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

  it("renders case 3 in its own section order, with numbered figures, alt text and a code excerpt", () => {
    const project = getPortfolioCase("one-pattern-two-products", "en");
    const { container } = render(<CaseContent project={project} lang="en" />);
    const guideLabels = [...container.querySelectorAll("nav ol a")].map((link) => link.textContent.replace(/^\d+/, ""));
    expect(guideLabels).toEqual(["Result", "The system problem", "The pattern", "Foundations", "Decisions", "Accessibility and languages", "Validation", "AI in the process", "Reflection"]);
    const sectionIds = [...container.querySelectorAll("article section[id]")].map((section) => section.id);
    expect(sectionIds).toEqual(["result", "problem", "pattern", "foundations", "decisions", "accessibility", "validation", "ai", "reflection"]);
    // Every figure image carries the alt text from the data and a numbered caption.
    const figures = [...container.querySelectorAll("section figure")];
    const images = figures.filter((figure) => figure.querySelector("img"));
    expect(images.length).toBe(Object.values(project.figures).flat().filter((figure) => figure.src).length);
    images.forEach((figure, i) => {
      expect(figure.querySelector("img").getAttribute("alt").length).toBeGreaterThan(40);
      expect(figure.querySelector("figcaption")).toHaveTextContent(`Fig. ${i + 1}`);
    });
    // Code excerpts are keyboard-scrollable and named; diagrams scroll inside a named region.
    const code = container.querySelector("pre");
    expect(code).toHaveAttribute("tabindex", "0");
    expect(code.getAttribute("aria-label")).toMatch(/^Code excerpt/);
    expect(code).toHaveAttribute("role", "region");
    expect(within(container.querySelector("#decisions")).getByRole("region", { name: /^Code excerpt: Excerpt, shortened and annotated/ })).toBeInTheDocument();
    expect(within(container.querySelector("#problem")).getByRole("region", { name: /Figure 1, scrolls sideways/ })).toBeInTheDocument();
    // The validation list keeps human checks open.
    expect(within(container.querySelector("#validation")).getAllByText(/To be validated/).length).toBeGreaterThanOrEqual(2);
  });

  it("shows the cover screenshot with its alt text and credit on the case page, and keeps it decorative in cards", () => {
    const project = getPortfolioCase("invoice-exceptions", "en");
    const { container, unmount } = render(<CaseContent project={project} lang="en" />);
    const cover = container.querySelector("figure img");
    expect(cover).toHaveAttribute("src", project.cover.src);
    expect(cover).toHaveAttribute("alt", project.cover.alt);
    expect(screen.getAllByText("Screenshot from the Suggestion DS demo").length).toBeGreaterThan(0);
    unmount();
    const card = render(<ProjectCard project={project} index={0} lang="en" />);
    expect(card.container.querySelector("img")).toHaveAttribute("alt", "");
  });

  it("keeps the figure captions and the cover credit in English on /fr", () => {
    const { container } = render(<CaseContent project={getPortfolioCase("one-pattern-two-products", "fr")} lang="fr" />);
    expect(container.querySelector("figure figcaption").closest("[lang]")).toHaveAttribute("lang", "en");
    expect(container.querySelector("#result figcaption, section figure figcaption").closest("[lang]")).toHaveAttribute("lang", "en");
  });

  it("names the mobile section pill with its visible text, so voice control can say what is shown", () => {
    render(<CaseContent project={getPortfolioCase("invoice-exceptions", "en")} lang="en" />);
    const pill = screen.getByRole("button", { expanded: false, name: /^Case sections:/ });
    expect(pill).toHaveAccessibleName("Case sections: 01 / 07 Problem");
    expect(pill).not.toHaveAttribute("aria-label");
  });
});
