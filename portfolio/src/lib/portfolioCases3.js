/*
 * Portfolio cases: three independent concept projects (21 Nov 2026).
 *
 * They replace the four example projects (src/lib/exampleProjects.js, kept in the repo and
 * reversible) in every public listing and route. Honesty rules, binding for every sentence here:
 * - These are concept projects with fictional data. No client, no real users, no adoption and
 *   no business results are claimed.
 * - The only numbers cited come from suggestion-ds/docs/a11y-report.md (axe runs, layout checks),
 *   from `npm test` in suggestion-ds, and from the demo code itself (thresholds, debounce, toast time).
 *   Anything that needs people (the 5-person test, VoiceOver, NVDA) reads "To be validated".
 * - The Figma library is not built yet. The pipeline is tokens.json to CSS, Figma library: pending.
 * - demoHref, storybookHref and githubHref stay undefined until something is published; the case
 *   page renders a button only for an href that is set.
 * - French routes show the English case with a short French notice (spec decision 8).
 *
 * Shape the case template reads (src/components/site/CaseContent.jsx):
 * - `sectionOrder` (optional): [[id, label], ...]. Without it the case uses CASE_SECTIONS.
 * - `sections[id]`: a string, or an array of paragraphs where an item may be { list: [...] };
 *   `sections.decisions` is a list of [title, body].
 * - `figures[id]` (optional): figures shown after that section's text. An image figure is
 *   { src, width, height, alt, caption, layout? } (layout: "narrow" for tall phone boards,
 *   "scroll" for diagrams and wide grids that keep a readable size and scroll sideways on small screens,
 *   with `scrollWidth` in rem, default 40); a code figure is
 *   { code, language, caption }.
 * - `cover` (optional): { src, width, height, alt, credit, position? }. Without it the cover is typographic.
 * Images live in public/images/cases/<slug>/. Screenshots come from
 * suggestion-ds/scripts/capture-case-images.mjs; the two diagrams are hand-written SVG.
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

/** Case 3 follows the structure of its brief: result first, then the system, then what was checked. */
const SYSTEM_SECTIONS = [
  ["result", "Result"],
  ["problem", "The system problem"],
  ["pattern", "The pattern"],
  ["foundations", "Foundations"],
  ["decisions", "Decisions"],
  ["accessibility", "Accessibility and languages"],
  ["validation", "Validation"],
  ["ai", "AI in the process"],
  ["reflection", "Reflection"],
];

const TEAM = "Solo concept project. Implementation assisted by AI (Claude)";
const STATUS = "Concept project · fictional data";
const CREDIT = "Screenshot from the Suggestion DS demo";
const img = (slug, name) => `/images/cases/${slug}/${name}`;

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
    cover: {
      src: img("invoice-exceptions", "cover.webp"),
      width: 2400,
      height: 1500,
      position: "50% 0%",
      alt: "The exception detail screen at 1440 px: invoice INV-2026-0412 from Nordvik Paper AB, marked Unmatched, with three candidate purchase orders in a table and, on the right, an automatic suggestion for PO-4471 at 92 percent confidence listing what matches and what changed, above Accept, Dismiss and Edit.",
      credit: CREDIT,
    },
    sections: {
      problem:
        "In accounts payable, an invoice that cannot be matched to a purchase order stops the payment run. The clerk searches orders by supplier, amount and date, often across several tabs, and then has to judge whether the best candidate is close enough. The cost is not only time: a wrong match gets paid, and may only be found much later.",
      evidence: [
        "This is a concept project, so there was no fieldwork and no client data. The framing is desk work: the scenario and its records are invented but realistic: an invoice with a supplier, an amount, a date and a reference, and several candidate orders that differ in small ways.",
        "Two policy lines were set before any layout, as design assumptions rather than numbers from a real team. Above €10,000 the system never suggests: a person always decides. Under 50 percent confidence it stays quiet; between 50 and 75 percent it shows the candidate with a warning. Nothing here has been tested with accounts payable staff. To be validated.",
      ],
      options:
        "Three ways to treat the unmatched invoice were compared: match silently above a confidence threshold, show a ranked list with no recommendation, or suggest one order and show the reasons. Silent matching takes the judgement away from the person, and a wrong match would only surface at payment. A bare list leaves all the work with them. One suggestion with its evidence keeps the decision human and still saves the search, as long as the table of candidates stays fully usable beside it.",
      decisions: [
        ["One suggestion, with its evidence", "The most likely order is shown with the fields that agree and the ones that differ (supplier, amount, reference, delivery date), so the clerk checks reasons rather than trusting a score. The confidence is visible, but it is not the argument."],
        ["Dismissing is as easy as accepting", "Accept and Dismiss share the same weight and sit side by side. Edit is a lighter action next to them: it opens the match instead of forcing a yes or a no. The label “Automatic suggestion” is always visible."],
        ["Every acceptance can be undone", "Accepting shows a toast with Undo that stays for 20 seconds, pauses while it has focus or the pointer, and is announced to assistive technology. The panel also offers Undo in place, so nothing depends on catching the toast."],
        ["No suggestion is a normal answer", "Above the amount limit, or when the best candidate is weak, the panel says “No suggestion for this entry” and why, in a quiet line rather than an error. The table remains the main tool."],
        ["Manual matching never waits for the system", "While the lookup runs, the clerk can already pick an order by hand. A match made during loading stands: the late suggestion is not shown and nothing is applied over it."],
      ],
      solution:
        "The exception detail screen: the invoice and its candidate orders on the left, the suggested order and its evidence in a panel on the right, and the three actions at the foot of the panel (Accept and Dismiss carry the same weight; Edit is a lighter action beside them). It runs as a working demo built from the design system’s own components: data table, badges, radio buttons, dialog, toast and the Suggestion pattern in its card variant. The pattern has seven states, from loading to dismissed, and the demo works in English, Spanish, French and Portuguese. At 1024 px it collapses to one column, with the panel below the record. The demo runs locally from the repository (in Storybook); links will be added when it is published.",
      outcomes:
        "No business result is claimed: there are no users and no real invoices. What exists, and was checked by script: a working demo on fictional data, zero axe violations across all 101 of the design system’s Storybook stories, this demo among them (224 runs: both themes, plus hover), and every layout check at 1440 and 1024 px passing. The first layout run did find a real problem here: at 1024 px the screen was still in two columns, because the container query started too early. The breakpoint moved from 60 to 64 rem. Usability with accounts payable staff: To be validated. Screen reader behaviour in VoiceOver and NVDA: To be validated.",
      reflection:
        "The hardest decision was the dismiss action. Making acceptance the loud default would have been easy and would have looked faster. Giving Dismiss the same weight as Accept costs a little speed and keeps the pattern honest. With people available, the first thing to test is whether clerks read the evidence or just press Accept.",
    },
    figures: {
      decisions: [
        {
          src: img("invoice-exceptions", "d4-low-confidence.webp"),
          width: 1016,
          height: 1532,
          layout: "narrow",
          alt: "The suggestion panel for PO-4488 from Kestrel Logistics at 64 percent confidence: a yellow warning reads “Low confidence. Check every field before you accept.”, the evidence lists supplier, amount, delivery date and 37 days from delivery to invoice, and Accept stays disabled until the checkbox “I checked the fields and want to use this suggestion” is ticked.",
          caption: "Low confidence: a warning, and Accept waits for an explicit confirmation. Dismiss and Edit stay available.",
        },
        {
          src: img("invoice-exceptions", "d4-none-amount-limit.webp"),
          width: 2400,
          height: 1500,
          alt: "Invoice INV-2026-0431 for €18,400.00 from Halvard Freight Partners, unmatched, with two candidate orders. The panel on the right shows no suggestion card, only the line “No suggestion for this entry” and the reason: the system does not suggest a match above €10,000.00, so the clerk chooses the order in the table.",
          caption: "Above the amount limit the system stays quiet and says why. A normal state, not an error.",
        },
      ],
      solution: [
        {
          src: img("invoice-exceptions", "d4-accepted-undo.webp"),
          width: 2400,
          height: 1500,
          alt: "The same invoice after Accept: the status reads Matched to PO-4471, the row is marked Matched, the panel shows “Suggestion applied.” with an Undo button, and a toast at the bottom right says the invoice was matched, with Undo and close buttons.",
          caption: "After Accept: Undo in place in the panel, and a toast with Undo that pauses while it has focus.",
        },
        {
          src: img("invoice-exceptions", "d4-at-1024.webp"),
          width: 2048,
          height: 1352,
          alt: "The exception detail screen at 1024 px, in one column: the candidate purchase orders table with PO-4471 marked Automatic suggestion and, directly below it, the suggestion panel for PO-4471 from Nordvik Paper AB at 92 percent confidence, with its evidence and Accept, Dismiss and Edit.",
          caption: "At 1024 px the panel moves below the record. The first layout run caught it still in two columns.",
        },
      ],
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
    cover: {
      src: img("address-correction", "cover.webp"),
      width: 2400,
      height: 1500,
      alt: "Three phone screens of the shipping address step at 390 px. Left: postcode 46005 for València, with an automatic suggestion to change it to 46004 and the buttons Use suggestion and Keep mine. Middle: after Use suggestion, the postcode field reads 46004 and an Undo button replaces the actions. Right: after Keep mine, the field still reads 46005 and the panel says the suggestion was dismissed and the shopper’s value is kept.",
      credit: CREDIT,
    },
    sections: {
      problem:
        "A typed shipping address can be wrong in small ways: a postcode that does not belong to the city, a missing accent. A checkout that silently rewrites it risks sending the parcel somewhere the shopper did not choose. One that ignores the problem risks a failed delivery. Both failures land on the shopper, not on the shop.",
      evidence: [
        "As in the first case, nothing here comes from a real shop or real shoppers. The scenarios were designed and then built as states: a postcode that disagrees with the city, an accent-only difference, a low-confidence match, a lookup that fails and a lookup that is still loading. The lookup is simulated with fictional addresses, and the screen says so.",
        "A checkout step is often used on a phone, in a hurry, so the step was designed at 390 px first and checked down to 320 px. Testing with people: To be validated.",
      ],
      options:
        "Three treatments were compared: correct the address automatically, block the step with an error, or suggest the correction next to what was typed. Automatic correction hides a decision that belongs to the shopper. An error costs a step and tells them nothing useful. A suggestion shows what would change and leaves the choice with them, at the price of a little more to read on a small screen.",
      decisions: [
        ["Show what changed, not only the result", "The suggested address is shown beside the typed one, with the differing parts underlined and named, so the shopper sees the change before choosing."],
        ["“Keep mine” is a first-class action", "Use suggestion and Keep mine have the same size and weight. Low confidence adds a warning and asks for a confirmation before the suggestion can be used."],
        ["Undo sits in place, not in a toast", "After Use suggestion, the two actions turn into one Undo button in the same spot, and Undo puts back exactly what was typed. A toast at the edge of a small screen is easy to miss."],
        ["Wait until the shopper stops typing", "The lookup runs again 300 ms after the last edit. While someone types, the old suggestion is hidden and nothing is announced per keystroke."],
        ["The suggestion slot keeps its room", "While the lookup loads, the slot is as tall as the result will be, so the Continue button does not jump when the answer arrives. The suggestion sits after every field it covers, country included."],
      ],
      solution:
        "The address step of a mobile checkout at 390 px, with touch targets of at least 44 by 44 px. It is a working demo built from the design system: text fields, a select, an inline alert, and the Suggestion pattern in its inline variant with an in-place Undo. The screen says what it is: an Example data badge and a note state that the addresses are made up and the lookup is simulated. It works in English, Spanish, French and Portuguese, and in a pseudo-locale that makes every string about 35 percent longer. The demo runs locally from the repository (in Storybook); links will be added when it is published.",
      outcomes:
        "No business result is claimed. Checked by script: no horizontal overflow at 390 and 320 px in five languages and five states (50 combinations), a smallest target of 44 by 44 px, and a layout shift of 0 px when the suggestion arrives (budget 4 px, 20 combinations). One shift remains on purpose: a low-confidence answer adds a warning and a checkbox, so the slot grows by 78 to 122 px in that state. Usability with real shoppers: To be validated.",
      reflection:
        "The first version reserved only the height of a loading bar, and the Continue button jumped by more than 400 px when the suggestion arrived. A scripted layout check caught it, and the fix was to make the loading state mirror the result. Next time the loading state is designed together with the result, not after it.",
    },
    figures: {
      decisions: [
        {
          src: img("address-correction", "m2-keep-mine.webp"),
          width: 1792,
          height: 2382,
          alt: "Two full screens of the address step. Left: the suggestion to change postcode 46005 to 46004, with the evidence for street, postcode, city and country, and the buttons Use suggestion and Keep mine. Right: after Keep mine, the postcode field still reads 46005 and the panel says “Suggestion dismissed. Your value is kept.”",
          caption: "Keep mine leaves the typed address untouched and says so.",
        },
      ],
      solution: [
        {
          src: img("address-correction", "m2-low-confidence.webp"),
          width: 1036,
          height: 2754,
          layout: "narrow",
          alt: "The address step for R\u00faa Real 20, 15003 A Coruna, with a suggestion at 60 percent confidence to write the city as A Coru\u00f1a. A yellow warning reads \u201cLow confidence. Check every field before you accept.\u201d, and Use suggestion waits for the checkbox \u201cI checked the fields and want to use this suggestion\u201d. Keep mine stays available.",
          caption: "Low confidence asks for a confirmation before the suggestion can be used.",
        },
      ],
      outcomes: [
        {
          src: img("address-correction", "m2-pseudo.webp"),
          width: 1792,
          height: 2584,
          alt: "The address step in English beside the same step in the pseudo-locale, where every interface string is accented, about 35 percent longer and wrapped in square brackets. The longer labels wrap onto more lines, and nothing is cut off or overflows the 390 px screen.",
          caption: "English beside the pseudo-locale: longer strings wrap, nothing is clipped.",
        },
      ],
      reflection: [
        {
          src: img("address-correction", "m2-loading-vs-result.webp"),
          width: 1792,
          height: 2382,
          alt: "Two screens of the address step side by side. Left: the loading placeholder, grey bars laid out like the result, with the evidence rows and the two buttons. Right: the result, the suggested address with its evidence and the buttons. The Continue to payment button sits at the same height in both.",
          caption: "Loading and result at the same height: Continue to payment no longer moves.",
        },
      ],
    },
  },
  {
    slug: "one-pattern-two-products",
    title: "One Pattern, Two Products",
    headline: "A real system for conceptual products.",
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
    cover: {
      src: img("one-pattern-two-products", "cover.webp"),
      width: 2400,
      height: 1500,
      alt: "The same Suggestion component in two products, side by side. Left, on desktop: the invoice exception screen with a suggestion card for purchase order PO-4471. Right, on a phone: the shipping address step with an inline suggestion to change the postcode from 46005 to 46004.",
      credit: CREDIT,
    },
    sectionOrder: SYSTEM_SECTIONS,
    sections: {
      result: [
        "What exists: a small design system in React and TypeScript, built for two concept products. It has one token file that generates the CSS, ten components with the Suggestion pattern as the tenth, 101 Storybook stories, and two demos, Invoice Exceptions on desktop and Address Correction on mobile, in four languages and a pseudo-locale. Demos run locally in Storybook; links follow once published.",
        "The checks are real and can be re-run: 546 unit and component tests in 21 files pass, and an axe scan of every story found 0 violations in 224 runs. The first layout pass failed 6 of 19 checks; the final run passes 20 of 20. These are automated checks, not a claim of WCAG conformance, and no person has used the system yet.",
      ],
      problem:
        "Invoice Exceptions and Address Correction look unrelated: a desktop tool for an accounts payable clerk and a mobile checkout step for a shopper. Underneath, they ask for the same thing: show a suggestion, say why, let the person accept, edit or refuse, and let them undo. When the system is unsure, it says nothing. Built separately, the two screens would drift apart in wording, focus handling and states. The question was how small a system could be and still make both screens honest.",
      pattern: [
        "The pattern is an automatic suggestion with human confirmation. Its six rules were written before the component, and each one is tied to a test:",
        {
          list: [
            "Never applied alone: nothing changes until the person presses Accept.",
            "Always show why: what matches and what differs is on screen with every candidate.",
            "Dismissing is as easy as accepting: same size, same weight, side by side.",
            "Accepting can be undone, in place, without depending on a toast.",
            "No suggestion is a normal state, never styled as an error.",
            "An honest label: “Automatic suggestion” is shown in every state except none.",
          ],
        },
        "The component draws seven named states: loading, suggested, low confidence, accepted, dismissed, error and none. The host owns the state; the component only renders it.",
      ],
      foundations: [
        "Colour, type, space, radius and density live in one tokens.json: primitives (a neutral and a terracotta scale) and semantic tokens (text, surface, border, status). A script turns it into tokens.css, with light and dark themes and two densities. Components read semantic variables only, and a test fails if any component names a primitive.",
        "Figma library: pending. The plan is for the Figma variables to be pushed from this same tokens.json, but the Figma library does not exist yet, so only the tokens.json to CSS side is built. Code is the source today.",
      ],
      decisions: [
        ["Ten components, not a library", "Button, text field, select, checkbox and radio, badge, inline alert and toast, empty state, dialog, data table and the Suggestion: only what the two screens needed. Each extra component is one more thing to test and keep accessible."],
        ["Semantic tokens, not raw values", "A component asks for --color-border-focus, never a hex code or terracotta-600. Themes and density then come from the token file, not from each component. The cost is one more layer of names."],
        ["One Suggestion with a variant, not two components", "The card (a side panel on desktop) and the inline variant (inside a mobile form) share rules, states and focus handling. The price is a larger API, and a host contract that had to be written down."],
        ["Own CSS, not a UI library", "Plain CSS on the tokens. A library would have brought focus traps sooner, and its own look and token names. Writing dialog and toast behaviour by hand cost time, and some of the bugs below came from it."],
        ["Where Figma and code diverge", "They cannot yet: the Figma library is pending, so code won by default. When it exists, its variables should come from tokens.json, not be drawn by hand, so that a divergence shows up as a diff."],
      ],
      accessibility: [
        "Tested by script in headless Chrome: axe on every story in both themes, target sizes (44 by 44 px on mobile, 24 px or more on desktop), a visible focus ring on every Tab stop in both demos (lowest contrast 5.03:1), focus kept inside dialogs and returned to the opener, and a toast region that exists before the toast.",
        "The first run failed six of nineteen checks. Three were real: the desktop demo stayed in two columns at 1024 px, and the mobile text inputs were 40 px tall inside 44 px boxes. Three were mistakes in the measuring script. Review then found the Continue jump and a long dialog that opened scrolled to its bottom. All are fixed.",
        "Copy lives outside the components, in catalogs for English, Spanish, French and Portuguese, with amounts and dates formatted per locale. A pseudo-locale makes every string about 35 percent longer, so clipping shows before translation. At 390 and 320 px nothing overflows in 50 combinations. Native review of the translations: To be validated.",
      ],
      validation: [
        {
          list: [
            "Automated accessibility (axe-core, WCAG 2.0 to 2.2, A and AA): 224 runs, 0 violations.",
            "Layout, target-size, focus and keyboard checks by script: 20 of 20 pass.",
            "Unit and component tests: 546 of 546 pass.",
            "Five-person moderated test of the address step: To be validated. The protocol is written; no session has run.",
            "Keyboard walk-through by a person, VoiceOver and NVDA: To be validated.",
          ],
        },
      ],
      ai: [
        "Claude, through Claude Code, wrote most of the implementation: tokens, components, demos, tests, stories and the audit scripts. Each task went to an implementer, then to a separate reviewer, until the review was clean.",
        "Review and the scripted checks caught real bugs that passing tests had missed: an undo toast that closed after 8 seconds, before a keyboard user could reach it; undo restoring the live value instead of a snapshot; a container query that styled its own container, so the 1440 px layout never applied; a scanner that counted errored stories as clean; and a dialog and toast without a language attribute. Draft copy also miscounted the components and claimed more than the checks showed.",
        "My decisions: the direction from the brief, the scope of ten components, an approval gate at each step, the honesty rules (no invented numbers, users or Figma library), and no automation of my screen.",
      ],
      reflection: [
        "Writing the six rules before the component made the API smaller than I expected. The scripted checks were more useful as a source of honest findings than as a green light: the first run failed, and the failures changed the product.",
        "Limits: two concept products, fictional data, no users, no Figma library. Next: run the five-person test, do the keyboard and screen reader walk-throughs, build the Figma variables from tokens.json, and publish Storybook and the repository so this page can be checked.",
      ],
    },
    figures: {
      problem: [
        {
          src: img("one-pattern-two-products", "system-problem.svg"),
          width: 1000,
          height: 620,
          layout: "scroll",
          alt: "Diagram. Two boxes at the top: Invoice Exceptions, desktop, suggests the most likely purchase order and the accounts payable clerk decides; Address Correction, mobile, suggests a correction and the shopper decides. Both lead into one box, the same need: suggest, show why, accept, edit or dismiss, undo, and stay quiet when unsure. That box leads to one Suggestion component with a card or inline variant, seven named states and six rules.",
          caption: "Two products, one need: built twice, wording, focus and states would drift apart.",
        },
      ],
      pattern: [
        {
          src: img("one-pattern-two-products", "state-grid.webp"),
          width: 2400,
          height: 829,
          layout: "scroll",
          scrollWidth: 60,
          alt: "The card variant in its seven states, rendered from real props: loading with grey placeholder bars; suggested with purchase order PO-4471, its evidence and Accept, Dismiss and Edit; low confidence with a yellow warning and a confirmation checkbox; accepted with “Suggestion applied.” and Undo; dismissed with “Suggestion dismissed. Your value is kept.”; error with “Could not load a suggestion.” and Try again; and none, a single quiet line “No suggestion for this entry.”",
          caption: "Seven states of the card variant. None is a quiet line, never an error.",
        },
      ],
      foundations: [
        {
          src: img("one-pattern-two-products", "token-pipeline.svg"),
          width: 1000,
          height: 500,
          layout: "scroll",
          alt: "Diagram of the token pipeline in four steps: tokens.json, the source; npm run tokens, a script that writes light, dark and both densities; tokens.css, the CSS variables; and component CSS, which reads semantic variables only. A dashed branch from tokens.json leads to Figma variables, marked pending and not built.",
          caption: "tokens.json to CSS to components. The Figma branch is pending.",
        },
        {
          code: "/* src/tokens.css, written by npm run tokens */\n--color-border-focus: var(--color-terracotta-600);\n\n/* Button.css reads the semantic name only */\n.sds-button:focus-visible {\n  outline: var(--border-width-medium) solid var(--color-border-focus);\n}",
          language: "css",
          caption: "One semantic token, from the generated file to a component.",
        },
        {
          src: img("one-pattern-two-products", "tokens-semantic.webp"),
          layout: "scroll",
          scrollWidth: 56,
          width: 2400,
          height: 1131,
          alt: "The semantic colour tokens in Storybook: swatches for text, surface, border, status and accent tokens, each with its semantic name, such as border/focus, and its CSS variable, such as --color-border-focus.",
          caption: "The semantic colours as Storybook shows them. Components never read the primitive scales.",
        },
      ],
      decisions: [
        {
          code: "// Address Correction (mobile). The finance tool uses the same component with variant=\"card\".\n<Suggestion<Address>\n  variant=\"inline\"\n  state={s.state}            // one of the seven named states\n  suggestion={s.suggestion}\n  labels={copy.suggestion}\n  onAccept={(value) => { s.accept(value); onChange(value); }}\n  onDismiss={s.dismiss}\n  onUndo={() => {\n    const restored = s.undo();\n    if (restored !== undefined) onChange(restored);\n  }}\n/>",
          language: "tsx",
          caption: "Excerpt, shortened and annotated, from src/demo/AddressStep.tsx.",
        },
        {
          src: img("one-pattern-two-products", "variants-card-inline.webp"),
          width: 2272,
          height: 864,
          alt: "Two variants of the same component. Left, the card: a bordered panel suggesting PO-4471 at 92 percent confidence, with evidence rows and Accept, Dismiss and Edit. Right, the inline variant: a suggestion inside a form, Carrer de Colón 12, 46004 València at 88 percent, with evidence rows and the buttons Use suggestion and Keep mine.",
          caption: "One component, two variants: card for the side panel, inline for the form.",
        },
      ],
      accessibility: [
        {
          src: img("one-pattern-two-products", "pseudo-before-after.webp"),
          width: 2032,
          height: 1538,
          alt: "The suggestion card in English beside the same card in the pseudo-locale, where labels such as Accept become [Áááccéépt]: about 35 percent longer, accented and wrapped in brackets. The longer status line wraps onto two lines and the buttons grow, with nothing cut off.",
          caption: "Before and after pseudo-localisation: brackets show that no string was clipped.",
        },
        {
          src: img("one-pattern-two-products", "languages-es-fr-pt.webp"),
          width: 2400,
          height: 2269,
          alt: "The address step in Spanish, French and Portuguese side by side, each with the suggestion to change the postcode from 46005 to 46004: Usar sugerencia and Mantener la m\u00eda, Utiliser la suggestion and Garder la mienne, Usar sugest\u00e3o and Manter a minha. The French label wraps onto two lines without being cut off.",
          caption: "Spanish (Spain), French (France) and Portuguese (Portugal). Translations not yet reviewed by native speakers.",
        },
        {
          src: img("one-pattern-two-products", "dark-theme.webp"),
          width: 2400,
          height: 1430,
          alt: "Both demos in the dark theme: the invoice exception screen with its suggestion card on desktop, and the address step with its inline suggestion on a phone.",
          caption: "The dark theme comes from the same tokens. axe checked both themes.",
        },
      ],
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

/** The ordered [id, label] sections of a case: its own `sectionOrder`, or the shared case template. */
export function getCaseSections(project) {
  return project.sectionOrder ?? CASE_SECTIONS;
}

export function getCaseMetadata(slug, lang = "en") {
  const item = getPortfolioCase(slug, lang);
  if (!item) return {};
  const metadata = {
    title: `${item.title} — ${item.headline}`,
    description: item.summary,
  };
  // The French route renders the same English text: one signal only, the canonical points at the English page.
  // Alternates mirror the English route, so en and fr never contradict each other.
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
