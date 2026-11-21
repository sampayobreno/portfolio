import { render, screen } from "@testing-library/react";
import { axe } from "vitest-axe";

import { Badge } from "./Badge";

const tones = ["neutral", "info", "warning", "danger", "success"] as const;

describe("Badge", () => {
  it("has no axe violations for every tone", async () => {
    const { container } = render(
      <>
        {tones.map((tone) => (
          <Badge key={tone} tone={tone}>
            {tone} status
          </Badge>
        ))}
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("always renders its text and exposes the tone", () => {
    render(<Badge tone="warning">Needs review</Badge>);
    const badge = screen.getByText("Needs review").closest(".sds-badge");
    expect(badge).toHaveAttribute("data-tone", "warning");
    expect(badge).toHaveTextContent("Needs review");
  });

  it.each(tones)("shows the %s tone with a decorative icon, not colour alone", (tone) => {
    const { container } = render(<Badge tone={tone}>Label</Badge>);
    const icon = container.querySelector("svg");
    expect(icon).not.toBeNull();
    expect(icon).toHaveAttribute("aria-hidden", "true");
  });

  it("uses a different icon shape per tone", () => {
    const shapes = tones.map((tone) => {
      const { container, unmount } = render(<Badge tone={tone}>Label</Badge>);
      const markup = container.querySelector("svg")!.innerHTML;
      unmount();
      return markup;
    });
    expect(new Set(shapes).size).toBe(tones.length);
  });

  it("forwards extra attributes and merges className", () => {
    render(
      <Badge tone="info" data-testid="b" className="extra">
        Info
      </Badge>,
    );
    expect(screen.getByTestId("b")).toHaveClass("sds-badge", "extra");
  });
});
