import data from "./data/addresses.json";
import type { Address } from "./compareAddress";
import { SIMULATION_NOTICE } from "./simulate";

/**
 * Every string a person reads on this screen, in one place so it can move to i18n later (English only
 * for now). "Automatic suggestion" is fixed by the pattern and comes from the Suggestion component.
 */
export const addressStepCopy = {
  step: "Step 2 of 4",
  title: "Shipping address",
  exampleData: "Example data",
  exampleNote: `${data._notice} The lookup is simulated.`,
  simulationNote: SIMULATION_NOTICE,
  fields: { street: "Street", postcode: "Postcode", city: "City", country: "Country" } satisfies Record<keyof Address, string>,
  /** The options of the country select, by ISO code. */
  countries: [
    { value: "ES", label: "Spain" },
    { value: "FR", label: "France" },
    { value: "PT", label: "Portugal" },
    { value: "IT", label: "Italy" },
  ],
  notEntered: "Not entered",
  changedHint: "changed",
  suggestion: {
    suggested: "Check the address before you use the suggestion.",
    accept: "Use suggestion",
    dismiss: "Keep mine",
  },
  continue: "Continue to payment",
  saved: "Address saved. Next step: payment.",
};
