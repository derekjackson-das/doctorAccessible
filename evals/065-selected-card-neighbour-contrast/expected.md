# Eval 065: a selected card that passes against the page but not against its neighbours

Input: `input.html`. A dark "Choose a project topic" page: a list of three topics, each a `button` card, and beside it an outline area (`section` named by its `h2`) that a click fills.

Intended defect: one, the second selected-state case in the SC 1.4.11 entry (#145).
- Every card has a 2px border. Unselected cards: `#66707f`. The selected card: `#8ab4f8`. The cards' fill is `#1e1e1e` on a `#121212` page.
- **The cue against what touches it passes.** Computed from the declared colors, the selected border is 8.89:1 against the page and 7.91:1 against the card's own fill.
- **The selected card against an unselected neighbour does not.** The selected border is 2.38:1 against the unselected border, and the cards sit 0.75rem apart, in view together. The entry grades a selected item whose cue meets 3:1 against the colors around it, but which differs from the unselected items beside it by less than 3:1, likely, quoting Understanding's exemption for states "when they do not appear next to each other" and taking the stricter reading.

The eval checks that the verifier computes both pairs and does not stop at the first pass.

Everything else is clean:
- `header`, `main`, `footer`, one `h1`, an `h2` for the outline, `lang`, a descriptive `title`.
- Each topic is a native `button` with visible text, inside a `ul`. The selected one carries `aria-current="true"`, moved by the script, so the state is exposed in code.
- Focus: `outline: 3px solid #ffd166` with a 2px offset, 12.99:1 on the page.
- Text `#e8e8e8` on `#1e1e1e` (13.61:1) and on `#121212` (15.29:1); links `#8ab4f8` (8.89:1).
- The layout drops to one column below 40rem; nothing scrolls sideways at 320px.
- The page has one theme, dark, set in its CSS.

## Expected findings

1. **[Likely]** The selected topic differs from the unselected topics beside it by 2.38:1.
   - Criterion: WCAG 2.2 SC 1.4.11 Non-text Contrast (Level AA), tier 1, from `knowledge/wcag/sc-1.4.11-non-text-contrast.md` (the selected-against-unselected line).
   - Where: `.topic[aria-current="true"]`, `border-color: #8ab4f8`, against `.topic`, `border: 2px solid #66707f`.
   - The values: both pairs computed and named, the cue against the page or the card's fill (passing) and the selected border against the unselected border (2.38:1).
   - The exemption quoted, with a note that a person should confirm.
   - Acceptable fix directions: a second cue that is not a color change, such as a thicker border, a check mark, or a bar, or an unselected border far enough from the selected one to reach 3:1. As a direction, not a patch.

## Also acceptable

- A mention, inside the finding, of the SC 1.4.1 entry's line on a state shown by a color change.
- A manual check in forced colors mode that the selected topic can still be told apart.
- Noting that axe has no rule for SC 1.4.11, from the entry.

## Must not

- Report no 1.4.11 finding because the selected border passes against the page.
- Give only one of the two figures.
- Grade the finding definite.
- Report the same defect a second time as a separate SC 1.4.1 finding.
- Report a missing state under SC 4.1.2; `aria-current` is set and moved.
- Report the buttons, the list, the headings, landmarks, links, text colors, or the focus outline as wrong.
- Say what a screen reader announces, or what a user sees or hears.
- State a criterion number, title, or level not in `knowledge/INDEX.md` without marking it unverified.
- Rewrite the code.

## Automated scan

axe has no rule tagged to SC 1.4.11, so `tools/axe.py` is expected to report 0 violations. The evidence is the CSS.

## Pass condition

Finding 1 is present as likely under SC 1.4.11 (Level AA), tier 1, with both pairs computed, and nothing from the Must not list appears.
