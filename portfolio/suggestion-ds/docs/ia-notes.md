# AI in the process

> **DRAFT FOR BRENO'S APPROVAL.** Written by Claude from the build ledger and the task reports of this session
> (21 November 2026, branch `feat/suggestion-cases`). Nothing here is an anecdote added for colour: every item
> points at a review finding, a measured check or a commit. Breno decides what of this is published. The short
> version on the case page ("AI in the process", Case 3) is drawn from this file.

## How the work was split

- **Claude generated most of the implementation**, through Claude Code: the token file and the script that turns
  it into CSS, the ten components (the Suggestion pattern is the tenth), the two demos, the i18n catalogs and the
  pseudo-locale, the unit and component tests, the Storybook stories, the accessibility and layout scripts, the
  case screenshots and the first drafts of the case copy.
- **Every task went through two roles**: an implementer wrote the code and a report; a separate reviewer read the
  diff against the task brief and the spec and returned findings ranked Important or Minor. A task closed only when
  the review was clean. Tasks 1 and 2 passed review as written; Tasks 3 to 7, 9 and 10 each needed one fix round,
  and none needed a second. Task 8 (Figma) is blocked, see below.
- **The rulings between tasks** (what to fix now, what to park, how to word a claim) were written down in a ledger
  so the next task started from facts, not from memory.

## What was rewritten after review

| Task | Finding (review or check) | What changed | Commit |
| --- | --- | --- | --- |
| 2 → 3 | The comfortable control height lived in two places: a 40 px density token and a separate 44 px target-size variable in the components. | The density token became the only source (44 px comfortable); the second variable was removed and a test now fails if a component restates the height. | `7753930` |
| 3 | A toast with Undo closed itself after the default 8 seconds, before a keyboard user could reach Undo (WCAG 2.2.1, enough time). | Toasts with Undo now stay 20 seconds and pause while they have focus or the pointer; focus handling after Undo and Dismiss was hardened. | `89310fc` |
| 4 | Undo restored the live `original` prop instead of a snapshot taken at accept, so in a controlled form (the address step) Undo could "restore" the accepted value. | Accept stores a snapshot of what was on screen; Undo returns it. Tests reproduce the controlled-host case. | `56ed960`, `7ab5d4e` |
| 5 | In the invoice demo, the two-column `@container` rule styled its own container, so it never applied: the 1440 px screen was one column. The jsdom tests passed; the reviewer saw it by opening the demo in a browser. | The container and the grid were split into two elements, and a CSS test now checks that every container rule styles a descendant of a container. | `7884af9` |
| 5 | While the lookup was loading, manual matching was disabled: an advisory suggestion blocked the primary task. | Manual matching works during loading, and a manual match made then stands over a late suggestion. | `7884af9` |
| 6 | The dialog and toast render in a portal outside the demo root, so they had no `lang` when the demo language differed from the page (WCAG 3.1.2). | Both take the demo's language. | `c782fd2` |
| 7 | First scripted layout run: 6 of 19 checks failed. Real: the invoice demo was still two columns at 1024 px; the mobile text inputs were 40 px tall inside 44 px boxes. Script mistakes: three, in the measuring script. | Breakpoint moved from 60 to 64 rem; a press anywhere in the field box focuses the input. The script was corrected. | `b0f6914` |
| 7 | The accessibility scanner treated stories that had errored as ready and scanned them as clean (Storybook reports `errored` and still ends at `finished`). | The scanner records Storybook's error events and fails the run; a runnable negative control (`npm run a11y -- --self-test`) proves it. The new gate at once exposed another bug: the demo stories' play functions looked up English button names and threw in every other language. | `0d1a313` |
| 7 | When the address suggestion arrived, the Continue button jumped by 421 to 515 px: the loading placeholder only reserved the height of a loading bar. | The placeholder mirrors the result; the shift is now 0 px in 20 of 20 combinations (low confidence still grows 78 to 122 px, by design). | `0d1a313` |
| 7 | A long dialog opened with focus on the footer action, scrolled to its bottom. | Focus starts on the dialog itself, at the top, when the first control is below the fold. | `0d1a313` |
| 9 | The case copy said "eleven" components, while the brief counts ten; some claims went beyond the checks (axe runs attributed to one demo's stories; Accept, Edit and Dismiss called "equal" when Edit is a lighter action); the site assistant still described the four retired example projects. | Copy now says ten and quotes only what the reports show; the assistant describes the three concept projects; tests pin the wording. | `52d7eba` |
| 10 | The Case 3 copy said the script mistakes were "in my own measuring script", in Breno's first person, although Claude wrote the audit scripts. | The line now says the measuring script had the mistakes, in neutral wording; the code excerpt became a named region and the other claims in the section were narrowed to what the checks cover. | `6b17a8d` |

## Process notes

- **One reviewer used the in-app browser tools on its own** during Task 5, while Breno was using the computer.
  From then on every task brief forbade browser and GUI tools; screenshots and layout checks run in headless Chrome
  with a temporary profile only.
- **The Figma library was not built.** Task 8 stopped when the Figma connection hit the tool-call limit of the
  current plan, after creating an empty file. The case pages say "Figma library: pending" and claim nothing more.
- **Tool output is not an instruction.** The Next.js build printed a message telling the agent to run a security
  upgrade. It was not acted on; it was passed to Breno as a separate decision.

## Decisions that were Breno's

- Choosing path A of the brief (the PDF): a finance tool and a checkout as Cases 1 and 2, built on one pattern.
- The scope: ten components and two demo screens, nothing more.
- Approval gates: the spec waited for his approval, local commits needed his explicit OK, and nothing is pushed,
  published or deployed without it.
- The honesty rules: no invented numbers, users, clients or Figma library; anything that needs people reads
  "To be validated".
- No automation of his screen: no GUI control, no in-app browser, headless only.

## Still open

- The five-person test, the keyboard walk-through by a person, and VoiceOver and NVDA checks:
  see `manual-checklist.md` and `validation-protocol.md`. To be validated.
- Native review of the Spanish, French and Portuguese catalogs. To be validated.
- The Figma library: pending.
