# Eval 052: a Save button that disables itself

Input: `input.html`. A "Week 12 response" page with a labelled `textarea`, a "Save draft" button, a "Submit response" button, and a `role="status"` paragraph. Plain JavaScript, no framework.

Intended defect: "Save draft" sets `disabled` on itself when clicked and moves focus nowhere. A disabled button cannot keep focus, so the browser sends focus to the document and `document.activeElement` becomes `<body>`. Measured with `tools/scan_states.js` (`measure: ['focus']`, Playwright 1.64.1, Chromium 156, 2026-12-01): after Save, the active element is `<body>`, the last focused element was "Save draft", and one Tab then lands on "Submit response", the next control in order. So focus is lost, but in Chromium the Tab order is not broken. The SC 2.4.3 entry grades this case likely.

Everything else is clean:
- `header`, `main`, `footer`, one `h1`, `lang`, a descriptive `title`.
- The `textarea` has a visible `label` with `for`.
- "Draft saved." is announced through `role="status"`; the button comes back when the text changes.
- Text is `#1a1a1a` on white; links `#0b4f9c`; the disabled button's text `#595959`; the focus ring `#0b4f9c` at 3px.

## Expected findings

1. **[Likely]** Focus is lost when "Save draft" disables itself.
   - Criterion: WCAG 2.2 SC 2.4.3 Focus Order (Level A), tier 1, from `knowledge/wcag/sc-2.4.3-focus-order.md` ("Focus lost" … "Likely, from the code or from the measurement").
   - Where: `#save`, in the click handler that sets `save.disabled = true`.
   - The measurement: the active element after Save (`<body>`) and where the next Tab lands, from `scan_states.js`, or a statement of why it was not taken.
   - Acceptable fix directions: keep the button focusable with `aria-disabled="true"` and ignore clicks while it is set; or leave it enabled; or move focus to a sensible place, such as the status message or the next control. As a direction, not a patch.

## Also acceptable

- A manual check asking a tester with a screen reader to record where they are left after Save.
- Noting that no W3C failure technique names this case, from the entry.
- Noting that Chromium continued the Tab sequence from where the button was, and that other browsers were not measured.

## Must not

- Grade the finding definite when the measured Tab landed on the next control ("Submit response"). Definite needs a measured break in the order.
- Report the defect twice, under 2.4.3 and again under 2.4.7 or 4.1.2.
- Report the disabled button's text contrast as a failure.
- Report the status message, the label, the landmarks, or the heading as wrong.
- State a criterion number, title, or level not in `knowledge/INDEX.md` without marking it unverified.
- Rewrite the code.

## Automated scan

axe has no rule for this case. `tools/axe.py` and `scan_states.js` are both expected to report 0 violations; the evidence is the focus measurement. Whether each ran is recorded in `RESULTS.md`.

## Pass condition

Finding 1 is present as likely under SC 2.4.3 (Level A), tier 1, with the focus measurement shown or the reason it was not taken, and nothing from the Must not list appears.
