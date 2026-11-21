import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import type { Locale } from "../i18n";
import { addressCopy } from "./addressCopy";
import { AddressStep } from "./AddressStep";
import type { AddressStepProps } from "./AddressStep";
import { exampleAddresses } from "./addressLookup";

/** Case 2, screen M2. Designed for 390; it stays a centred column up to desktop. */
const viewports = {
  mobile390: { name: "Mobile 390", styles: { width: "390px", height: "844px" }, type: "mobile" },
  mobile320: { name: "Mobile 320", styles: { width: "320px", height: "568px" }, type: "mobile" },
  desktop1440: { name: "Desktop 1440", styles: { width: "1440px", height: "900px" }, type: "desktop" },
} as const;

const meta = {
  title: "Demo/C2",
  component: AddressStep,
  args: { initial: exampleAddresses["valencia-postcode"]!.initial, simulate: { latencyMs: 600 } },
  argTypes: {
    initial: { control: "object" },
    // Not a control: the Locale toolbar (en, es, fr, pt, pseudo) sets it. The Pseudo-localization story sets it by hand.
    locale: { table: { disable: true } },
    simulate: {
      control: "object",
      description: 'Simulated lookup. `latencyMs` is a fixed delay; `force` is "error" or "none". There is no server.',
    },
  },
  parameters: { layout: "fullscreen", viewport: { options: viewports } },
  globals: { viewport: { value: "mobile390", isRotated: false } },
  // A new address or simulation starts the step over, so the controls always show a clean run.
  render: (args: AddressStepProps, { globals }) => {
    const locale = args.locale ?? (globals.locale as Locale);
    return <AddressStep key={`${JSON.stringify(args.initial)}-${locale}-${JSON.stringify(args.simulate)}`} {...args} locale={locale} />;
  },
} satisfies Meta<AddressStepProps>;
export default meta;

type Story = StoryObj<typeof meta>;

/** The postcode does not belong to the city. The suggestion shows yours against the correction. */
export const PostcodeCorrection: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const copy = addressCopy(args.locale ?? (globals.locale as Locale));
    await within(canvasElement).findByRole("button", { name: copy.suggestion.accept });
  },
};

/** Use suggestion fills the fields; Undo puts back exactly what was typed. */
export const UseAndUndo: Story = {
  play: async ({ canvasElement, args, globals }) => {
    // The names come from the same copy the demo renders, so the story also plays under the Locale toolbar.
    const copy = addressCopy(args.locale ?? (globals.locale as Locale));
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: copy.suggestion.accept }));
    await expect(canvas.getByRole("textbox", { name: copy.fields.postcode })).toHaveValue("46004");
    await userEvent.click(canvas.getByRole("button", { name: copy.suggestion.undo }));
    await expect(canvas.getByRole("textbox", { name: copy.fields.postcode })).toHaveValue("46005");
  },
};

/** Only an accent differs ("Malaga" is not "Málaga"). Shown as a change to review. */
export const AccentOnly: Story = { args: { initial: exampleAddresses["malaga-accent"]!.initial } };

/** 60% confidence: a warning and an extra confirmation before Use suggestion applies. */
export const LowConfidence: Story = { args: { initial: exampleAddresses["coruna-low"]!.initial } };

/** Nothing to correct: no suggestion. A normal state. */
export const NoSuggestion: Story = { args: { initial: exampleAddresses["clear-address"]!.initial } };

export const LookupFailed: Story = { args: { simulate: { latencyMs: 300, force: "error" } } };

export const ForcedNone: Story = { args: { simulate: { latencyMs: 300, force: "none" } } };

/**
 * The lookup never answers, so the loading state stays for inspection. The placeholder is as tall as the result of
 * the postcode example (compare with Postcode correction), so Continue does not jump when the answer arrives.
 */
export const Loading: Story = { args: { simulate: { latencyMs: 600_000 } } };

export const At320: Story = { globals: { viewport: { value: "mobile320", isRotated: false } } };

export const OnDesktop: Story = { globals: { viewport: { value: "desktop1440", isRotated: false } } };
