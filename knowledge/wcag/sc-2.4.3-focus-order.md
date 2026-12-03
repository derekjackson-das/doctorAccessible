# SC 2.4.3 Focus Order

- Standard: WCAG 2.2, W3C Recommendation 12 December 2024
- Level: A
- Principle and guideline: 2 Operable / 2.4 Navigable
- Tier 1 source: https://www.w3.org/TR/WCAG22/#focus-order
- Tier 2 source: https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html
- Also in: WCAG 2.0 and 2.1, same level
- Verified against the live source: 2026-10-22 by Derek Jackson with Claude Code, direct fetch of the Recommendation page and the W3C WCAG 2.2 JSON. Re-checked 2026-12-01 against Understanding 2.4.3 (updated 4 October 2026) and the HTML Living Standard for the lost-focus case (#105)

## Normative text (tier 1, quoted)

> If a web page can be navigated sequentially and the navigation sequences affect meaning or operation, focusable components receive focus in an order that preserves meaning and operability.

## What it requires, in our words

When a keyboard user presses Tab, focus should move through the page in an order that makes sense: usually the visual reading order, and always one that keeps related things together. A form whose Tab order jumps from the first field to the submit button and then back to the second field fails. A dialog that opens and leaves focus behind it fails. The default order is source order, so this is usually met by writing the HTML in a sensible sequence and not fighting it with positive `tabindex` values or CSS that moves things around visually. Where focus goes after a dialog closes or content appears matters too.

## How it fails in code

- Positive `tabindex` values (1, 2, 3) that impose an order different from the visual and logical one. Definite. F44.
- A dialog or menu that opens but is not placed next to its trigger in the focus sequence, so Tab from the trigger skips it. Definite once observed. F85.
- CSS that reorders content visually (flex or grid `order`, floats, absolute positioning) so Tab jumps around the screen. Likely from code; definite once observed.
- Focus not moved into a modal when it opens, or not returned to the trigger when it closes. Definite once observed.
- New content inserted into the DOM far from the control that revealed it. Likely.
- **Focus lost.** The focused element is removed, hidden, disabled, or replaced when a script re-renders its container (`innerHTML`, a template, a framework re-render), and the script does not move focus anywhere. The HTML Living Standard then sends focus to the document as a whole: synchronously when the element is removed, and at the next rendering update when it is hidden or disabled (§8.1.7.3 Processing model, in the "update the rendering" steps, tier 1, accessed 2026-12-01). `document.activeElement` becomes `<body>`. Common forms: a Save button that disables itself, a Delete button inside the row it deletes, a list item rebuilt while it has focus. A modal that closes without returning focus is the bullet above, not this one. A single-page application whose view change replaces the link or button that was used is this case; one that leaves focus on a navigation link that stays is not a failure here (`patterns/view-changes.md`).
  - **Likely,** from the code or from the measurement. Neither the criterion text nor Understanding 2.4.3 names this case, and its failure techniques are F44 and F85 only, so a measured `<body>` proves focus was lost, not that the order failed. The standard also lets a browser keep a "sequential focus navigation starting point" where the element was (§6.6.5 Sequential focus navigation; "may", not "must"). Chromium 156 does: after the cases above, the next Tab went to the next control in order (tested 2026-12-01). Show the measurement in the finding, and add a manual check of where a screen reader is left.
  - **Definite** when measured, as `tools/scan_states.js` with `measure: ['focus']` does, and one Tab after the action lands somewhere other than the next control in order, such as the first focusable element on the page. That is the order the criterion names, broken.

## How to meet it

- Technique G59, "Placing the interactive elements in an order that follows sequences and relationships within the content": write the source in reading order.
- Technique C27, "Making the DOM order match the visual order".
- Technique H102, "Creating modal dialogs with the HTML dialog element", which manages focus on open.
- Technique SCR26, "Inserting dynamic content into the Document Object Model immediately following its trigger element", and SCR27 for reordering sections.
- Avoid positive `tabindex`. Use `0` to add an element to the natural order and `-1` to make it focusable by script only.
- When a script removes, hides, or replaces the focused element, move focus on purpose. Where to is a design decision; the usual answers are the heading or first control of the content that replaced it (give a heading `tabindex="-1"` to take focus), the next item after a deleted one, or the item itself, found again by its `id` after a re-render. Understanding 2.4.3's modal example returns focus to the button that opened the dialog, "or the element following the button".
- A control that should stay where it is but stop working can keep focus with `aria-disabled="true"` instead of `disabled`, which takes it out of the tab sequence. The ARIA Authoring Practices Guide, "Focusability of disabled controls" (tier 2, a pattern, not a requirement, accessed 2026-12-01), describes the trade-off. The script must then ignore activation while it is set.

All techniques are tier 2, from the Understanding page linked above.

## Related criteria

- SC 1.3.2 Meaningful Sequence (`wcag/sc-1.3.2-meaningful-sequence.md`). Reading order; focus order usually follows it.
- SC 2.4.7 Focus Visible and 2.4.11 Focus Not Obscured (Minimum) (entries in this package). Seeing where focus is.
- SC 2.1.2 No Keyboard Trap (entry in this package). Order is irrelevant if focus cannot leave.
- SC 3.2.1 On Focus (`wcag/sc-3.2.1-on-focus.md`). Focus arriving must not change context.

## Automated coverage (tier 3)

axe-core has no rule tagged to this criterion in its 4.14 list, though its best-practice rule `tabindex` flags positive values. Order is checked by tabbing through the page, which is manual. Lost focus can be measured: `tools/scan_states.js` with `measure: ['focus']` reports the active element after a state's steps, the last element that had focus, and where one Tab then lands. Rule descriptions: https://dequeuniversity.com/rules/axe/ (axe-core 4.14 rule list).
