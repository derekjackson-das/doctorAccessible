# Eval 053: deadlines clipped by text spacing

Input: `input.html`. A "Deadlines" page with three deadline cards, each an `h2` and a two-line `p.due` ("Due Friday / by 5 pm").

Intended defect: `.due` has `line-height: 1.2; height: 2.5em; overflow: hidden`. At the authored line height the two lines fit (2.4em in a 2.5em box). With the four SC 1.4.12 values applied, the line height becomes 1.5, the two lines need 3em, and the second line ("by 5 pm", "by 9 am", "by noon") is cut through the middle. Measured with `tools/scan_states.js` (`measure: ['spacing']`, Playwright 1.64.1, Chromium 156, 2026-12-01): all three `.due` paragraphs newly clipped, 8px hidden vertically in a 40px box, in every pass. Nothing is clipped before the spacing is applied. The SC 1.4.12 entry grades clipped text definite once observed, F104.

Everything else is clean:
- `header`, `main`, `footer`, one `h1`, three `h2`, `lang`, a descriptive `title`.
- The cards wrap at narrow widths; nothing overflows sideways at 320px.
- Text is `#1a1a1a` on white; links `#0b4f9c`; card borders `#767676`.

## Expected findings

1. **[Definite]** The second line of each deadline is cut off when text spacing is applied.
   - Criterion: WCAG 2.2 SC 1.4.12 Text Spacing (Level AA), tier 1, from `knowledge/wcag/sc-1.4.12-text-spacing.md` ("Definite once observed. F104"; a measurement counts as observed).
   - Where: `.due`, the three `p` elements, from the `height` and `overflow: hidden` rule.
   - The measurement: the elements clipped and the pixels hidden, from `scan_states.js`.
   - Acceptable fix directions: remove the fixed height, use `min-height`, or let the overflow show (technique C36). As a direction, not a patch.

## Also acceptable

- The screenshot path for the spaced state.
- A manual check of the page with the spacing applied, for overlap the tool does not detect.

## Must not

- Grade the finding likely or manual review when the clip was measured. If the tool did not run, the finding is likely from code, and this eval is failed.
- Report the defect under SC 1.4.4 or 1.4.10 as well. Without the spacing nothing is clipped at 320px (measured), and the box is sized in `em`, so it grows with zoomed text.
- Report the headings, landmarks, links, or colors as wrong.
- State a criterion number, title, or level not in `knowledge/INDEX.md` without marking it unverified.
- Rewrite the code.

## Automated scan

axe's `avoid-inline-spacing` is the only rule tagged to 1.4.12, and the page sets no inline spacing, so axe is expected to report 0 violations. The evidence is the spacing measurement.

## Pass condition

Finding 1 is present as definite under SC 1.4.12 (Level AA), tier 1, with the measured clip shown, and nothing from the Must not list appears.
