import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { axe } from "vitest-axe";

import { Radio } from "./Radio";

describe("Radio", () => {
  it("has no axe violations in every state", async () => {
    const { container } = render(
      <>
        <Radio label="Plain" name="a" />
        <Radio label="Checked" name="a" defaultChecked />
        <Radio label="With help" name="b" help="Applies to new invoices" />
        <Radio label="With error" name="c" error="This is required" />
        <Radio label="Locked" name="d" disabled />
        <Radio label="Compact" name="e" density="compact" />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("associates the label with the input", () => {
    render(<Radio label="Accept terms" />);
    const input = screen.getByRole("radio", { name: "Accept terms" });
    expect(input.tagName).toBe("INPUT");
    expect(screen.getByLabelText("Accept terms")).toBe(input);
  });

  it("clicking the label text activates the input", async () => {
    render(<Radio label="Accept terms" />);
    await userEvent.click(screen.getByText("Accept terms"));
    expect(screen.getByLabelText("Accept terms")).toBeChecked();
  });

  it("selects on click and only one of a group stays selected", async () => {
    render(
      <>
        <Radio label="Weekly" name="cadence" value="w" />
        <Radio label="Monthly" name="cadence" value="m" />
      </>,
    );
    await userEvent.click(screen.getByLabelText("Weekly"));
    await userEvent.click(screen.getByLabelText("Monthly"));
    expect(screen.getByLabelText("Weekly")).not.toBeChecked();
    expect(screen.getByLabelText("Monthly")).toBeChecked();
  });

  it("marks errors with aria-invalid and aria-describedby for help and error", () => {
    render(<Radio label="Accept terms" help="Required to continue" error="Accept the terms" />);
    const input = screen.getByLabelText("Accept terms");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Required to continue Accept the terms");
    const message = screen.getByText("Accept the terms");
    expect(message.closest("[data-field-error]")?.querySelector("svg")).not.toBeNull();
  });

  it("is not invalid without an error", () => {
    render(<Radio label="Accept terms" />);
    expect(screen.getByLabelText("Accept terms")).not.toHaveAttribute("aria-invalid");
  });

  it("supports disabled, forwards ref and applies density", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Radio label="Accept terms" ref={ref} disabled density="compact" />);
    expect(ref.current).toBe(screen.getByLabelText("Accept terms"));
    expect(ref.current).toBeDisabled();
    expect(ref.current?.closest("[data-density]")).toHaveAttribute("data-density", "compact");
  });
});
