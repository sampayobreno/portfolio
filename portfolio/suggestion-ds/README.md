# Suggestion DS

A real system for conceptual products. One token file, ten React and TypeScript components, and one pattern, the Suggestion: an automatic suggestion that a person confirms, built for two concept products that look unrelated.

- **Invoice Exceptions** (demo **C1**, `InvoiceMatch`): a desktop screen where the system suggests the purchase order for an unmatched invoice and an accounts payable clerk decides.
- **Address Correction** (demo **C2**, `AddressStep`): a mobile checkout step where the system suggests a fix to the typed shipping address and the shopper decides.

Both products and all data in them are **fictional**. This is a portfolio project: nobody uses it in production, and nothing here reports adoption, user results or business impact. What exists is code, tests and automated checks you can re-run, and each claim below points at one.

The case write-up lives on the portfolio site as "One Pattern, Two Products". This README is the technical side of it.

## What is in the box

| Piece | Where | What it is |
| --- | --- | --- |
| Tokens | `tokens/tokens.json`, `src/tokens.css` | Primitive scales (a warm neutral, "Pedra", and one accent, "Terracotta") and semantic tokens (text, surface, border, status, focus, space, type, radius, density). Light and dark themes, two densities. |
| Components | `src/components/` | Button, Text field, Select, Checkbox and Radio, Badge, Inline alert and Toast, Empty state, Dialog, Data table. |
| Pattern | `src/patterns/Suggestion/` | The `Suggestion` component and the `useSuggestion` hook. The tenth component. |
| Demos | `src/demo/` | C1 `InvoiceMatch` and C2 `AddressStep`, with fictional data and a simulated lookup. |
| i18n | `src/i18n/`, `src/demo/*Copy.ts` | Copy catalogs for English, Spanish, French and Portuguese, locale-aware amounts and dates, and a pseudo-locale that lengthens every string. |
| Stories | `src/**/*.stories.tsx` | 101 Storybook stories, including a Tokens page, the two demos and the Suggestion's "Host contract". |
| Checks | `scripts/`, `docs/` | The accessibility and layout scripts, their report, a manual checklist and a test protocol. |

The ten components are counted the way the case page counts them: Checkbox and Radio are one entry, Inline alert and Toast are one entry, and the Suggestion is the tenth. Nothing else is in the system.

## Run it

You need Node and, for the accessibility script, Google Chrome.

```bash
cd portfolio/suggestion-ds
npm install
```

> Tip, specific to this repository: it is kept on an exFAT drive, which cannot create the symlinks npm uses for `.bin`. There the install is `npm install --no-bin-links`, and the scripts call tools as `node node_modules/<package>/...`, which is why `package.json` looks the way it does. On a normal file system plain `npm install` is enough.

| Command | What it does |
| --- | --- |
| `npm run tokens` | Regenerates `src/tokens.css` from `tokens/tokens.json`. |
| `npm test` | Runs the unit and component tests (Vitest, Testing Library, jsdom). Currently 546 tests in 21 files, all passing. |
| `npm run typecheck` | `tsc --noEmit` over the whole package. |
| `npm run storybook` | Storybook on port 6006, with a Locale toolbar (en, es, fr, pt, pseudo) and a theme switch. |
| `npm run build-storybook` | Static Storybook in `storybook-static/` (not committed). |
| `npm run a11y` | Builds Storybook, opens every story in headless Chrome in both themes, runs axe-core and the layout checks, writes `docs/a11y-report.json`. Takes about 15 minutes. Exit code 1 if anything fails. |
| `npm run a11y -- --self-test` | Negative controls: proves the scan can fail (axe flags a low-contrast paragraph and an unnamed button; the readiness gate rejects a story that threw). No Storybook build needed. |

Other `a11y` flags (`--reuse-build`, `--layout-only`, `--only=<regex>`) are listed at the end of [`docs/a11y-report.md`](./docs/a11y-report.md).

Storybook is not published anywhere yet. To look at the system, run it locally.

## The pipeline: tokens.json, tokens.css, component

```
tokens/tokens.json  --npm run tokens-->  src/tokens.css  -->  components (semantic variables only)
        |
        '--> Figma variables   (planned, not built)
```

1. **`tokens.json` is the one source of truth.** It has primitives (colour scales, and so on) and semantic tokens that point at them. Contrast ratios for the text and focus pairs are annotated in the file and asserted by a test.
2. **`npm run tokens` turns it into `tokens.css`**: CSS custom properties for the light and dark themes and the compact and comfortable densities.
3. **Components read semantic variables only**, such as `--color-border-focus` or `--space-4`. A test fails if any component names a primitive (`terracotta-600`) or restates the control height, so a retheme or a density change happens in the token file and nowhere else.

**Figma library: pending.** The plan is for the Figma variables to be pushed from the same `tokens.json`. An empty Figma file exists, but the library was not built: the connection hit the tool-call limit of the Figma plan in use. So only the `tokens.json` to CSS side is real. **Code is the source today.** When the library exists, its variables should come from `tokens.json` rather than be drawn by hand, so a divergence shows up as a diff.

## The Suggestion pattern

A Suggestion shows something the system worked out, says why, and leaves the decision to a person. The component draws seven named states (`loading`, `suggested`, `lowConfidence`, `accepted`, `dismissed`, `error`, `none`) in two variants: `card` (a side panel, used on desktop) and `inline` (under a form field, used on mobile). The host owns the state; the component only renders it.

Six rules, written before the component, each tied to a test:

1. **Never applied alone.** Nothing changes until the person presses Accept. `onAccept` fires from a click or key press, never from render.
2. **Always show why.** What matches and what differs is on screen with every candidate (`evidence`).
3. **Dismissing is as easy as accepting.** Same size and weight, side by side. Edit, where offered, is the lighter action.
4. **Accepting can be undone, in place,** without depending on a toast.
5. **No suggestion is a normal state,** never styled as an error. A failed lookup (`error`) is a different state from "nothing to suggest" (`none`).
6. **An honest label.** "Automatic suggestion" is shown in every state except `none`.

Minimal use, with the hook doing the state and the lookup:

```tsx
import { Suggestion, useSuggestion } from "./src"; // the package is private: import from the source

function PostcodeFix({ postcode, setPostcode, lookup }) {
  const s = useSuggestion({
    fetcher: (signal) => lookup(postcode, signal), // resolves to a candidate or null
    original: postcode,                            // the live field value
    minConfidence: 0.8,
  });

  return (
    <Suggestion
      variant="inline"
      state={s.state}
      suggestion={s.suggestion}
      onAccept={(v) => { s.accept(v); setPostcode(v); }}
      onDismiss={s.dismiss}
      onUndo={() => { const restored = s.undo(); if (restored !== undefined) setPostcode(restored); }}
      onRetry={s.retry}
    />
  );
}
```

This is a shape, not a copy-paste recipe: see `src/demo/AddressStep.tsx` and `src/demo/InvoiceMatch.tsx` for the two real hosts.

### Host contract

The rules only hold if the host does its part. The contract is short and lives in Storybook as the **Patterns / Suggestion / Host contract** story (source: `HOST_CONTRACT` in [`src/patterns/Suggestion/Suggestion.stories.tsx`](./src/patterns/Suggestion/Suggestion.stories.tsx)). In brief:

- Pass the **live field value** as `original`, and keep it referentially stable if the value is an object.
- Render `s.value`, or your own state when it provably equals it; on Undo write the restored snapshot back in the same handler.
- **Settle an acceptance by remounting** (a new `key`) when the person types over an accepted value.
- The hook **fetches on mount only**; call `retry` when the inputs change. `retry` is ignored while `accepted`.
- **Edit bypasses the low-confidence confirmation**, by design: the person checks the value by editing it.
- **One live region per instance**: do not render many Suggestions in table rows; show one for the selected record.

## Decisions and trade-offs

**Why ten components.** Only what the two screens needed. Each extra component is one more thing to test and keep accessible, and a small set let every one of them be checked in every theme, density and language. The cost: anything else a real product needs (tabs, menus, date pickers, and so on) is missing, and this is not a general-purpose library.

**Semantic tokens, not raw values.** A component asks for a role (`--color-border-focus`), not a hex code or a palette step. Themes and density then come from the token file, and tests can enforce the rule. The cost is one more layer of names to learn.

**One Suggestion with a variant, not two components.** The card and the inline variant share the rules, the states and the focus handling, so the two products cannot drift apart. The price is a larger API (`loadingShape`, `loadingPreview`, `labels`, `renderValue`) and a host contract that had to be written down.

**Own CSS, not a UI library.** Plain CSS on the tokens. A library would have brought dialog focus handling sooner, and also its own look and token names to bridge. Writing the dialog and toast behaviour by hand cost time, and several of the review findings in [`docs/ia-notes.md`](./docs/ia-notes.md) came from exactly that code.

**Figma versus code.** Code wins by default while the Figma library is pending. There is no second source to disagree with it.

## Accessibility

What was measured, all by script, in headless Chrome 158 with axe-core 4.14.1 (rules for WCAG 2.0, 2.1 and 2.2, A and AA, colour contrast and target size included):

- **0 axe violations in 224 runs**: 101 stories in the light and the dark theme, plus 22 runs with each control hovered by a real mouse. The negative control above shows the scan can report problems.
- **20 of 20 layout, target-size, focus and keyboard checks pass.** The first layout run failed 6 of 19; three were real product bugs (the desktop demo stayed in two columns at 1024 px; mobile text inputs were 40 px inside 44 px boxes), three were mistakes in the measuring script. All fixed.
- Targets are 44 by 44 px on mobile (C2) and at least 24 px on desktop (C1, compact density, smallest 32 px). Every Tab stop in both demos has a visible focus ring (lowest measured contrast 5.03:1; the requirement is 3:1). Dialog focus stays inside and returns to the opener. The toast region exists before the toast and an Undo toast outlasts the default 8 seconds.
- At 390 and 320 px nothing overflows or clips in 50 language and state combinations, including the pseudo-locale.

The detail, the "needs review" items axe could not decide and the caveats are in [`docs/a11y-report.md`](./docs/a11y-report.md).

**This is not a WCAG conformance claim.** Automated tools catch a minority of WCAG problems. The following are **To be validated**, and none of it has been done:

- Keyboard walk-through by a person, and VoiceOver and NVDA checks: [`docs/manual-checklist.md`](./docs/manual-checklist.md), every item `[ ] To be validated`.
- The five-person moderated test of the address step: [`docs/validation-protocol.md`](./docs/validation-protocol.md). The protocol is written; no session has run, so there are no results and nothing to quote.
- Native-speaker review of the Spanish, French and Portuguese copy.
- Any audit of the portfolio pages that host the demos (only Storybook stories were scanned).

## Known limitations

For anyone who would consume this:

- **Layout shift from loading to low confidence.** The loading placeholder mirrors a normal result, so loading to suggested shifts 0 px in all 20 measured combinations. Loading to `lowConfidence` grows by 78 to 122 px, because that state adds a warning and a confirmation checkbox the placeholder cannot know about. Reserving them would leave a gap in the usual case. This is a conscious trade-off, not an oversight.
- **Forced colours.** The loading skeleton lays out the real action labels invisibly so the placeholder wraps like the result. Under `forced-colors` those labels are likely to show; `forced-color-adjust: none` is not set yet. Not verified in a forced-colours browser.
- **A toast cannot be reached while a modal Dialog is open.** The Dialog traps Tab by design, so a toast raised from inside it is not keyboard-reachable until the dialog closes. That is why the Suggestion's Undo is in place and does not depend on a toast.
- **Remount to settle.** After an accepted value is typed over, the host must remount the Suggestion with a new `key`. It works and is tested, but it is a convention the host has to know, and the first announcement after a remount can be missed. The demos show it.
- **The hook fetches once, on mount.** Input changes need an explicit `retry`.
- **`a11y` takes about 15 minutes** and needs Chrome. It is a script to run before a release, not on every save.
- **Hover** was audited on 11 representative stories, not all 101. Select's 44 px target is measured on its box (the native control is 42 px inside it); a press on the 1 px border does nothing.
- **Concept scope.** Fictional data, simulated lookups, two demos, no data fetching layer, not published to a package registry (`"private": true`), and not versioned for consumers.
- **The portfolio site's end-to-end tests** (outside this package) written for the pre-remodel markup are marked `fixme` and need a rewrite.

## AI in the process

Claude, through Claude Code, wrote most of the implementation, and every task went through a separate reviewer before it closed; the reviews and the scripted checks found real bugs that passing tests had missed. How the work was split, what was rewritten after review and what was Breno's decision is in [`docs/ia-notes.md`](./docs/ia-notes.md). That file is a **draft pending Breno's approval**; treat it as unpublished until it says otherwise.

## Licence

None chosen yet. **All rights reserved until a licence is chosen.** Fonts bundled for Storybook (Inter Tight, Newsreader, JetBrains Mono, via `@fontsource-variable/*`) are under the SIL Open Font Licence.
