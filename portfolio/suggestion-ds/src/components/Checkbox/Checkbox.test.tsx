import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { axe } from "vitest-axe";

import { Checkbox } from "./Checkbox";

describe("Checkbox", () => {
  it("has no axe violations in every state", async () => {
    const { container } = render(
      <>
        <Checkbox label="Plain" name="a" />
        <Checkbox label="Checked" name="a" defaultChecked />
        <Checkbox label="With help" name="b" help="Applies to new invoices" />
        <Checkbox label="With error" name="c" error="This is required" />
        <Checkbox label="Locked" name="d" disabled />
        <Checkbox label="Compact" name="e" density="compact" />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("associates the label with the input", () => {
    render(<Checkbox label="Accept terms" />);
    const input = screen.getByRole("checkbox", { name: "Accept terms" });
    expect(input.tagName).toBe("INPUT");
    expect(screen.getByLabelText("Accept terms")).toBe(input);
  });

  it("clicking the label text activates the input", async () => {
    render(<Checkbox label="Accept terms" />);
    await userEvent.click(screen.getByText("Accept terms"));
    expect(screen.getByLabelText("Accept terms")).toBeChecked();
  });

  it("indeterminate exposes aria-checked=mixed and sets the DOM property", () => {
    render(<Checkbox label="Select all" indeterminate />);
    const box = screen.getByRole("checkbox", { name: "Select all" });
    expect(box).toHaveAttribute("aria-checked", "mixed");
    expect((box as HTMLInputElement).indeterminate).toBe(true);
  });

  it("indeterminate has no axe violations and clears when toggled off", async () => {
    const { container, rerender } = render(<Checkbox label="Select all" indeterminate onChange={() => {}} />);
    expect(await axe(container)).toHaveNoViolations();
    rerender(<Checkbox label="Select all" onChange={() => {}} />);
    const box = screen.getByRole("checkbox") as HTMLInputElement;
    expect(box.indeterminate).toBe(false);
    expect(box).not.toHaveAttribute("aria-checked");
  });

  it("toggles on click", async () => {
    const onChange = vi.fn();
    render(<Checkbox label="Agree" onChange={onChange} />);
    await userEvent.click(screen.getByLabelText("Agree"));
    expect(screen.getByLabelText("Agree")).toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("marks errors with aria-invalid and aria-describedby for help and error", () => {
    render(<Checkbox label="Accept terms" help="Required to continue" error="Accept the terms" />);
    const input = screen.getByLabelText("Accept terms");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Required to continue Accept the terms");
    const message = screen.getByText("Accept the terms");
    expect(message.closest("[data-field-error]")?.querySelector("svg")).not.toBeNull();
  });

  it("is not invalid without an error", () => {
    render(<Checkbox label="Accept terms" />);
    expect(screen.getByLabelText("Accept terms")).not.toHaveAttribute("aria-invalid");
  });

  it("supports disabled, forwards ref and applies density", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Checkbox label="Accept terms" ref={ref} disabled density="compact" />);
    expect(ref.current).toBe(screen.getByLabelText("Accept terms"));
    expect(ref.current).toBeDisabled();
    expect(ref.current?.closest("[data-density]")).toHaveAttribute("data-density", "compact");
  });
});
