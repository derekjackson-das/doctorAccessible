# SC 1.4.11 Non-text Contrast

- Standard: WCAG 2.2, W3C Recommendation 12 December 2024
- Level: AA
- Principle and guideline: 1 Perceivable / 1.4 Distinguishable
- Tier 1 source: https://www.w3.org/TR/WCAG22/#non-text-contrast
- Tier 2 source: https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html (updated 4 October 2026)
- Also in: WCAG 2.1, same level. Not in WCAG 2.0.
- Verified against the live source: 2026-10-22 by Derek Jackson with Claude Code, direct fetch of the Recommendation page and the W3C WCAG 2.2 JSON. Focus-indicator grading revised 2026-12-01 against the Understanding page, downloaded that day (#126). Selected and pressed states added 2026-12-02 against the same page, downloaded that day (#109).

## Normative text (tier 1, quoted)

> The visual presentation of the following have a contrast ratio of at least 3:1 against adjacent color(s):
>
> **User Interface Components.** Visual information required to identify user interface components and states, except for inactive components or where the appearance of the component is determined by the user agent and not modified by the author;
>
> **Graphical Objects.** Parts of graphics required to understand the content, except when a particular presentation of graphics is essential to the information being conveyed.

## What it requires, in our words

The parts of a control that tell you it is a control, and what state it is in, must contrast with what is next to them by at least 3:1. That means the border of a text field against the page, the outline of a checkbox, the focus ring against the background, the icon on an icon button. The same applies to the parts of a graphic you need in order to understand it, such as the lines in a chart or the shapes in an icon. Text inside the control is SC 1.4.3. A control's visual identity does not have to come from a border; a filled button whose fill contrasts with the page passes. Controls styled entirely by the browser are exempt, and so are disabled controls.

## How it fails in code

- A text input whose only visual boundary is a border below 3:1 against the page, with no other cue that it is a field. Definite when measured.
- An author-styled focus indicator below 3:1 against the color it is judged against. Definite when computed from declared colors. Understanding 1.4.11 (tier 2) says which color that is: "Most focus indicators appear outside the component - in that case it needs to contrast with the background that the component is on." An indicator only inside the component is judged against the colors next to it inside; one that is the component's border, against both sides; one partly inside and partly outside passes if either part contrasts.
- An author style that removes the outline without replacing it. Definite. F78.
- A focus indicator that meets 3:1 against the background the component sits on, but crosses a neighbouring element (another control's border or fill, a divider) where it falls below 3:1. Likely. Understanding 1.4.11 does not address neighbours, and whether the ring reaches one depends on its offset, its width, and the gap, which a browser check confirms. Technique C40, a two-color indicator, is the fix.
- A focus indicator whose colors cannot be resolved from the code: set by script, by a custom property defined elsewhere, or over an image or gradient. Manual review; measure in a browser.
- A custom checkbox or radio whose checked indicator (the check, the dot, or the fill) is below 3:1 against the colors next to it, with no other cue for the state. Definite when measured. The indicator is measured against what touches it, not against the unchecked state; see "Measuring a state" below.
- A selected or current item in a list, or a pressed toggle button, whose only visual cue for the state is a fill, border, bar, or mark below 3:1 against the colors next to it. Definite when computed from declared colors and nothing else shows the state (a check, an icon, a heavier border, a word). Understanding 1.4.11 gives pale yellow stars on white, at 1.2:1, as a failure of this criterion (Figure 7).
- A selected item whose cue meets 3:1 against the colors around it, but which differs from the unselected items beside it by less than 3:1. Likely. Understanding exempts changes between states of one component "when they do not appear next to each other", and does not say whether a selected item is compared with unselected neighbours that are in view at the same time. Taking the stricter reading, report it, quote the exemption, and say a person should confirm.
- A selected or pressed state shown by a change of hue alone, where the fill still meets 3:1 against what is next to it. Not a finding here; Understanding sends it to SC 1.4.1 (`wcag/sc-1.4.1-use-of-color.md`).
- An icon-only button whose icon is below 3:1 against its background. Definite when measured.
- Chart lines or pie segments that cannot be told apart from each other or the background at 3:1, with no labels or patterns. Likely; definite once measured and no other cue.
- A light gray placeholder-styled border on a field that also has a visible label and sits in a clear layout. Manual review; the question is whether the border is required to identify the component.

## Measuring a state

Two measurements of the same selected item can disagree when they use different pairs of colors. Understanding 1.4.11 (tier 2, updated 4 October 2026) settles which pair counts:

1. **Find the cue that shows the state.** A state indicator must have 3:1 "with the adjacent colors". If a state has two cues, judge the one that identifies it: Understanding's Figure 6 passes a pale yellow star fill because a thicker dark border comes with it.
2. **Measure the cue against the colors that touch it.** A fill across the whole item is measured against what is outside the item: the page, or a neighbouring item where the two touch. A border, bar, or mark inside the item is measured against the item's own colors beside it; Understanding says the adjacent color for such a part "might be another part of the component".
3. **Do not measure one state against the other.** Understanding: the criterion "does not require that changes in color that differentiate between states of an individual component meet the 3:1 contrast ratio when they do not appear next to each other". It adds that the component "must not lose contrast with the adjacent colors" in any state, so test each state (its testing principles).

For a selected card in a list, that means: a fill is measured against the page around the card; a bar or check inside the card is measured against the card's fill. Comparing the selected card with an unselected one is the open case above, graded likely.

## How to meet it

- Technique G195, "Using an author-supplied, visible focus indicator", and Technique C40, "Creating a two-color focus indicator to ensure sufficient contrast with all components".
- Technique G207, "Ensuring that a contrast ratio of 3:1 is provided for icons".
- Technique G209, "Provide sufficient contrast at the boundaries between adjoining colors".
- Technique G174, "Providing a control with a sufficient contrast ratio that allows users to switch to a presentation that uses sufficient contrast".
- Leaving native controls unstyled passes by the exception.

All techniques are tier 2, from the Understanding page linked above.

## Related criteria

- SC 1.4.3 Contrast (Minimum) (entry in this package). Text, including text inside controls.
- SC 2.4.7 Focus Visible (`wcag/sc-2.4.7-focus-visible.md`) and 2.4.11 Focus Not Obscured (Minimum) (`wcag/sc-2.4.11-focus-not-obscured-minimum.md`). Whether focus is visible at all and whether it is covered; this criterion is how strongly it contrasts.
- SC 1.4.1 Use of Color (entry in this package). Whether color is the only cue for state.
- SC 1.1.1 Non-text Content (entry in this package). A graphic also needs a text alternative.
- SC 4.1.2 Name, Role, Value (`wcag/sc-4.1.2-name-role-value.md`). A selected or pressed state also has to be exposed in code; a visible cue that passes here does nothing for a screen reader.
- `patterns/master-detail.md`. A list where one item is current and its detail shows beside it.

## Automated coverage (tier 3)

axe-core has no rule tagged to this criterion. Its `color-contrast` rule covers text only. Control borders, focus rings, and graphics are measured by hand or with a color picker. Rule descriptions: https://dequeuniversity.com/rules/axe/ (axe-core 4.14 rule list).
