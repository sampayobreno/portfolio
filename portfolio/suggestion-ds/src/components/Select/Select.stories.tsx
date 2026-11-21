import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Select } from "./Select";

const meta = {
  title: "Components/Select",
  component: Select,
  args: {
    label: "Currency",
    options: [
      { value: "eur", label: "Euro (EUR)" },
      { value: "usd", label: "US dollar (USD)" },
      { value: "gbp", label: "Pound sterling (GBP)", disabled: true },
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: 360 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Select>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithHelp: Story = { args: { help: "Used for every line on this invoice." } };

// There is no Hover story on purpose: Storybook cannot apply :hover without faking it. The hover style is plain
// CSS (`:hover`); scripts/a11y-report.mjs hovers each control with a real mouse and runs axe on it.
export const Focus: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByLabelText("Currency")).toHaveFocus();
  },
};

export const Error: Story = { args: { error: "Choose the invoice currency.", help: "Used for every line on this invoice." } };

export const Disabled: Story = { args: { disabled: true, help: "Locked after approval." } };

export const Compact: Story = { args: { density: "compact" } };
