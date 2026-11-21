import type { Decorator, Preview } from "@storybook/react-vite";

import { htmlLang, LOCALES } from "../src/i18n";
import type { Locale } from "../src/i18n";
import "../src/tokens.css";
import "./fonts.css";
import "./preview.css";

const withTokens: Decorator = (Story, context) => {
  const root = document.documentElement;
  root.dataset.theme = context.globals.theme as string;
  root.dataset.density = context.globals.density as string;
  return Story();
};

/** The toolbar locale: sets the page language, and the demo stories read it to pass `locale` to the demos. */
const withLocale: Decorator = (Story, context) => {
  document.documentElement.lang = htmlLang(context.globals.locale as Locale);
  return Story();
};

const localeTitles: Record<Locale, string> = {
  en: "English",
  es: "Español (España)",
  fr: "Français (France)",
  pt: "Português (Portugal)",
  pseudo: "Pseudo-locale (+35%)",
};

const preview: Preview = {
  decorators: [withTokens, withLocale],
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
    locale: {
      description: "Language of the demo screens (the components themselves take their strings as props)",
      toolbar: {
        title: "Locale",
        icon: "globe",
        items: LOCALES.map((value) => ({ value, title: localeTitles[value] })),
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "light", density: "comfortable", locale: "en" },
  parameters: {
    layout: "padded",
    backgrounds: { disabled: true },
    a11y: { test: "error" },
  },
};

export default preview;
