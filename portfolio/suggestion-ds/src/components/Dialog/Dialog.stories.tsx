import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import type { ReactNode } from "react";
import { expect, userEvent, within } from "storybook/test";

import { Button } from "../Button/Button";
import { TextField } from "../TextField/TextField";
import { Dialog } from "./Dialog";

interface DemoProps {
  title: string;
  destructive?: boolean;
  density?: "compact" | "comfortable";
  openLabel: string;
  children: (close: () => void) => ReactNode;
}

function Demo({ title, destructive, density, openLabel, children }: DemoProps) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button variant={destructive ? "danger" : "secondary"} onClick={() => setOpen(true)}>
        {openLabel}
      </Button>
      <Dialog open={open} onClose={close} title={title} destructive={destructive} density={density}>
        {children(close)}
      </Dialog>
    </>
  );
}

const meta = {
  title: "Components/Dialog",
  component: Demo,
  args: { title: "Add a note", openLabel: "Add note", children: (close: () => void): ReactNode => <Button variant="secondary" onClick={close}>Close</Button> },
} satisfies Meta<typeof Demo>;
export default meta;

type Story = StoryObj<typeof meta>;

const actions = { display: "flex", justifyContent: "flex-end", gap: "var(--space-2)", flexWrap: "wrap" } as const;

async function openFrom(canvasElement: HTMLElement, name: string) {
  await userEvent.click(within(canvasElement).getByRole("button", { name }));
}

export const Default: Story = {
  args: {
    children: (close) => (
      <>
        <TextField label="Note" help="Visible to your team only." />
        <div style={actions}>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button variant="primary" onClick={close}>
            Save note
          </Button>
        </div>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    await openFrom(canvasElement, "Add note");
    await expect(within(document.body).getByRole("textbox", { name: "Note" })).toHaveFocus();
  },
};

export const Destructive: Story = {
  args: {
    title: "Discard this match?",
    destructive: true,
    openLabel: "Discard match",
    children: (close) => (
      <>
        <p style={{ margin: 0 }}>The suggested match for INV-2026-0412 is removed. You can match it by hand afterwards.</p>
        <div style={actions}>
          <Button variant="secondary" onClick={close} data-autofocus="">
            Keep match
          </Button>
          <Button variant="danger" onClick={close}>
            Discard match
          </Button>
        </div>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    await openFrom(canvasElement, "Discard match");
    await expect(within(document.body).getByRole("button", { name: "Keep match" })).toHaveFocus();
  },
};

export const Compact: Story = {
  args: { ...Default.args, density: "compact" },
  play: async ({ canvasElement }) => {
    await openFrom(canvasElement, "Add note");
  },
};

export const LongContent: Story = {
  args: {
    title: "Review the supplier terms",
    openLabel: "Review terms",
    children: (close) => (
      <>
        {Array.from({ length: 14 }, (_, i) => (
          <p key={i} style={{ margin: 0 }}>
            Clause {i + 1}. Payment is due within thirty days of the invoice date unless a purchase order says otherwise.
          </p>
        ))}
        <div style={actions}>
          <Button variant="primary" onClick={close}>
            Close
          </Button>
        </div>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    await openFrom(canvasElement, "Review terms");
  },
};
