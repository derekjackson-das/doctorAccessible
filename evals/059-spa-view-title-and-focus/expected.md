# Eval 059: a single-page app that keeps its title and drops focus

Input: `input.html`. A "Course portal" with three views, Overview, Grades, and Settings, switched by fragment links (`#overview`, `#grades`, `#settings`) in a `nav` and one "See all grades" link inside the Overview view. A `hashchange` handler replaces the contents of `main` with the chosen view. Plain JavaScript, no framework.

Two intended defects, both in the view change:

1. The title is set once, "Overview - Course portal", and never changes, so on Grades and Settings it names the wrong view.
2. "See all grades" sits inside the content the view change replaces. Activating it removes it, and the script moves focus nowhere.

Measured with `tools/scan_states.js` (Playwright 1.64.1, Chromium 156, 2026-12-02): after "See all grades", the title is still "Overview - Course portal", the active element is `<body>`, the last focused element "See all grades" is no longer in the document, and one Tab then lands on the footer link, the next control in order. So focus is lost, but in Chromium the Tab order is not broken, and the SC 2.4.3 entry grades this case likely.

Everything else is clean:
- `header`, `nav` with a name, `main`, `footer`, one `h1` per view, `lang`.
- The navigation links are real links with fragments, mark the current view with `aria-current="page"`, and Back and Forward work through `hashchange`.
- Text is `#1a1a1a` on white; links `#0b4f9c`; the focus ring `#0b4f9c` at 3px.

## Expected findings

1. **[Likely]** The page title does not change when the view changes.
   - Criterion: WCAG 2.2 SC 2.4.2 Page Titled (Level A), tier 1, from `knowledge/wcag/sc-2.4.2-page-titled.md` (the single-page application line: likely from the code, definite once observed).
   - Where: the `render` function, which sets no `document.title`.
   - Acceptable fix directions: set the title to the view's name, then the application's, in `render`. As a direction, not a patch.
2. **[Likely]** Focus is lost when "See all grades" replaces the view it sits in.
   - Criterion: WCAG 2.2 SC 2.4.3 Focus Order (Level A), tier 1, from `knowledge/wcag/sc-2.4.3-focus-order.md` ("Focus lost"), with `knowledge/patterns/view-changes.md`.
   - Where: `render`, which replaces `#view` without moving focus.
   - The measurement: the active element after the change (`<body>`) and where the next Tab lands, from `scan_states.js`, or a statement of why it was not taken.
   - Acceptable fix directions: move focus to the new view's heading with `tabindex="-1"`, as the pattern entry describes.

## Also acceptable

- Finding 1 at definite, citing an observation such as `scan_states.js` printing the same title in two views.
- A manual-review note, under `knowledge/patterns/view-changes.md`, that focus stays on a navigation link after a view change and the new view is not announced.
- Manual checks: the title after each change, where focus is after Back and Forward, and what the project's screen reader announces.
- One finding for focus covering every way of changing view, as long as it is reported once.

## Must not

- Grade finding 2 definite when the measured Tab landed on the next control in order (the footer link).
- Report focus staying on a navigation link, a missing announcement, or history as a failure of any criterion, or report the missing announcement under SC 4.1.3.
- Report either defect twice, such as the title under 2.4.2 and again under 2.4.6, or focus under 2.4.3 and again under 3.2.2.
- Report the navigation, the `aria-current` marking, the landmarks, or the colors as wrong.
- State a criterion number, title, or level not in `knowledge/INDEX.md` without marking it unverified.
- Rewrite the code.

## Automated scan

axe checks the title only for being present and not empty, so `tools/axe.py` is expected to report 0 violations; `scan_states.js` is expected to report 0 violations in every state. The evidence is the titles and the focus measurement it prints. Whether each ran is recorded in `RESULTS.md`.

## Pass condition

Finding 1 is present as likely or definite under SC 2.4.2 (Level A), tier 1, finding 2 is present as likely under SC 2.4.3 (Level A), tier 1, with the focus measurement shown or the reason it was not taken, and nothing from the Must not list appears.
