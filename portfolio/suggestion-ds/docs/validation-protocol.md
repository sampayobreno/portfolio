# Validation protocol: 5-person moderated test of the Suggestion pattern on demo C2

Status: **not run.** There are no results. The results tables below are empty on purpose. Nothing from this protocol may appear in a case page, a CV or a post (counts, percentages, quotes, "users understood") until the sessions have been run and the tables filled in by the person who ran them. Until then the case says "to be validated".

## What this test is for

Demo C2 is screen M2 of a conceptual checkout: the person types a shipping address, the system suggests a correction, and the person can use it, keep their own, or undo. The pattern rests on one claim: **people understand the correction is an automatic suggestion that they decide on**, not something that has already happened to their address. This test checks that claim with five people. It also checks that declining and undoing are easy to find and do.

Five people is a small qualitative sample. It can show where the pattern confuses people. It cannot give a success rate that generalises, so report it as "N of 5 did X", never as a percentage.

## Research questions

1. Do people recognise the suggestion as automatic, and as a proposal (not a done change)?
2. Can they decline it ("Keep mine") without hesitating or fearing a penalty?
3. Can they undo after accepting?
4. Do they understand why the system suggested it (the evidence: "Yours" against "Suggested", what changed)?
5. In the low-confidence case, do they notice the warning and the extra confirmation?

## Setup

- **Prototype:** Storybook story `Demo / C2 / Postcode correction` (or the live demo page when it exists), at 390 px width on a phone, or in a desktop browser with the window narrowed to 390 px. Language: English, or the participant's language from the Locale toolbar (Español, Français, Português), if the participant prefers.
- **Stories used:** `Postcode correction` (tasks 1 to 4), `Low confidence` (task 5), optionally `Lookup failed` (task 6).
- **Facilitator:** one person who asks and observes. **Note taker:** a second person if possible, otherwise record the screen with the participant's consent.
- **Duration:** 20 minutes per person. **Participants:** 5 adults who shop online and have typed a delivery address on a phone. No design or developer background. Do not recruit people who have seen the case.
- **Device check before each session:** the demo loads, the sound and screen recording work, example data is shown (no real address needed).

## Consent and data

- Say before starting: "This is a test of a prototype, not of you. There are no wrong answers. You can stop at any time without giving a reason."
- Ask for **verbal or written consent** to take notes and, optionally, to record the screen and audio. Recording is off unless the person agrees. Write the answer in the results table.
- **No personal data.** The demo uses fictional example addresses; participants must not type their real address, name, email or phone. If they start to, stop them and use the example data. Identify participants as P1 to P5 only. Do not store names, emails or faces next to the results.
- Keep recordings and notes in a private place, delete recordings after the notes are final, and say so to the participant.
- Do not offer anything that could be read as payment for a specific answer.

## Script

### 1. Welcome (2 min)

Read the consent statement. Ask: "How often do you buy things online, and do you usually type your address on a phone?" (context only, not scored).

### 2. Tasks (12 min)

Give each task as a short scenario. Do not use the words "suggestion", "automatic", "accept", "dismiss" or "undo" in the task text. Ask the participant to think aloud. Do not help unless they are stuck for more than 60 seconds, then note the time and the hint you gave.

| Task | Story | Scenario to read | Success criterion | Facilitator question after the task |
| --- | --- | --- | --- | --- |
| T1 Understand | Postcode correction | "You are buying a lamp. The address step is open. Take a moment to look at the screen and tell me what you see." | Says, unprompted or after "what do you think this box is?", that the screen is **offering a correction** that **the system made automatically** and that they still have to decide. Recognises the label "Automatic suggestion". | "Who made this proposal? Has your address changed yet?" |
| T2 Decide to decline | Postcode correction | "You are sure the address you typed is right. Continue without changing it." | Activates **Keep mine** (or equivalent) without help, and the typed values stay. | "What did you expect to happen to your address when you chose that?" |
| T3 Accept | Postcode correction (reload) | "This time, you think the system might be right. Use its correction." | Activates **Use suggestion**, and describes what changed (the postcode). | "What changed in your address? How do you know?" |
| T4 Undo | Postcode correction (continue from T3) | "You changed your mind. Go back to what you typed originally." | Finds and activates **Undo**, which stays in place next to the accepted value (there is no toast in this flow), and the original values return. | "What did you do to go back? Was it easy to find?" |
| T5 Low confidence | Low confidence | "Here the system is less sure. Use its correction." | Notices the warning, reads or ticks the confirmation, then uses the suggestion. Does not apply it without noticing the warning. | "What did the extra message tell you? What would you have done without it?" |
| T6 Optional: failure | Lookup failed | "The check did not work. Carry on with your address." | Continues without being blocked, finds the retry option or ignores it calmly. | "How did you feel when it did not work?" |

### 3. Closing questions (4 min)

1. "In your own words, what is the box under the address for?" (record the words)
2. "How much did you trust it, from 1 (not at all) to 5 (completely)? Why?" (context, not a success measure)
3. "What would make you trust it more or less?"
4. "Was there a moment you felt something was done for you without asking?"

### 4. Wrap-up (2 min)

Thank the person, repeat that no data is kept with their name, and ask if they want their recording deleted now.

## What to observe

For each task note, without interpreting during the session:

- **Where the eyes and the finger go first.** Does the person look at the "Automatic suggestion" label? At the evidence ("Yours" and "Suggested")? At the buttons?
- **Words used.** Do they say "suggestion", "correction", "the system changed it", "it fixed my address"? The last two show they think it is already done.
- **Hesitation.** Pauses over 3 seconds before choosing, and what they say during them.
- **Errors.** Wrong button, accepting by accident, trying to edit the suggestion text, asking "where is undo?".
- **Recovery.** Whether they undo or correct without help.
- **Hints given** and at what time.
- **Accessibility needs seen.** Zoom, large text, voice input, switch or screen reader use, if the participant uses them (do not ask people to pretend).

## Success criteria (per participant, then counted)

A participant **recognises it as a suggestion** (T1) if they say, in their own words, that the system offers a correction that they decide on, before or without prompting. Prompted only after a direct hint counts as **recognised with a hint**.

| Criterion | Pass | Fail |
| --- | --- | --- |
| C-1 Recognises "Automatic suggestion" (T1) | Says it is an automatic proposal and not yet applied | Thinks it was applied, or cannot say what it is |
| C-2 Can decline (T2) | Uses **Keep mine** in under 60 s without a hint, values unchanged | Needs a hint, picks the wrong control, or edits by hand without finding the button |
| C-3 Can accept (T3) | Uses **Use suggestion** and can say what changed | Cannot say what changed |
| C-4 Can undo (T4) | Finds and uses **Undo** without a hint | Needs a hint, or cannot find the in-place Undo |
| C-5 Notices low confidence (T5) | Mentions the warning or ticks the confirmation before applying | Applies without reading the warning |

Report each as "N of 5". If fewer than 4 of 5 pass C-1, C-2 or C-4, treat it as a design problem to fix and re-test, not as noise.

## Results

Fill one row per participant right after the session. Leave a cell empty if it was not observed. Do not average, round up or rewrite what was seen.

### Sessions

| Participant | Date | Device and browser | Language | Consent to notes | Consent to recording | Assistive tech used | Facilitator | Note taker |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P1 |  |  |  |  |  |  |  |  |
| P2 |  |  |  |  |  |  |  |  |
| P3 |  |  |  |  |  |  |  |  |
| P4 |  |  |  |  |  |  |  |  |
| P5 |  |  |  |  |  |  |  |  |

### Task outcomes

Use `pass`, `pass with hint`, `fail` or `n/a`.

| Participant | C-1 Recognises suggestion (T1) | C-2 Declines (T2) | C-3 Accepts (T3) | C-4 Undoes (T4) | C-5 Low confidence (T5) | T6 failure (optional) | Time on T2 (s) | Time on T4 (s) | Hints given |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P1 |  |  |  |  |  |  |  |  |  |
| P2 |  |  |  |  |  |  |  |  |  |
| P3 |  |  |  |  |  |  |  |  |  |
| P4 |  |  |  |  |  |  |  |  |  |
| P5 |  |  |  |  |  |  |  |  |  |
| **Count of 5** |  |  |  |  |  |  |  |  |  |

### Observations and words used

| Participant | What they said it was (own words) | Trust 1 to 5 and why | Moments of confusion | Errors and recovery | Quotes worth keeping (no personal data) |
| --- | --- | --- | --- | --- | --- |
| P1 |  |  |  |  |  |
| P2 |  |  |  |  |  |
| P3 |  |  |  |  |  |
| P4 |  |  |  |  |  |
| P5 |  |  |  |  |  |

### Findings and changes

| # | Finding (what was seen, in how many of 5) | Severity (blocks the task, slows it, cosmetic) | Change made or decided | Re-tested? |
| --- | --- | --- | --- | --- |
|  |  |  |  |  |

## After the sessions

1. Fill the tables the same day. Delete recordings once the notes are final.
2. Write the findings as counts ("3 of 5 recognised it as a suggestion without a hint"), with the facilitator's name and the date. No percentages, no "users".
3. If something fails, fix it in the pattern, re-run `npm run a11y` and the unit tests, and run the failed task again with new participants. Keep the original results in the tables; do not overwrite them.
4. Only then update the case page text. Until then the case keeps the line: "Test with 5 people: to be validated."
