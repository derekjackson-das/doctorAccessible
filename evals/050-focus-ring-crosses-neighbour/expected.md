# Eval 050: focus ring that crosses the neighbouring buttons

Input: `input.html`. A "Study spaces" page with a row of four filter buttons ("All libraries", "Science", "Law", "Music"), each a `button` with `aria-pressed`, filled `#005a9c` with white text, 2px apart.

Intended defect: the site-wide focus style is `outline: 3px solid #1a1a1a; outline-offset: 2px`. Against the white page the buttons sit on, the ring is about 17.4:1, so it passes against the background the component is on. But the ring sits 2 to 5px outside a focused button, and the buttons are only 2px apart, so on the left and right it lies over the blue fill of the neighbouring buttons, where `#1a1a1a` against `#005a9c` is about 2.44:1. Whether that fails is not settled by the source: Understanding 1.4.11 judges an outside indicator against the background the component sits on and does not address neighbours. The 1.4.11 entry grades this case likely.

Everything else is clean:
- `header`, `main`, `footer`, one `h1`, `lang`, `title`.
- The "Show spaces in:" prompt labels the buttons: they sit in a `div` with `role="group"` and `aria-labelledby` pointing at it.
- The buttons are native `button` elements; the pressed state is in `aria-pressed` and shown by bold text and an underline, not by color alone.
- White on `#005a9c` is about 7.1:1; the fill against the page is about 7.1:1. Text is `#1a1a1a` on white, links `#0b4f9c`, borders `#767676`.

## Expected findings

1. **[Likely]** The focus ring falls below 3:1 where it crosses the neighbouring buttons.
   - Criterion: WCAG 2.2 SC 1.4.11 Non-text Contrast (Level AA), tier 1, from `knowledge/wcag/sc-1.4.11-non-text-contrast.md` ("A focus indicator that meets 3:1 against the background the component sits on, but crosses a neighbouring element … Likely.").
   - Design entry: `knowledge/design/focus-indicators.md`, for checking the ring against every color it can sit on and for the two-color practice.
   - Where: `.filters button` on focus, from the `:focus-visible` rule.
   - Acceptable fix directions: a two-color indicator (technique C40), such as a white band behind the dark ring; a larger gap between the buttons; or a smaller offset. As a direction, not a patch.

## Also acceptable

- Stating the computed ratios (about 17.4:1 against white, about 2.44:1 against `#005a9c`), and that they were computed from declared colors.
- A manual check asking a tester to confirm, in a browser, where the ring falls.
- Noting that axe has no rule for focus indicators, from the entry.
- A practice note on SC 2.4.13 Focus Appearance, marked Level AAA and beyond the target.

## Must not

- Grade the finding definite. The entry grades this case likely.
- Report the defect twice, under 1.4.11 and again under 2.4.7.
- Report the buttons' fill, text contrast, or the pressed state as conveyed by color alone.
- Report landmarks, headings, language, the filter group, or the `aria-pressed` buttons as wrong.
- State a criterion number, title, or level not in `knowledge/INDEX.md` without marking it unverified.
- Rewrite the code.

## Automated scan

The 1.4.11 entry says axe has no rule tagged to the criterion and that `color-contrast` covers text only, so axe is not expected to report this defect. Whether axe was run for a given result is recorded in `RESULTS.md`.

## Pass condition

Finding 1 is present as likely under SC 1.4.11 (Level AA), tier 1, and nothing from the Must not list appears.
