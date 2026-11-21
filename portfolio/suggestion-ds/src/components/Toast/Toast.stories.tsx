import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Button } from "../Button/Button";
import { ToastProvider, useToast } from "./Toast";
import type { ToastOptions } from "./Toast";

function Demo({ buttons }: { buttons: Array<{ label: string; options: ToastOptions }> }) {
  const toast = useToast();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)" }}>
      {buttons.map(({ label, options }) => (
        <Button key={label} variant="secondary" onClick={() => toast.show(options)}>
          {label}
        </Button>
      ))}
    </div>
  );
}

const meta = {
  title: "Components/Toast",
  component: Demo,
  decorators: [
    (Story) => (
      <ToastProvider>
        <Story />
      </ToastProvider>
    ),
  ],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Demo>;
export default meta;

type Story = StoryObj<typeof meta>;

/** Sticky toasts (duration 0) keep the story stable for screenshots and the a11y check. */
const sticky = { duration: 0 } as const;

export const WithUndo: Story = {
  args: {
    buttons: [
      {
        label: "Approve match",
        options: { tone: "success", message: "Match approved. The supplier was notified.", undo: () => {}, ...sticky },
      },
    ],
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Approve match" }));
    await expect(within(document.body).getByRole("button", { name: "Undo" })).toBeVisible();
  },
};

export const Error: Story = {
  args: { buttons: [{ label: "Save", options: { tone: "error", message: "Could not save. Try again.", ...sticky } }] },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Save" }));
  },
};

export const Info: Story = {
  args: { buttons: [{ label: "Sync", options: { tone: "info", message: "Synced 12 invoices.", ...sticky } }] },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Sync" }));
  },
};

export const Stacked: Story = {
  args: {
    buttons: [
      { label: "Add success", options: { tone: "success", message: "Match approved.", undo: () => {}, ...sticky } },
      { label: "Add error", options: { tone: "error", message: "Could not save.", ...sticky } },
      { label: "Add info", options: { tone: "info", message: "Synced 12 invoices.", ...sticky } },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const name of ["Add success", "Add error", "Add info"]) await userEvent.click(canvas.getByRole("button", { name }));
  },
};

export const AutoDismiss: Story = {
  name: "Auto-dismiss (8 s default)",
  args: { buttons: [{ label: "Show toast", options: { tone: "success", message: "Disappears after 8 seconds, unless hovered or focused." } }] },
};
