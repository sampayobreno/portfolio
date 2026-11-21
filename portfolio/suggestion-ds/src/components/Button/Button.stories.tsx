import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Button } from "./Button";
import type { ButtonVariant } from "./Button";

const meta = {
  title: "Components/Button",
  component: Button,
  args: { variant: "primary", children: "Approve match" },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "secondary", "ghost", "danger"] },
    density: { control: "inline-radio", options: [undefined, "compact", "comfortable"] },
  },
} satisfies Meta<typeof Button>;
export default meta;

type Story = StoryObj<typeof meta>;

const variants: ButtonVariant[] = ["primary", "secondary", "ghost", "danger"];

export const Playground: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)" }}>
      {variants.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

// There is no Hover story on purpose: Storybook cannot apply :hover without faking it. The hover style is plain
// CSS (`:hover`); scripts/a11y-report.mjs hovers each control with a real mouse and runs axe on it.
export const Focus: Story = {
  args: { variant: "primary", children: "Keyboard focus" },
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("button")).toHaveFocus();
  },
};

export const Disabled: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)" }}>
      {variants.map((variant) => (
        <Button key={variant} {...args} variant={variant} disabled>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

export const Loading: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)" }}>
      {variants.map((variant) => (
        <Button key={variant} {...args} variant={variant} loading>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

export const Densities: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)", alignItems: "center" }}>
      <Button {...args} density="comfortable">
        Comfortable
      </Button>
      <Button {...args} density="compact">
        Compact
      </Button>
    </div>
  ),
};
