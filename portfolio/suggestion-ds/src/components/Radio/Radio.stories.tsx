import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Radio } from "./Radio";

const meta = {
  title: "Components/Radio",
  component: Radio,
  args: { label: "Accept the suggested purchase order", name: "decision" },
} satisfies Meta<typeof Radio>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Group: Story = {
  render: () => (
    <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
      <legend style={{ fontWeight: "var(--font-weight-medium)", marginBlockEnd: "var(--space-2)" }}>Decision</legend>
      <Radio name="decision-group" value="accept" label="Accept the suggested purchase order" defaultChecked />
      <Radio name="decision-group" value="edit" label="Pick a different purchase order" />
      <Radio name="decision-group" value="dismiss" label="Dismiss, no match" help="The invoice moves to manual review." />
    </fieldset>
  ),
};

// There is no Hover story on purpose: Storybook cannot apply :hover without faking it. The hover style is plain
// CSS (`:hover`); scripts/a11y-report.mjs hovers each control with a real mouse and runs axe on it.
export const Focus: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("radio")).toHaveFocus();
  },
};

export const Checked: Story = { args: { defaultChecked: true } };

export const Error: Story = { args: { error: "Choose how to resolve this exception." } };

export const Disabled: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--space-1)" }}>
      <Radio {...args} name="disabled-a" disabled />
      <Radio {...args} name="disabled-b" disabled defaultChecked />
    </div>
  ),
};

export const Compact: Story = { args: { density: "compact" } };
