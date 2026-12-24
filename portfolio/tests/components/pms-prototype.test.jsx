import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PmsPrototype } from "@/components/demos/PmsPrototype";

vi.mock("next/link", () => ({
  default: ({ href, children }) => <a href={href}>{children}</a>,
}));

afterEach(() => cleanup());

describe("PMS live prototype", () => {
  it("filters dirty collisions and approves a reassignment", () => {
    render(<PmsPrototype />);
    fireEvent.click(screen.getByRole("button", { name: /Dirty collisions 2/ }));
    expect(screen.getAllByText("Marcus Lindqvist").length).toBeGreaterThan(0);
    expect(screen.queryByText("Claire Beaumont")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Approve & Reassign to 312/ }));
    expect(screen.getByRole("status")).toHaveTextContent("Marcus Lindqvist reassigned to room 312.");
    expect(screen.getByRole("button", { name: /Dirty collisions 1/ })).toBeVisible();
  });

  it("completes check-in for an inspected arrival", () => {
    render(<PmsPrototype />);
    fireEvent.click(screen.getByRole("button", { name: "Complete Check-in ↵" }));
    expect(screen.getByRole("status")).toHaveTextContent("Elena Morales checked in to room 402.");
  });

  it("opens the command palette with Control+K and closes it with Escape", () => {
    render(<PmsPrototype />);
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    const dialog = screen.getByRole("dialog", { name: "Command palette" });
    expect(dialog).toBeVisible();
    fireEvent.change(screen.getByLabelText("Search guests, rooms, actions"), { target: { value: "dirty" } });
    expect(dialog).toHaveTextContent("Marcus Lindqvist");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Command palette" })).not.toBeInTheDocument();
  });
});
