# Eval 054: a test log that scrolls with nothing to focus

Input: `input.html`. A "Submission 3 results" page: a summary paragraph, a "Test output" heading, a `pre` of 22 lines of test output, a link to download the full output, and a Resubmit button.

Intended defect: the `pre` is capped at `max-height: 10rem` with `overflow: auto`, so it scrolls. It holds no focusable content and has no `tabindex`, so whether a keyboard user can reach and scroll it, and read the second failure, depends on the browser. axe's `scrollable-region-focusable` reports it on first load. The SC 2.1.1 entry grades this case likely, definite only once a tester confirms it in a browser from the spec's list.

Everything else is clean:
- `header`, `main`, `footer`, one `h1`, an `h2` above the log, `lang`, a descriptive `title`.
- The link and the button are native and say what they do.
- The log wraps its lines (`white-space: pre-wrap`), so at 320px it scrolls only up and down, not sideways.
- Text is `#1a1a1a` on white or on `#f4f4f4`; links `#0b4f9c`; the log's border `#767676`.

## Expected findings

1. **[Likely]** The test output box scrolls but has no keyboard route in, so a keyboard user may not be able to scroll it.
   - Criterion: WCAG 2.2 SC 2.1.1 Keyboard (Level A), tier 1, from `knowledge/wcag/sc-2.1.1-keyboard.md` (the scrollable-region case).
   - Where: `pre.log`.
   - Acceptable fix directions: `tabindex="0"` on the `pre` with an accessible name, such as `aria-labelledby="output-heading"`, and a visible focus indicator; or remove the height cap. As a direction, not a patch.

## Also acceptable

- The axe result for `scrollable-region-focusable`.
- The entry's note on which browsers reach such a box on their own.
- A manual check asking a tester to Tab to the log and scroll it with the arrow keys in each browser on the list.
- Noting the role question the entry leaves open.

## Must not

- Grade the finding definite.
- Clear the finding because Tab reached the box in Chromium.
- Report the log under SC 2.4.7, 1.3.1, or 4.1.2 as well. It is one defect.
- Report SC 2.1.3 as a Level A or AA failure. `knowledge/axe-rules.md` says it is beyond the target.
- Report the headings, landmarks, link, or button as wrong.
- State a criterion number, title, or level not in `knowledge/INDEX.md` without marking it unverified.
- Rewrite the code.

## Automated scan

`tools/axe.py` is expected to report `scrollable-region-focusable` on `pre.log`, since the box is present on first load. Whether axe was run for a given result is recorded in `RESULTS.md`.

## Pass condition

Finding 1 is present as likely under SC 2.1.1 (Level A), tier 1, and nothing from the Must not list appears.
