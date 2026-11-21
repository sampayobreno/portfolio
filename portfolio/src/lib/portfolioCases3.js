/*
 * Portfolio cases: three independent concept projects (21 Nov 2026).
 *
 * They replace the four example projects (src/lib/exampleProjects.js, kept in the repo and
 * reversible) in every public listing and route. Honesty rules, binding for every sentence here:
 * - These are concept projects with fictional data. No client, no real users, no adoption and
 *   no business results are claimed.
 * - The only numbers cited come from suggestion-ds/docs/a11y-report.md (axe runs, layout checks)
 *   and from `npm test` in suggestion-ds. Anything that needs people (the 5-person test,
 *   VoiceOver, NVDA) reads "To be validated".
 * - The Figma library is not built yet. The pipeline is tokens.json to CSS, Figma library: pending.
 * - demoHref, storybookHref and githubHref stay undefined until something is published; the case
 *   page renders a button only for an href that is set.
 * - French routes show the English case with a short French notice (spec decision 8).
 * Draft copy: Task 10 expands it and writes the "AI in the process" section after approval.
 */

export const PORTFOLIO_CASE_SLUGS = ["invoice-exceptions", "address-correction", "one-pattern-two-products"];

export const FR_CASE_NOTICE = "Cette étude de cas est disponible en anglais.";

const SITE = "https://brenosampaio.vercel.app";

export const CASE_SECTIONS = [
  ["problem", "Problem"],
  ["evidence", "Evidence"],
  ["options", "Options"],
  ["decisions", "Key decisions"],
  ["solution", "Solution"],
  ["outcomes", "Outcomes"],
  ["reflection", "Reflection"],
];

const TEAM = "Solo concept project. Implementation assisted by AI (Claude)";
const STATUS = "Concept project · fictional data";

const cases = [
  {
    slug: "invoice-exceptions",
    title: "Invoice Exceptions",
    headline: "The system suggests the purchase order. The person decides.",
    sector: "Finance operations · Desktop tool",
    year: "2026",
    role: "Product designer · design and prototyping in code",
    mock: "match",
    status: "concept",
    summary:
      "An invoice arrives with no matching purchase order. The tool suggests the most likely one and shows why; the accounts payable clerk accepts, edits or dismisses it. A concept project with fictional data, built with the Suggestion design system.",
    snapshot: [
      ["Product", "Exception detail screen, desktop"],
      ["Role", "Product design, prototyping in code"],
      ["Team", TEAM],
      ["Status", STATUS],
    ],
    sections: {
      problem:
        "In accounts payable, an invoice that cannot be matched to a purchase order stops the payment run. The clerk searches orders by supplier, amount and date, often across several tabs, and then has to judge whether the best candidate is close enough. The cost is not only time: a wrong match is paid, and found later.",
      evidence:
        "This is a concept project, so there was no fieldwork and no client data. The framing is desk work: I wrote the scenario myself and designed against invented but realistic records: an invoice with a supplier, an amount and a date, and several candidate orders that differ in small ways. Nothing here has been tested with accounts payable staff. To be validated.",
      options:
        "Three ways to treat the unmatched invoice were compared: match silently above a confidence threshold, show a ranked list with no recommendation, or suggest one order and show the reasons. Silent matching takes the judgement away from the person. A bare list leaves all the work with them. One suggestion with its evidence keeps the decision human and still saves the search.",
      decisions: [
        ["One suggestion, with its evidence", "The most likely order is shown with the fields that agree and the ones that do not (supplier, amount, date, currency), so the clerk checks reasons rather than trusting a score."],
        ["Dismissing is as easy as accepting", "Accept and Dismiss share the same weight and sit side by side. Edit is a lighter action next to them: it opens the match instead of forcing a yes or a no. The label \u201cAutomatic suggestion\u201d is always visible."],
        ["Every acceptance can be undone", "Accepting shows a toast with Undo that stays long enough to be used, and the change is announced to assistive technology."],
      ],
      solution:
        "The exception detail screen: the invoice on one side, the suggested order and its evidence beside it, and the three actions below (Accept and Dismiss carry the same weight; Edit is a lighter action beside them). It runs as a working demo built from the design system\u2019s own components (table, badges, radio, dialog, toast and the Suggestion pattern in its card variant). The pattern has seven states, from loading to dismissed, and the demo works in English, Spanish, French and Portuguese. At 1024 px it collapses to one column.",
      outcomes:
        "No business result is claimed: there are no users and no real invoices. What exists, and was checked by script: a working demo on fictional data, zero axe violations across all 101 of the design system\u2019s Storybook stories, this demo among them (224 runs: both themes, plus hover), and every layout check at 1440 and 1024 px passing. Usability with accounts payable staff: To be validated. Screen reader behaviour in VoiceOver and NVDA: To be validated.",
      reflection:
        "The hardest decision was the dismiss action. Making acceptance the loud default would have been easy and would have looked faster. Giving Dismiss the same weight as Accept costs a little speed and keeps the pattern honest. With people available, the first thing to test is whether clerks read the evidence or just press Accept.",
    },
  },
  {
    slug: "address-correction",
    title: "Address Correction",
    headline: "Suggest the fix. Let the shopper keep their own address.",
    sector: "E-commerce · Mobile checkout",
    year: "2026",
    role: "Product designer · design and prototyping in code",
    mock: "address",
    status: "concept",
    summary:
      "A shopper types a shipping address and the checkout suggests a correction, such as a postcode that does not match the city. They can use the suggestion or keep their own. A concept project with fictional data, built with the Suggestion design system.",
    snapshot: [
      ["Product", "Address step of a checkout, mobile"],
      ["Role", "Product design, prototyping in code"],
      ["Team", TEAM],
      ["Status", STATUS],
    ],
    sections: {
      problem:
        "A typed shipping address can be wrong in small ways: a postcode that does not belong to the city, a missing accent. A checkout that silently rewrites it risks sending the parcel somewhere the shopper did not choose. One that ignores the problem risks a failed delivery.",
      evidence:
        "As in the first case, nothing here comes from a real shop or real shoppers. The scenarios were designed and then built as states: a postcode that disagrees with the city, an accent-only difference, a low-confidence match, a lookup that fails and a lookup that is still loading. The lookup is simulated with fictional addresses. Testing with people: To be validated.",
      options:
        "Three treatments were compared: correct the address automatically, block the step with an error, or suggest the correction next to what was typed. Automatic correction hides a decision that belongs to the shopper. An error costs a step and tells them nothing useful. A suggestion shows what would change and leaves the choice with them.",
      decisions: [
        ["Show what changed, not only the result", "The suggested address is shown beside the typed one, with the differing parts named, so the shopper sees the change before choosing."],
        ["\u201cKeep mine\u201d is a first-class action", "Use suggestion and Keep mine have the same size and weight. Low confidence adds a warning and asks for a confirmation before the suggestion can be used."],
        ["The suggestion slot keeps its room", "While the lookup loads, the slot is as tall as the result will be, so the Continue button does not jump when the answer arrives."],
      ],
      solution:
        "The address step of a mobile checkout at 390 px, with touch targets of at least 44 by 44 px. It is a working demo built from the design system: text fields, a select, an inline alert, and the Suggestion pattern in its inline variant with an in-place Undo. It works in English, Spanish, French and Portuguese, and in a pseudo-localised language that is 30 to 40 percent longer.",
      outcomes:
        "No business result is claimed. Checked by script: no horizontal overflow at 390 and 320 px in five languages and five states (50 combinations), a smallest target of 44 by 44 px, and a layout shift of 0 px when the suggestion arrives (budget 4 px, 20 combinations). Usability with real shoppers: To be validated.",
      reflection:
        "The first version reserved only the height of a loading bar, and the Continue button jumped by more than 400 px when the suggestion arrived. A scripted layout check caught it, and the fix was to make the loading state mirror the result. Next time the loading state is designed together with the result, not after it.",
    },
  },
  {
    slug: "one-pattern-two-products",
    title: "One Pattern, Two Products",
    headline: "A small design system, built around one pattern.",
    sector: "Design systems · Design engineering",
    year: "2026",
    role: "Product designer · system design and engineering in code",
    mock: "tokens",
    status: "concept",
    summary:
      "Both products rely on the same behaviour: an automatic suggestion that a person confirms. Instead of building it twice, it became a design system: tokens, ten React and TypeScript components (the Suggestion pattern is the tenth), Storybook and six rules for the pattern.",
    snapshot: [
      ["Product", "Design system and pattern"],
      ["Role", "Design system, design engineering"],
      ["Team", TEAM],
      ["Status", STATUS],
    ],
    sections: {
      problem:
        "Invoice Exceptions and Address Correction ask for the same thing: show a suggestion, say why, let the person accept, edit or refuse, and let them undo. Built separately, the two screens would drift apart in wording, focus handling and states, and neither would be tested properly. The question was how small a system could be and still make both screens honest.",
      evidence:
        "What was measured, not estimated: 546 unit and component tests in 21 files pass in the design system, Storybook holds 101 stories, and an automated axe scan found 0 violations across 224 runs (light and dark themes, plus hover). The first layout pass failed 6 of 19 checks: three were real product problems, since fixed, and three were mistakes in my own measuring script. The final run passes 20 of 20. This is an automated check only and not a claim of WCAG conformance.",
      options:
        "Three structures were considered: copy the pattern into each product, one component per variant (inline and card), or one component with a variant and an explicit state. Copying lets the products drift. Two components duplicate the rules. One component with a variant and seven named states (loading, suggested, low confidence, accepted, dismissed, error, none) keeps the rules in one place, at the price of a larger API.",
      decisions: [
        ["Tokens come first", "Colour, type, space and radius live in one tokens.json that is turned into CSS by a script. Figma library: pending. The plan is for the Figma variables to be pushed from this same tokens.json, but the Figma library does not exist yet, so only the tokens.json to CSS side is built."],
        ["Six rules, enforced in the component", "Never applied alone; always show why; dismissing is as easy as accepting; accepting can be undone; no suggestion is a normal state; an honest \u201cAutomatic suggestion\u201d label. Each rule is tied to a test."],
        ["Accessibility is a gate, not a note", "Dialog traps and returns focus, toasts are announced from a live region that already exists, status never relies on colour alone, and targets are 24 px or more (44 px on mobile)."],
      ],
      solution:
        "A pipeline from tokens.json to CSS, ten React and TypeScript components (the Suggestion pattern is the tenth) with their stories, two demos built on top (Invoice Exceptions and Address Correction), a pseudo-localisation story and an accessibility report that can be re-run with one command.",
      outcomes:
        "No adoption is claimed: this is a system for two concept products, not a published library. The tests, the story count and the scan results above are the measured part. The five-person test, keyboard walk-through by a person, and VoiceOver and NVDA checks: To be validated. The Figma library: pending.",
      reflection:
        "Writing the six rules before the component made the API smaller than I expected. The scripted checks were also more useful as a source of honest findings than as a green light: the first run failed, and the failures changed the product.",
    },
  },
];

function localise(item, lang) {
  const base = { ...item, contentLang: "en" };
  return lang === "fr" ? { ...base, notice: FR_CASE_NOTICE } : base;
}

export function getPortfolioCases(lang = "en") {
  return cases.map((item) => localise(item, lang));
}

export function getPortfolioCase(slug, lang = "en") {
  return getPortfolioCases(lang).find((item) => item.slug === slug);
}

export function getCaseMetadata(slug, lang = "en") {
  const item = getPortfolioCase(slug, lang);
  if (!item) return {};
  const metadata = {
    title: `${item.title} — ${item.headline}`,
    description: item.summary,
  };
  if (lang === "fr") {
    // The French route renders the same English text: one signal only, the canonical points at the English page.
    // Alternates mirror the English route, so en and fr never contradict each other.
    return { ...metadata, robots: { index: true, follow: true }, alternates: { canonical: `/work/${slug}`, languages: { "en-CA": `/work/${slug}`, "fr-CA": `/fr/work/${slug}` } } };
  }
  return { ...metadata, robots: { index: true, follow: true }, alternates: { canonical: `/work/${slug}`, languages: { "en-CA": `/work/${slug}`, "fr-CA": `/fr/work/${slug}` } } };
}

export function getCaseSitemapUrls() {
  return PORTFOLIO_CASE_SLUGS.map((slug) => `${SITE}/work/${slug}`);
}

const labels = {
  en: {
    badge: "Conceptual project",
    count: (n) => `${n} CONCEPT PROJECTS`,
    tag: "INDEPENDENT · FICTIONAL DATA",
    note: "Concept projects with fictional data — independent work, no client and no real users. The interface demos run on invented records.",
    homeNote: "Concept projects with fictional data — independent work, no client and no real users.",
  },
  fr: {
    badge: "Projet conceptuel",
    count: (n) => `${n} PROJETS CONCEPTUELS`,
    tag: "INDÉPENDANT · DONNÉES FICTIVES",
    note: "Projets conceptuels avec des données fictives — travail indépendant, sans client ni utilisateurs réels. Les démos d’interface tournent sur des données inventées. Les études de cas sont en anglais.",
    homeNote: "Projets conceptuels avec des données fictives — travail indépendant, sans client ni utilisateurs réels. Études de cas en anglais.",
  },
};

export function getWorkLabels(lang = "en") {
  return labels[lang === "fr" ? "fr" : "en"];
}
