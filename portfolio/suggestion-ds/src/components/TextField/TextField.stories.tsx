import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { TextField } from "./TextField";

const meta = {
  title: "Components/TextField",
  component: TextField,
  args: { label: "Invoice number", placeholder: "INV-2026-0412" },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: 360 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TextField>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithHelp: Story = { args: { help: "Printed top right on the supplier invoice." } };

export const PrefixAndSuffix: Story = {
  args: { label: "Net amount", prefix: "EUR", suffix: "/ month", type: "number", defaultValue: 1240 },
};

// There is no Hover story on purpose: Storybook cannot apply :hover without faking it. The hover style is plain
// CSS (`:hover`); scripts/a11y-report.mjs hovers each control with a real mouse and runs axe on it.
export const Focus: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByLabelText("Invoice number")).toHaveFocus();
  },
};

export const Error: Story = {
  args: { error: "Enter an invoice number in the format INV-YYYY-NNNN.", defaultValue: "412" },
};

export const ErrorWithHelp: Story = {
  args: { help: "Printed top right on the supplier invoice.", error: "This invoice number already exists.", defaultValue: "INV-2026-0412" },
};

export const Disabled: Story = { args: { disabled: true, defaultValue: "INV-2026-0412", help: "Locked after approval." } };

export const Compact: Story = { args: { density: "compact", help: "Compact density, 32px control." } };
