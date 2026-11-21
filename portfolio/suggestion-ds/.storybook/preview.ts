import type { Decorator, Preview } from "@storybook/react-vite";

import "../src/tokens.css";
import "./preview.css";

const withTokens: Decorator = (Story, context) => {
  const root = document.documentElement;
  root.dataset.theme = context.globals.theme as string;
  root.dataset.density = context.globals.density as string;
  return Story();
};

const preview: Preview = {
  decorators: [withTokens],
  globalTypes: {
    theme: {
      description: "Colour theme",
      toolbar: {
        title: "Theme",
        icon: "circlehollow",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
    density: {
      description: "Density",
      toolbar: {
        title: "Density",
        icon: "component",
        items: [
          { value: "comfortable", title: "Comfortable" },
          { value: "compact", title: "Compact" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "light", density: "comfortable" },
  parameters: {
    layout: "padded",
    backgrounds: { disabled: true },
    a11y: { test: "error" },
  },
};

export default preview;
