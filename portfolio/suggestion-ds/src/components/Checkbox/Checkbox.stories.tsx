import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Checkbox } from "./Checkbox";

const meta = {
  title: "Components/Checkbox",
  component: Checkbox,
  args: { label: "Notify the requester when approved" },
} satisfies Meta<typeof Checkbox>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Checked: Story = { args: { defaultChecked: true } };

export const Indeterminate: Story = { args: { label: "Select all exceptions", indeterminate: true, help: "2 of 5 selected." } };

export const Hover: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.hover(within(canvasElement).getByText("Notify the requester when approved"));
  },
};

export const Focus: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("checkbox")).toHaveFocus();
  },
};

export const WithHelp: Story = { args: { help: "Sends one email, not one per line." } };

export const Error: Story = { args: { label: "I confirm the match is correct", error: "Confirm the match before approving." } };

export const Disabled: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--space-1)" }}>
      <Checkbox {...args} disabled />
      <Checkbox {...args} disabled defaultChecked />
      <Checkbox {...args} disabled indeterminate />
    </div>
  ),
};

export const Compact: Story = { args: { density: "compact" } };
