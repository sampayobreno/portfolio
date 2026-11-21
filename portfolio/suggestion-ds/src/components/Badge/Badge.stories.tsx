import type { Meta, StoryObj } from "@storybook/react-vite";

import { Badge } from "./Badge";
import type { BadgeProps } from "./Badge";

const meta = {
  title: "Components/Badge",
  component: Badge,
  args: { tone: "neutral", children: "Draft" },
  argTypes: { tone: { control: "inline-radio", options: ["neutral", "info", "warning", "danger", "success"] } },
} satisfies Meta<typeof Badge>;
export default meta;

type Story = StoryObj<typeof meta>;

const tones: Array<{ tone: BadgeProps["tone"]; label: string }> = [
  { tone: "neutral", label: "Draft" },
  { tone: "info", label: "Waiting for supplier" },
  { tone: "warning", label: "Needs review" },
  { tone: "danger", label: "Rejected" },
  { tone: "success", label: "Matched" },
];

export const Playground: Story = {};

export const AllTones: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)" }}>
      {tones.map(({ tone, label }) => (
        <Badge key={tone} tone={tone}>
          {label}
        </Badge>
      ))}
    </div>
  ),
};

export const InText: Story = {
  render: () => (
    <p style={{ margin: 0 }}>
      Invoice INV-2026-0412 is <Badge tone="warning">Needs review</Badge> until the purchase order is attached.
    </p>
  ),
};
