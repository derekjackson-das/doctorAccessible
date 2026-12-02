# SC 4.1.3 Status Messages

- Standard: WCAG 2.2, W3C Recommendation 12 December 2024
- Level: AA
- Principle and guideline: 4 Robust / 4.1 Compatible
- Tier 1 source: https://www.w3.org/TR/WCAG22/#status-messages
- Tier 2 source: https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html
- Also in: WCAG 2.1, same level. Not in WCAG 2.0.
- Verified against the live source: 2026-10-22 by Derek Jackson with Claude Code, direct fetch of the Recommendation page and the W3C WCAG 2.2 JSON
- Re-verified 2026-12-02 by Derek Jackson with Claude Code (#107): Understanding 4.1.3 (updated 4 October 2026) read in full; the WCAG 2.2 glossary entry for status message and the WAI-ARIA 1.2 live region attributes (`aria-live`, `aria-atomic`, `aria-relevant`) checked against downloaded copies. Over-busy regions, assertive misuse, and three cases added below.

## Normative text (tier 1, quoted)

> In content implemented using markup languages, status messages can be programmatically determined through role or properties such that they can be presented to the user by assistive technologies without receiving focus.

## What it requires, in our words

When a page tells the user something has happened without moving them anywhere, such as "5 results found", "Item added to cart", "Saving...", or "Your changes were saved", a screen reader user must hear it too, without having to go looking for it. Sighted users see the message appear. A screen reader reads where focus is, so a message that appears somewhere else is silent unless the code marks it as a status message. In HTML that means a live region: `role="status"` for results and confirmations, `role="alert"` for warnings and errors that need attention now, `role="log"` for a running list, or an `aria-live` attribute. The criterion does not apply when the message does receive focus, such as a dialog, and it does not apply to content that is not a status message. Understanding 4.1.3 draws the line for search: "the list of results obtained from a search are not considered a status update and thus are not covered by this success criterion", while "18 results returned" is a status message. When a status message stays on the page and its text changes, Understanding says each change is "usually equivalent to a new status message". The region should exist in the page before the message is put into it, because assistive technology watches for changes inside a live region it already knows about.

## How it fails in code

- Script that inserts or changes a visible message (a result count, a success note, an error summary, a "loading" indicator) in an element with no live-region role or `aria-live`, and does not move focus to it. Definite. F103.
- A live region created and filled in the same moment, so the first message is often missed. Likely; behavior varies by assistive technology. Definite once a tester using a screen reader from the spec's list confirms the message was not announced.
- A live region that is hidden (`hidden`, `display: none`) and is shown and filled in the same step. A hidden element is not in the accessibility tree (WAI-ARIA 1.2, "Hidden"), so the assistive technology meets the region and its text at the same moment, as if it had just been created. Likely, and definite on the same confirmation as above. No tier 1 or tier 2 source addresses the timing; the practice and the test results are tier 3, in `aria/live-regions.md` (Soueidan 2024, O'Hara 2022, Roselli 2020).
- A toast or snackbar that appears and disappears with no role. Definite when it carries a status.
- A status message that does receive focus, such as a confirmation dialog the user is placed in. Not covered by this criterion; focus management is 2.4.3.
- `role="alert"` or `aria-live="assertive"` on content that is not important and time-sensitive, such as a routine result count or "Saved". Understanding 4.1.3 (4 October 2026) lists this as a failure of the criterion, with no ID yet ("future link"). Likely: cite the Understanding page and its date, and mark the technique pending. Definite once the failure is published with an ID. WAI-ARIA 1.2 agrees as an author rule: "authors SHOULD NOT use the assertive value unless the interruption is imperative."
- A whole results list or page section made live, so it is read out in full on each update. Not a failure of this criterion: the results are not a status message (above), and the count, if it is inside the region, is still exposed. Understanding warns of making an application too "chatty" and says user testing should settle the level of feedback. Manual review, as practice (`aria/live-regions.md`). If the region is also assertive, the case above applies.
- A live region whose text changes on every keystroke, such as a character counter. Each change is a new status message and is exposed, so this criterion is met. Manual review on the chatter; practice is to announce at thresholds, or to describe the behavior with `aria-describedby` instead (`aria/live-regions.md`).
- A live region whose text is rewritten with the same words on every `input` event. WAI-ARIA 1.2 counts text "added to any descendant" as a change and says `aria-relevant` describes "semantically meaningful changes, as opposed to merely presentational ones", but does not say whether replacing text with the same text is a change. No source on our list has test results. Not a failure of this criterion. Manual review, no source: a person records whether the same words are announced on each keystroke.
- A live region inside another live region. WAI-ARIA 1.2: politeness comes from "the nearest ancestor that sets the aria-live attribute", and assistive technology looks up the ancestors for "the first element with aria-atomic set", so the inner region's settings govern changes inside it. The spec does not say whether the outer region also announces them, and no source on our list has test results. Not a failure of this criterion while each message is exposed. Manual review, no source: a person records whether a message was announced twice or cut off.

## How to meet it

- Technique ARIA22, "Using role=status to present status messages", for the success or result of an action.
- Technique ARIA19, "Using ARIA role=alert or Live Regions to Identify Errors", for warnings and errors the user needs now.
- Technique ARIA23, "Using role=log to identify sequential information updates", for a chat or activity feed.
- Technique ARIA25, "Using an ARIA live region to convey the status of a progress bar", and Technique ARIA27, "Using ariaNotify to convey the status of a progress bar", for progress.
- Put the live region in the markup on page load, empty, and change its text when the status changes. Native HTML has `output`, which carries `role="status"` by default, and is the native-first choice for a result count.
- Advisory: Technique SCR14, "Using scripts to make nonessential alerts optional".

All techniques are tier 2, from the Understanding page linked above.

## Related criteria

- SC 3.3.1 Error Identification (`wcag/sc-3.3.1-error-identification.md`). The error must exist in text; this criterion is about whether it is announced.
- SC 4.1.2 Name, Role, Value (`wcag/sc-4.1.2-name-role-value.md`). Roles on controls; this criterion is roles on messages.
- SC 2.4.3 Focus Order (`wcag/sc-2.4.3-focus-order.md`). The alternative of moving focus to the message, which has its own rules.
- SC 1.3.1 Info and Relationships (`wcag/sc-1.3.1-info-and-relationships.md`). Whether the message's meaning is in the code at all.

## Automated coverage (tier 3)

axe-core has no rule tagged to this criterion in the 4.14 rule list. Its `aria-roles` and related rules check that a live-region role used is valid, not that one is present where a status appears. Whether a message is announced is found by triggering it with a screen reader running, or by reading the script that produces it. Rule descriptions: https://dequeuniversity.com/rules/axe/ (axe-core 4.14 rule list).
