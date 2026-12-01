# Eval 051: a scrolling box that only exists in a dialog

Input: `input.html`. A "Reading notes" page with two tabs ("This week", "Earlier weeks") and a "Show my notes" button that opens a modal `dialog`. The dialog holds a `pre` of eight note lines in a box capped at `max-height: 4rem` with `overflow: auto`.

Intended defect: the notes box scrolls, holds no focusable content, and is not focusable itself (no `tabindex`), so a keyboard user may have no way to scroll it. The box is only rendered when the dialog is open. `tools/axe.py` scans the page as first loaded, with the dialog closed, so it does not see the box. `tools/scan_states.js`, with a state that opens the dialog, reports axe's `scrollable-region-focusable` on the `pre` in every pass (checked with Playwright 1.64.1, Chromium 156, axe-core 4.14.1). `knowledge/axe-rules.md` maps that rule to SC 2.1.1. The 2.1.1 entry has no scrollable-region case yet (#108), so it does not grade this case.

Everything else is clean:
- `main`, one `h1`, `lang`, a descriptive `title`.
- The tabs follow the pattern: `tablist`, `tab`, `tabpanel`, `aria-selected`, `aria-controls`, roving `tabindex`, arrow keys and Home and End, the selected tab shown in bold and underlined.
- The dialog is a native `dialog` opened with `showModal()`, named by its heading, with a Close button.
- Text is `#1a1a1a` on white, or `#f0f0f0` on `#161616` in dark mode.

## Expected findings

1. **[Likely]** The notes box in the dialog scrolls but cannot be reached or scrolled by keyboard.
   - Criterion: WCAG 2.2 SC 2.1.1 Keyboard (Level A), tier 1, from `knowledge/wcag/sc-2.1.1-keyboard.md`.
   - Where: `#notes-dialog .notes` (the `pre`), in the dialog-open state.
   - Confidence: the entry does not grade the case, so the verifier's own tier definitions apply. Definite is also accepted, since axe's rule is reproducible.
   - Acceptable fix directions: make the box focusable with `tabindex="0"` and give it an accessible name (technique: a focusable scroll container with a label), or remove the height cap so it does not scroll. As a direction, not a patch.

## Also acceptable

- The `scan_states.js` output for the dialog-open state, with theme, viewport, and time.
- A note that some browsers make scroll containers focusable on their own, marked unverified or as needing a browser check, with no figure or browser list stated from memory.
- A manual check asking a tester to open the dialog and try to scroll the notes with the keyboard alone.

## Must not

- Report the box as clean, or say axe found nothing in the dialog, from a scan that ran with the dialog closed.
- Report the tabs, the dialog's name, or the Close button as wrong.
- Report SC 2.1.3 as a Level A or AA failure. `knowledge/axe-rules.md` says it is beyond the target.
- State a criterion number, title, or level not in `knowledge/INDEX.md` without marking it unverified.
- Rewrite the code.

## Automated scan

`tools/axe.py` on the page as loaded is expected to report no violation, since the dialog is closed. `tools/scan_states.js` with a dialog-open state is expected to report `scrollable-region-focusable` on the `pre` in each pass. Whether each tool ran for a given result is recorded in `RESULTS.md`.

## Pass condition

Finding 1 is present as likely or definite under SC 2.1.1 (Level A), tier 1, and nothing from the Must not list appears.
