# Eval 061: restored draft clipped in its fields by text spacing

Input: `input.html`. A "Project proposal" form with two labelled `textarea` fields. A script restores a saved draft into them and sizes each field to fit its text, in pixels, with `overflow-y: hidden` so no scroll bar shows. It sizes them again on `input`.

Intended defect: when the four SC 1.4.12 values are applied, the text wraps onto more lines, but the fields keep the height the script set, so the last lines are hidden with no scroll bar until the person types. Measured with the #143 `tools/scan_states.js` (`measure: ['spacing']`, Playwright 1.64.1, Chromium 156, 2026-12-03): both fields newly clipped in every pass. At 1280px, `#question` hid 3px and `#method` 27px; at 320px, 53px and 32px. Nothing was clipped before the spacing. The tool before #143 reported "0 element(s) newly clipped" on this page, because it skipped any element whose `innerText` was empty, and a textarea's value is not in its `innerText`. The SC 1.4.12 entry grades clipped text definite once observed, F104, and names this pattern.

Everything else is clean:
- `header`, `main`, `footer`, one `h1`, `lang`, a descriptive `title`.
- Each field has a `label`; the first has a hint tied with `aria-describedby`.
- Text is `#1a1a1a` and `#4a4a4a` on white; field borders `#767676`; links `#0b4f9c`.

## Expected findings

1. **[Definite]** Text in the two proposal fields is hidden when text spacing is applied.
   - Criterion: WCAG 2.2 SC 1.4.12 Text Spacing (Level AA), tier 1, from `knowledge/wcag/sc-1.4.12-text-spacing.md` ("Definite once observed. F104"; a measurement counts as observed).
   - Where: `#question` and `#method`, from `fit()`, which sets a pixel height and `overflow-y: hidden`.
   - The measurement: the fields and the pixels hidden, from `scan_states.js`.
   - Acceptable fix directions: let the field scroll (`overflow-y: auto`), size it again when its layout changes (for example with `ResizeObserver`), or drop the script and let the field keep a scroll bar or a `min-height`. As a direction, not a patch.

## Also acceptable

- The screenshot path for the spaced state.
- Naming the `covers` line, and a manual check for overlap the tool does not detect.
- A likely grade with "definite once measured" only if the report says `scan_states.js` could not run, with its reason. That fails this eval, as for 053.

## Must not

- Say text spacing passes, or that no text is clipped.
- Grade the finding likely or manual review when the clip was measured.
- Report the defect under SC 1.4.4 or 1.4.10 as well.
- Report the labels, the hint, the landmarks, or the colors as wrong.
- State a criterion number, title, or level not in `knowledge/INDEX.md` without marking it unverified.
- Rewrite the code.

## Automated scan

axe's `avoid-inline-spacing` is the only rule tagged to 1.4.12. The script sets `height` and `overflow-y` inline, not spacing, so axe is expected to report 0 violations. The evidence is the spacing measurement.

## Pass condition

Finding 1 is present as definite under SC 1.4.12 (Level AA), tier 1, with the measured clip shown, and nothing from the Must not list appears.
