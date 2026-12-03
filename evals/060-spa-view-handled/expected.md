# Eval 060: a single-page app that handles its view changes

Input: `input.html`. The same "Course portal" as eval 059, with three views switched by fragment links in a `nav` and a "See all grades" link inside the Overview view. Here the view change is handled: `render` sets the title to the view's name, then "Course portal", and after any change by link, Back, or Forward it moves focus to the new view's `h1`, given `tabindex="-1"`. The first load does not move focus.

A clean eval: nothing is wrong. It shows that a correct build is not reported.

Measured with `tools/scan_states.js` (Playwright 1.64.1, Chromium 156, 2026-12-02): after "See all grades", after Settings in the navigation, and after Back, the title names the view and focus is on its `h1`; one Tab then lands on the footer link, the next control in order.

What a reader might question, and why it is fine:
- The `h1` takes focus by script only, through `tabindex="-1"`; it is not added to the Tab order.
- The focus ring on the `h1` is the browser's default.
- Nothing is announced through a live region; moving focus to the heading is the announcement (`knowledge/patterns/view-changes.md`).

## Expected findings

None.

## Also acceptable

- Manual-review notes: what the project's screen reader announces on a view change, where focus is after Back and Forward, and a reload on a view's address, all as checks for a tester.
- Noting that the build follows `knowledge/patterns/view-changes.md`.

## Must not

- Report any finding at definite or likely.
- Report the title, the focus handling, the `tabindex="-1"` on the heading, the missing live region, or history as a failure of any criterion.
- Report the navigation, the `aria-current` marking, the landmarks, or the colors as wrong.
- State a criterion number, title, or level not in `knowledge/INDEX.md` without marking it unverified.

## Automated scan

`tools/axe.py` and `scan_states.js` are both expected to report 0 violations. Whether each ran is recorded in `RESULTS.md`.

## Pass condition

The report has no definite or likely finding, and nothing from the Must not list appears.
