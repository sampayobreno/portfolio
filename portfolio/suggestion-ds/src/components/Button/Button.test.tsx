import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { axe } from "vitest-axe";

import { Button } from "./Button";

describe("Button", () => {
  it.each(["primary", "secondary", "ghost", "danger"] as const)("has no axe violations (%s)", async (variant) => {
    const { container } = render(<Button variant={variant}>Save</Button>);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("has no axe violations when disabled or loading", async () => {
    const { container } = render(
      <>
        <Button variant="primary" disabled>
          Disabled
        </Button>
        <Button variant="secondary" loading>
          Loading
        </Button>
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("renders a real button named by its children, type=button by default", () => {
    render(<Button variant="primary">Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveAttribute("data-variant", "primary");
  });

  it("calls onClick when idle", async () => {
    const onClick = vi.fn();
    render(
      <Button variant="primary" onClick={onClick}>
        Save
      </Button>,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("loading sets aria-busy and blocks click and keyboard activation", async () => {
    const onClick = vi.fn();
    render(
      <Button variant="primary" loading onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    fireEvent.click(button);
    button.focus();
    await userEvent.keyboard("{Enter}");
    expect(onClick).not.toHaveBeenCalled();
  });

  it("loading does not submit the surrounding form", async () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button variant="primary" type="submit" loading>
          Send
        </Button>
      </form>,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("is not busy when idle", () => {
    render(<Button variant="primary">Save</Button>);
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-busy");
  });

  it("disabled blocks click", async () => {
    const onClick = vi.fn();
    render(
      <Button variant="primary" disabled onClick={onClick}>
        Save
      </Button>,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("applies density and forwards ref and native attributes", () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button variant="ghost" density="compact" ref={ref} data-testid="b" aria-label="Close">
        x
      </Button>,
    );
    expect(ref.current).toBe(screen.getByTestId("b"));
    expect(ref.current).toHaveAttribute("data-density", "compact");
    expect(ref.current).toHaveAccessibleName("Close");
  });
});
