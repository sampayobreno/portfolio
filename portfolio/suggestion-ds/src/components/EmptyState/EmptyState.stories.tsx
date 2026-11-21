import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button } from "../Button/Button";
import { EmptyState } from "./EmptyState";

const meta = {
  title: "Components/EmptyState",
  component: EmptyState,
  args: { title: "No exceptions to review" },
  argTypes: { density: { control: "inline-radio", options: [undefined, "compact", "comfortable"] } },
} satisfies Meta<typeof EmptyState>;
export default meta;

type Story = StoryObj<typeof meta>;

export const TitleOnly: Story = {};

export const WithDescription: Story = {
  args: { description: "Every invoice from this week matched its purchase order." },
};

export const WithAction: Story = {
  args: {
    title: "No results for these filters",
    description: "Try a wider date range or remove a supplier.",
    action: <Button variant="secondary">Clear filters</Button>,
  },
};

export const Compact: Story = { args: { ...WithAction.args, density: "compact" } };
