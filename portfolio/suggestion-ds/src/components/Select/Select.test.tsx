import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { axe } from "vitest-axe";

import { Select } from "./Select";

const options = [
  { value: "eur", label: "Euro" },
  { value: "usd", label: "US dollar" },
];

describe("Select", () => {
  it("has no axe violations in every state", async () => {
    const { container } = render(
      <>
        <Select label="Currency" options={options} />
        <Select label="With help" options={options} help="Pick one" />
        <Select label="With error" options={options} error="Choose a currency" />
        <Select label="Locked" options={options} disabled />
        <Select label="Compact" options={options} density="compact" />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("associates the label and renders the options", () => {
    render(<Select label="Currency" options={options} />);
    const select = screen.getByRole("combobox", { name: "Currency" });
    expect(select.tagName).toBe("SELECT");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Euro", "US dollar"]);
  });

  it("changes value", async () => {
    const onChange = vi.fn();
    render(<Select label="Currency" options={options} onChange={onChange} />);
    await userEvent.selectOptions(screen.getByLabelText("Currency"), "usd");
    expect(screen.getByLabelText<HTMLSelectElement>("Currency").value).toBe("usd");
    expect(onChange).toHaveBeenCalled();
  });

  it("marks errors with aria-invalid and aria-describedby for help and error", () => {
    render(<Select label="Currency" options={options} help="Pick one" error="Choose a currency" />);
    const select = screen.getByLabelText("Currency");
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(select).toHaveAccessibleDescription("Pick one Choose a currency");
    const message = screen.getByText("Choose a currency");
    expect(message.closest("[data-field-error]")?.querySelector("svg")).not.toBeNull();
  });

  it("is not invalid without an error", () => {
    render(<Select label="Currency" options={options} />);
    expect(screen.getByLabelText("Currency")).not.toHaveAttribute("aria-invalid");
  });

  it("supports disabled options, forwards ref and density", () => {
    const ref = createRef<HTMLSelectElement>();
    render(
      <Select
        label="Currency"
        ref={ref}
        density="compact"
        options={[...options, { value: "gbp", label: "Pound", disabled: true }]}
      />,
    );
    expect(ref.current).toBe(screen.getByLabelText("Currency"));
    expect(screen.getByRole("option", { name: "Pound" })).toBeDisabled();
    expect(ref.current?.closest("[data-density]")).toHaveAttribute("data-density", "compact");
  });
});
