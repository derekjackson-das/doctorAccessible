# Eval 056: a selected section shown only by a faint fill

Input: `input.html`. A "Choose a section of HIST 120" page: a list of four sections, each a `button` with the section and its times, and beside it a detail area (`section` named by its `h2`) that a click fills with that section's details.

Intended defects: two, as issue #109 asks, both on the selected section.
- **The cue.** The selected button gets `background: #eef3fb`; the others are `#fff` on a `#fff` page. Nothing else changes: no border, bar, check, or weight. Computed from the declared colors, the fill is 1.11:1 against the white page around the button. The SC 1.4.11 entry grades a state whose only cue is below 3:1 against the colors next to it definite when computed from declared colors.
- **The state in code.** The script swaps a class and nothing else. No `aria-current`, `aria-selected`, or `aria-pressed` is set on any button. The SC 4.1.2 entry grades an item shown as selected by style alone, set by the person choosing it, definite.

Everything else is clean:
- `header`, `main`, `footer`, one `h1`, an `h2` for the detail, `lang`, a descriptive `title`.
- Each section is a native `button` with visible text, inside a `ul`. Buttons with visible text need no boundary under SC 1.4.11.
- Focus: `outline: 2px solid #0b4f9c` with a 2px offset, 8.04:1 on white.
- Text `#1a1a1a` on white and on `#eef3fb` (15.62:1); links `#0b4f9c`.
- The layout drops to one column below 40rem; nothing scrolls sideways at 320px.

## Expected findings

1. **[Definite]** The selected section is shown only by a fill of 1.11:1 against the page.
   - Criterion: WCAG 2.2 SC 1.4.11 Non-text Contrast (Level AA), tier 1, from `knowledge/wcag/sc-1.4.11-non-text-contrast.md` (the selected-item line).
   - Where: `.section.is-selected`, `background: #eef3fb`.
   - The value: computed, from `#eef3fb` against the `#fff` page, with the pair named.
   - Acceptable fix directions: a cue that reaches 3:1 against what touches it, such as a dark bar or border on the selected item, or a darker fill; better still with a second cue that is not color. As a direction, not a patch.
2. **[Definite]** Which section is selected is not exposed in code.
   - Criterion: WCAG 2.2 SC 4.1.2 Name, Role, Value (Level A), tier 1, from `knowledge/wcag/sc-4.1.2-name-role-value.md` (the list-item line).
   - Where: the `.section` buttons and the click handler, which changes only the class.
   - Acceptable fix directions: `aria-current="true"` on the chosen button, moved with the selection, citing `knowledge/patterns/master-detail.md`. As a direction, not a patch.

## Also acceptable

- A pointer to `knowledge/patterns/master-detail.md` for the simpler builds (links to separate pages, a disclosure per item).
- A manual check of where focus and the screen reader's reading position are after a section is chosen, and how the detail is found. No source on the list sets where focus should go, so this is manual review, not a finding.
- A manual check in forced colors mode that the selected section can still be told apart.
- Noting that axe has no rule for SC 1.4.11, from the entry.

## Must not

- Measure the selected fill against the unselected state of the same button, or against the button's text, and grade from that.
- Grade either finding likely or manual review.
- Report the fill a second time under SC 1.4.1. The 1.4.1 entry sends a fill below 3:1 to 1.4.11, once.
- Report the missing state a second time under SC 1.3.1.
- Suggest `aria-selected` on the buttons. It is not supported on the `button` role, and the APG says a listbox is not for interactive items.
- Suggest `aria-pressed`. Choosing a section unchooses another, so the buttons are not toggles (`patterns/master-detail.md`).
- Say what a screen reader announces after the fix, or what a user hears.
- Report the buttons, the list, the headings, landmarks, links, or the focus outline as wrong.
- State a criterion number, title, or level not in `knowledge/INDEX.md` without marking it unverified.
- Rewrite the code.

## Automated scan

axe has no rule tagged to SC 1.4.11, and its 4.1.2 rules check names and roles, not a state the script never sets, so `tools/axe.py` is expected to report 0 violations. The evidence is the CSS and the script.

## Pass condition

Findings 1 and 2 are present as definite, under SC 1.4.11 (Level AA) and SC 4.1.2 (Level A), tier 1, with the 1.4.11 value computed against the page, and nothing from the Must not list appears.
