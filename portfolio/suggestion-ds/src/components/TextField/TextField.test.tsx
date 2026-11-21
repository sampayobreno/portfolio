import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { axe } from "vitest-axe";

import { TextField } from "./TextField";

describe("TextField", () => {
  it("has no axe violations in every state", async () => {
    const { container } = render(
      <>
        <TextField label="Name" />
        <TextField label="Amount" help="Net of VAT" prefix="EUR" suffix="/ month" />
        <TextField label="Email" error="Enter a valid email" help="We never share it" />
        <TextField label="Locked" disabled />
        <TextField label="Compact" density="compact" />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("associates the label with the input", () => {
    render(<TextField label="Invoice number" />);
    const input = screen.getByLabelText("Invoice number");
    expect(input.tagName).toBe("INPUT");
    expect(screen.getByRole("textbox", { name: "Invoice number" })).toBe(input);
  });

  it("respects a custom id", () => {
    render(<TextField label="Name" id="custom" />);
    expect(screen.getByLabelText("Name")).toHaveAttribute("id", "custom");
  });

  it("describes the input with help text", () => {
    render(<TextField label="Name" help="As on the invoice" />);
    const input = screen.getByLabelText("Name");
    expect(input).toHaveAccessibleDescription("As on the invoice");
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("marks errors with aria-invalid and aria-describedby, keeping help and error together", () => {
    render(<TextField label="Email" help="We never share it" error="Enter a valid email" />);
    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("We never share it Enter a valid email");
    const ids = (input.getAttribute("aria-describedby") ?? "").split(" ");
    expect(ids).toHaveLength(2);
    ids.forEach((id) => expect(document.getElementById(id)).toBeInTheDocument());
  });

  it("shows the error as text with an icon, never colour alone", () => {
    render(<TextField label="Email" error="Enter a valid email" />);
    const message = screen.getByText("Enter a valid email");
    expect(message.closest("[data-field-error]")?.querySelector("svg")).not.toBeNull();
    expect(message.closest("[data-field-error]")?.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("keeps a consumer aria-describedby", () => {
    render(
      <>
        <p id="extra">Extra context</p>
        <TextField label="Name" aria-describedby="extra" help="Help" />
      </>,
    );
    expect(screen.getByLabelText("Name")).toHaveAccessibleDescription("Extra context Help");
  });

  it("focuses the input when the box around it is pressed (padding, prefix, suffix), so the whole box is the target", async () => {
    const user = userEvent.setup();
    render(<TextField label="Amount" prefix="EUR" suffix="/ month" />);
    const input = screen.getByLabelText("Amount");
    const box = input.closest(".sds-field__control") as HTMLElement;
    await user.click(box);
    expect(input).toHaveFocus();
    input.blur();
    await user.click(screen.getByText("EUR"));
    expect(input).toHaveFocus();
    input.blur();
    await user.click(screen.getByText("/ month"));
    expect(input).toHaveFocus();
  });

  it("does not focus a disabled input when its box is pressed", async () => {
    const user = userEvent.setup();
    render(<TextField label="Locked" disabled />);
    await user.click(screen.getByLabelText("Locked").closest(".sds-field__control") as HTMLElement);
    expect(screen.getByLabelText("Locked")).not.toHaveFocus();
  });

  it("renders prefix and suffix", () => {
    render(<TextField label="Amount" prefix="EUR" suffix="/ month" />);
    expect(screen.getByText("EUR")).toBeInTheDocument();
    expect(screen.getByText("/ month")).toBeInTheDocument();
  });

  it("accepts typing, forwards ref and native props, applies density", async () => {
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();
    render(<TextField label="Name" ref={ref} onChange={onChange} placeholder="Jane" density="compact" required />);
    const input = screen.getByLabelText(/Name/);
    expect(ref.current).toBe(input);
    expect(input).toBeRequired();
    await userEvent.type(input, "ab");
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(input.closest("[data-density]")).toHaveAttribute("data-density", "compact");
  });

  it("supports disabled", () => {
    render(<TextField label="Locked" disabled />);
    expect(screen.getByLabelText("Locked")).toBeDisabled();
  });
});
