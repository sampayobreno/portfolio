# Manual accessibility checklist: keyboard and screen reader

Status: **nothing in this file has been validated by a person yet.** Every item is `[ ] To be validated`. The automated report in [`a11y-report.md`](./a11y-report.md) does not replace it: automated checks find only a minority of WCAG problems, and they cannot judge focus order, announcement quality or whether a flow makes sense. Do not copy a result from here into a case page until a person has filled in the Result and Notes columns.

Target: WCAG 2.1 AA minimum, 2.2 AA where possible.

## How to use this file

1. Run the Storybook build (`npm run build-storybook`, then serve `storybook-static/`, or `npm run storybook`). Open each story named in the table.
2. Walk the story with the keyboard only (no mouse), or with the screen reader named in the section.
3. Replace `[ ] To be validated` with `[x] Pass` or `[!] Fail` and write what you saw in **Result / notes**. A failure needs the story, the key you pressed and what happened instead.
4. Record the environment once per session in the table below.

| Session | Date | Tester | Browser and version | OS | Screen reader and version | Notes |
| --- | --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |  |

Keys: `Tab` and `Shift+Tab` move focus, `Enter` and `Space` activate, arrow keys move inside a group, `Esc` closes.

---

## Part 1. Keyboard walk-through

### Rules that apply to every item

- Focus is visible on every stop (outline or ring you can see against the surface, in both light and dark theme).
- Focus order follows the reading order (left to right, top to bottom).
- You are never trapped, and nothing is reachable only with a mouse.
- Focus is never hidden behind a toast, a sticky region or a dialog.

### Components

| # | Story | What to do | Expected | Status | Result / notes |
| --- | --- | --- | --- | --- | --- |
| K1 | Components / Button / Variants | Tab across the four variants, press Enter on one, Space on another. | Each button takes one Tab stop, shows a focus ring, activates on both keys. | [ ] To be validated |  |
| K2 | Components / Button / Disabled and Loading | Tab across them. | Disabled buttons are skipped. A loading button keeps its place and does not fire twice. | [ ] To be validated |  |
| K3 | Components / TextField / Default and Error | Tab in, type, Tab out. | Label is tied to the field, the error is reachable without a mouse, the ring is visible. | [ ] To be validated |  |
| K4 | Components / Select / Default | Tab to it, open with Space or arrow keys, choose with arrows, confirm with Enter. | Native select behaviour, ring visible, disabled option cannot be chosen. | [ ] To be validated |  |
| K5 | Components / Checkbox / Default, Indeterminate | Tab to it, press Space. | Toggles on Space. The indeterminate state is reachable and changes to a definite one on activation. | [ ] To be validated |  |
| K6 | Components / Radio / Group | Tab into the group, move with Arrow keys. | One Tab stop for the group, arrows change the selection, Shift+Tab leaves the group. | [ ] To be validated |  |
| K7 | Components / DataTable / Sortable | Tab to a column header, press Enter. | The sort button is reachable, changes the sort, focus stays on it. | [ ] To be validated |  |
| K8 | Components / DataTable / Selectable and Expandable rows | Tab through row checkboxes and expand buttons. | Each control is reachable in row order. Expanding does not move focus away. | [ ] To be validated |  |
| K9 | Components / DataTable / Narrow viewport | Tab to the scrolling region, scroll it with arrow keys. | The scrolling table region can be focused and scrolled by keyboard. | [ ] To be validated |  |
| K10 | Components / Dialog / Default | Tab to Add note, press Enter. | Focus moves into the dialog. | [ ] To be validated |  |
| K11 | Components / Dialog / Default | With the dialog open, press Tab 10 times, then Shift+Tab 10 times. | Focus stays inside and wraps. Nothing behind the dialog is reachable. | [ ] To be validated |  |
| K12 | Components / Dialog / Default | Press Esc. | Dialog closes and focus returns to the Add note button. | [ ] To be validated |  |
| K13 | Components / Dialog / Destructive | Open it, press Esc and also try Cancel and the confirm button. | Alert dialog behaves like K10 to K12. Focus lands on the safe action, not the destructive one. | [ ] To be validated |  |
| K14 | Components / Toast / WithUndo | Trigger it from the keyboard, then Tab to Undo and press Enter. | Undo is reachable before the toast closes (20 s with Undo). Hovering or focusing pauses the timer. Undo runs once. | [ ] To be validated |  |
| K15 | Components / Toast / Stacked | Trigger several, Tab through them. | Every action is reachable. Order is logical. | [ ] To be validated |  |
| K16 | Components / InlineAlert, EmptyState, Badge | Tab through the page. | No extra Tab stops on static elements. Any action in an EmptyState is reachable. | [ ] To be validated |  |

### Suggestion pattern

| # | Story | What to do | Expected | Status | Result / notes |
| --- | --- | --- | --- | --- | --- |
| K20 | Patterns / Suggestion / All states | Tab through every state. | Focus goes to Accept, Edit, Dismiss, Undo and Try again in visual order. The static label and the evidence list take no Tab stop. | [ ] To be validated |  |
| K21 | Patterns / Suggestion / Low confidence | Tab to Accept before ticking the confirmation. | Accept cannot apply the suggestion (it is aria-disabled and says why). Ticking the confirmation with Space enables it. | [ ] To be validated |  |
| K22 | Patterns / Suggestion / All states | Press Enter and Space on Accept. | Fires once, only on the key press. Nothing is applied on focus. | [ ] To be validated |  |
| K23 | Patterns / Suggestion | After Accept, check where focus is. | Focus does not jump to an unrelated place. Undo is reachable. | [ ] To be validated |  |

### Demo C2 (checkout address step, screen M2)

| # | Story | What to do | Expected | Status | Result / notes |
| --- | --- | --- | --- | --- | --- |
| K30 | Demo / C2 / Postcode correction | Tab from the top. | Order: street, postcode, city, country, then Use suggestion, Keep mine, then Continue. Ring visible on every stop. | [ ] To be validated |  |
| K31 | Demo / C2 / Use and undo | Activate Use suggestion with the keyboard, then Tab to Undo in the toast or in place and press Enter. | The fields change, Undo restores exactly what was typed. Focus is not lost. | [ ] To be validated |  |
| K32 | Demo / C2 / Postcode correction | Activate Keep mine. | The suggestion is dismissed, your values stay, and focus lands somewhere sensible. | [ ] To be validated |  |
| K33 | Demo / C2 / Low confidence | Try Use suggestion without the confirmation. | It does not apply until the confirmation is ticked. | [ ] To be validated |  |
| K34 | Demo / C2 / Lookup failed | Tab to Try again, press Enter. | Retry runs and the status updates. | [ ] To be validated |  |
| K35 | Demo / C2 / At 320 and with browser zoom 200% and 400% | Repeat K30 at 320 px width and with zoom. | No horizontal scrolling, no control hidden or cut off. | [ ] To be validated |  |

### Demo C1 (invoice exception detail, screen D4)

| # | Story | What to do | Expected | Status | Result / notes |
| --- | --- | --- | --- | --- | --- |
| K40 | Demo / C1 / Suggested | Tab from the top. | Order follows the page: record and table first, then the suggestion side panel. Ring visible on every stop. | [ ] To be validated |  |
| K41 | Demo / C1 / Accept and undo | Activate Accept, then Undo. | Status changes to matched, then back to unmatched. A toast appears and Undo in it works. | [ ] To be validated |  |
| K42 | Demo / C1 / Edit then dismiss | Activate Edit, choose a purchase order in the table with the keyboard, activate Dismiss. | A confirmation dialog opens, traps focus, Esc closes it and returns focus to Dismiss. | [ ] To be validated |  |
| K43 | Demo / C1 / Low confidence | Try Accept without the confirmation. | Not applied until the confirmation is ticked. | [ ] To be validated |  |
| K44 | Demo / C1 at 1024 | Repeat K40. | One column. Order is still main content, then suggestion. | [ ] To be validated |  |

### Cross-cutting

| # | Check | Expected | Status | Result / notes |
| --- | --- | --- | --- | --- |
| K50 | Dark theme (toolbar: Theme = Dark), repeat K30 and K40. | Focus ring still visible. | [ ] To be validated |  |
| K51 | Locale toolbar: Español, Français, Português and Pseudo-locale, repeat K30 on C2. | Nothing clipped, labels still tied to controls. | [ ] To be validated |  |
| K52 | Operating system setting "reduce motion" on. | Toasts and skeletons do not animate in a way that distracts. | [ ] To be validated |  |
| K53 | Text spacing (line height 1.5, letter spacing 0.12 em, word spacing 0.16 em, paragraph spacing 2 em) applied by a bookmarklet or extension. | No text cut off or overlapping on C1 and C2. | [ ] To be validated |  |

---

## Part 2. Screen reader

Run each section with **VoiceOver on macOS with Safari** and with **NVDA on Windows with Firefox or Chrome**. Where only one is available, run that one and leave the other row at `[ ] To be validated`. Write down what was actually announced (the words), not what you expected.

Minimum scope required by the product brief: **Suggestion** and **Dialog** in both screen readers. Toast, the two demos and the DataTable follow.

### VoiceOver (macOS, Safari)

Start with Cmd+F5. Move with VO+Right Arrow. Open the rotor with VO+U (headings, landmarks, form controls).

| # | Story | What to check | Expected | Status | Announced / notes |
| --- | --- | --- | --- | --- | --- |
| V1 | Patterns / Suggestion / Invoice card | Reach the suggestion group. | It is announced as a group named "Automatic suggestion". The honest label is the first thing heard. | [ ] To be validated |  |
| V2 | Patterns / Suggestion / Invoice card | Read the evidence list. | Each row says what matched or changed in words ("Matches", "Changed"), not only by colour or icon. The list has a name ("Why this suggestion"). | [ ] To be validated |  |
| V3 | Patterns / Suggestion / All states | Move through loading, suggested, low confidence, accepted, dismissed, error, none. | State changes are announced politely (no alert). "None" is quiet. Loading is announced as busy. | [ ] To be validated |  |
| V4 | Patterns / Suggestion / Low confidence | Focus Accept before the confirmation. | Announced as dimmed or unavailable with the reason (the confirmation hint). | [ ] To be validated |  |
| V5 | Patterns / Suggestion | Press Accept. | The result is announced ("Suggestion applied" or equivalent). Undo is announced when it appears. | [ ] To be validated |  |
| V6 | Components / Dialog / Default | Open the dialog. | Announced as a dialog with its title as name. Focus is read inside it. | [ ] To be validated |  |
| V7 | Components / Dialog / Default | Move with VO+Right Arrow past the last control. | You stay inside the dialog (content behind it is not readable). | [ ] To be validated |  |
| V8 | Components / Dialog / Default | Press Esc. | Dialog closes. Focus and the reader return to the opener, and that is announced. | [ ] To be validated |  |
| V9 | Components / Dialog / Destructive | Open it. | Announced as an alert dialog with the title and the description. | [ ] To be validated |  |
| V10 | Components / Toast / WithUndo | Trigger a toast. | The message is announced without moving focus. The Undo button is reachable and named "Undo". | [ ] To be validated |  |
| V11 | Demo / C2 / Postcode correction | Read the form. | Each field is announced with its label. Use suggestion and Keep mine have clear names. The corrected part of the address is named, not only underlined. | [ ] To be validated |  |
| V12 | Demo / C2 / Use and undo | Use suggestion, then Undo. | Both outcomes are announced. | [ ] To be validated |  |
| V13 | Demo / C1 / Suggested | Use the rotor to list headings and landmarks. | One heading structure (h2 then h3). The suggestion panel is a labelled landmark. | [ ] To be validated |  |
| V14 | Components / DataTable / Selectable | Read a row. | Row checkbox names include the row. Column headers are announced with the cells. Sort state is announced. | [ ] To be validated |  |
| V15 | Components / TextField / Error | Focus the field. | Label, help and error are announced together. | [ ] To be validated |  |
| V16 | Demo / C2 with Locale = Español | Read the page. | The reader switches to Spanish pronunciation where the page declares `lang="es"`, including inside toasts and dialogs. | [ ] To be validated |  |

### NVDA (Windows, Firefox or Chrome)

Start with Ctrl+Alt+N. Browse mode: Down Arrow reads the next line, Tab moves to the next control, `D` jumps by landmark, `H` by heading, `F` by form field. Check Speech Viewer (NVDA menu, Tools) to copy exactly what was spoken.

| # | Story | What to check | Expected | Status | Announced / notes |
| --- | --- | --- | --- | --- | --- |
| N1 | Patterns / Suggestion / Invoice card | Reach the suggestion group in browse mode. | Group named "Automatic suggestion" is announced on entering. | [ ] To be validated |  |
| N2 | Patterns / Suggestion / Invoice card | Read the evidence list line by line. | Status of each row is spoken as words. The list is announced with its item count. | [ ] To be validated |  |
| N3 | Patterns / Suggestion / All states | Watch the status line as the state changes. | Changes are spoken once, politely. No repeated or missing announcements. | [ ] To be validated |  |
| N4 | Patterns / Suggestion / Low confidence | Focus Accept before the confirmation. | Announced as unavailable, with the reason. | [ ] To be validated |  |
| N5 | Patterns / Suggestion | Press Accept. | The result is spoken. Undo is available. | [ ] To be validated |  |
| N6 | Components / Dialog / Default | Open the dialog. | Dialog role and title are spoken. Focus is inside. | [ ] To be validated |  |
| N7 | Components / Dialog / Default | Try to read outside the dialog with the arrow keys. | The background is not reachable while it is open. | [ ] To be validated |  |
| N8 | Components / Dialog / Default | Press Esc. | Closes and returns to the opener. | [ ] To be validated |  |
| N9 | Components / Dialog / Destructive | Open it. | Alert dialog role, title and description are spoken. | [ ] To be validated |  |
| N10 | Components / Toast / WithUndo | Trigger a toast. | The message is spoken without a focus move. Undo is reachable. | [ ] To be validated |  |
| N11 | Demo / C2 / Postcode correction | Press `F` to move through the form fields. | Labels spoken. Correction named in words. | [ ] To be validated |  |
| N12 | Demo / C1 / Suggested | Press `H` and `D`. | Heading outline and landmarks make sense. | [ ] To be validated |  |
| N13 | Components / DataTable / Selectable | Use Ctrl+Alt+Arrow keys to move across cells. | Headers are spoken with each cell. | [ ] To be validated |  |

### What to do with a failure

Open an issue in the project with: story, screen reader and version, browser, the key you pressed, what was announced and what you expected. Fix at the right level (the component, then the pattern, then the demo), re-run `npm run a11y` and the unit tests, and record the fix next to the item here. Do not delete a failed row.
