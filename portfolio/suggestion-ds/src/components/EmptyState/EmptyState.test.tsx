import { render, screen } from "@testing-library/react";
import { axe } from "vitest-axe";

import { Button } from "../Button/Button";
import { EmptyState } from "./EmptyState";

describe("EmptyState", () => {
  it("has no axe violations", async () => {
    const { container } = render(
      <>
        <EmptyState title="No exceptions" />
        <EmptyState
          title="No exceptions"
          description="Every invoice matched its purchase order."
          action={<Button variant="secondary">Clear filters</Button>}
          density="compact"
        />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("renders title, description and action", () => {
    render(
      <EmptyState title="No exceptions" description="Every invoice matched." action={<Button variant="secondary">Clear filters</Button>} />,
    );
    expect(screen.getByText("No exceptions")).toBeInTheDocument();
    expect(screen.getByText("Every invoice matched.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeInTheDocument();
  });

  it("omits the description and action when not given", () => {
    const { container } = render(<EmptyState title="Nothing here" />);
    expect(container.querySelector(".sds-empty-state__description")).toBeNull();
    expect(container.querySelector(".sds-empty-state__action")).toBeNull();
  });

  it("applies density and keeps the icon decorative", () => {
    const { container } = render(<EmptyState title="Nothing here" density="compact" />);
    expect(container.firstElementChild).toHaveAttribute("data-density", "compact");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});
