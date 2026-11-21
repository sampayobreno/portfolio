import { render, screen } from "@testing-library/react";
import { axe } from "vitest-axe";

import { InlineAlert } from "./InlineAlert";

describe("InlineAlert", () => {
  it("has no axe violations for every tone, with and without a title", async () => {
    const { container } = render(
      <>
        <InlineAlert tone="info" title="Heads up">
          The import runs overnight.
        </InlineAlert>
        <InlineAlert tone="success">Saved.</InlineAlert>
        <InlineAlert tone="error" title="Could not save">
          Check your connection and try again.
        </InlineAlert>
        <InlineAlert tone="info" density="compact">
          Compact
        </InlineAlert>
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("announces errors assertively with role=alert", () => {
    render(<InlineAlert tone="error">Payment failed</InlineAlert>);
    expect(screen.getByRole("alert")).toHaveTextContent("Payment failed");
  });

  it.each(["info", "success"] as const)("uses role=status for %s", (tone) => {
    render(<InlineAlert tone={tone}>Done</InlineAlert>);
    expect(screen.getByRole("status")).toHaveTextContent("Done");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("renders the title and the body", () => {
    render(
      <InlineAlert tone="info" title="Heads up">
        The import runs overnight.
      </InlineAlert>,
    );
    expect(screen.getByText("Heads up")).toBeInTheDocument();
    expect(screen.getByText("The import runs overnight.")).toBeInTheDocument();
  });

  it("shows the tone with an icon and maps error to the danger tone", () => {
    const { container } = render(<InlineAlert tone="error">Failed</InlineAlert>);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("alert")).toHaveAttribute("data-tone", "danger");
  });

  it("applies density", () => {
    render(
      <InlineAlert tone="info" density="compact">
        Compact
      </InlineAlert>,
    );
    expect(screen.getByRole("status")).toHaveAttribute("data-density", "compact");
  });
});
