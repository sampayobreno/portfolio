import type { Meta, StoryObj } from "@storybook/react-vite";

import { InlineAlert } from "./InlineAlert";

const meta = {
  title: "Components/InlineAlert",
  component: InlineAlert,
  args: { tone: "info", title: "Import runs overnight", children: "New suppliers appear tomorrow morning." },
  argTypes: {
    tone: { control: "inline-radio", options: ["info", "success", "error"] },
    density: { control: "inline-radio", options: [undefined, "compact", "comfortable"] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: 560 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof InlineAlert>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Info: Story = {};

export const Success: Story = { args: { tone: "success", title: "Match approved", children: "The supplier was notified." } };

export const Error: Story = {
  args: { tone: "error", title: "Could not save", children: "Check your connection and try again. Your changes are kept on this page." },
};

export const WithoutTitle: Story = { args: { title: undefined, children: "Totals update when you change a filter." } };

export const Compact: Story = { args: { density: "compact" } };

export const AllTones: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <InlineAlert tone="info" title="Import runs overnight">
        New suppliers appear tomorrow morning.
      </InlineAlert>
      <InlineAlert tone="success" title="Match approved">
        The supplier was notified.
      </InlineAlert>
      <InlineAlert tone="error" title="Could not save">
        Check your connection and try again.
      </InlineAlert>
    </div>
  ),
};
