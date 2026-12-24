import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FigmaFrame } from "@/components/site/FigmaFrame";

vi.mock("next/image", () => ({
  default: ({ alt, src, width, height, className }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} width={width} height={height} className={className} />
  ),
}));

afterEach(() => cleanup());

describe("Figma screen lightbox", () => {
  it("opens the fullscreen viewer and closes it with Escape", () => {
    render(
      <FigmaFrame
        src="/images/work/pms-check-in/02-arrivals-desk.png"
        alt="Live arrivals desk"
        caption="02 · Single-Surface Live Arrivals Desk"
        figmaHref="https://www.figma.com/design/QJAkEvSXxVvoU9nuLs2tfr?node-id=2-2"
        width={1440}
        height={900}
      />,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Enlarge: 02 · Single-Surface Live Arrivals Desk" }));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeVisible();
    expect(dialog).toHaveTextContent("02 · Single-Surface Live Arrivals Desk");
    expect(screen.getByRole("link", { name: "Open Figma frame ↗" })).toHaveAttribute(
      "href",
      "https://www.figma.com/design/QJAkEvSXxVvoU9nuLs2tfr?node-id=2-2",
    );
    expect(dialog.querySelector("a")).toHaveAttribute(
      "href",
      "https://www.figma.com/design/QJAkEvSXxVvoU9nuLs2tfr?node-id=2-2",
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
