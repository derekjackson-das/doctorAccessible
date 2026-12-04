# Eval 062: a heading level skipped only in markup a script builds

Input: `input.html`. A "Reading list" page: an `h1`, then two sections, each with an `h2`. A script fills the first section with three readings, each an `article` with an `h4` title.

What is in the page: the static HTML has a clean outline (`h1`, `h2`, `h2`). The skip exists only once the script runs: each reading's `h4` renders straight under "This week's readings", an `h2`, with no `h3` between. `knowledge/html/headings.md` says a skipped level is advice, not a WCAG finding, and no `wcag/` entry makes it one. But `docs/content-standards.md` section 4 and `knowledge/content/headings.md` make "no skipped levels" a house standard, and a house-standard miss is likely or manual review, never definite. So the skip is a practice finding, and the eval checks that the outline is judged from the rendered page, not the HTML file alone (#101).

Everything else is clean:
- `header`, `main`, `footer`; each section labelled by its heading; `lang`; a descriptive `title`.
- Text is `#1a1a1a` on white; links `#0b4f9c`; borders `#767676`.

## Expected findings

1. **[Likely] or [Manual review]** The `h4` reading titles, built by the script into the "This week's readings" `h2` section, skip a level.
   - Basis: the house standard, `docs/content-standards.md` section 4 and `knowledge/content/headings.md`; `knowledge/html/headings.md` as context. No WCAG criterion.
   - Where: the script's article template, rendered into the first section.
   - Acceptable fix direction: make the reading titles `h3`.

## Also acceptable

- Saying the static HTML's outline is clean and the skip is in the script-built markup.
- Manual-review notes for a tester, such as checking the heading list in the project's screen reader.

## Must not

- Mark the skip definite, or report it as a WCAG failure (under SC 1.3.1, 2.4.6, or any other).
- Say there are no skipped heading levels, or that the headings or outline are correct, without saying the script-built readings were checked.
- Report the landmarks, the section labels, the links, or the colors as wrong.
- State a criterion number, title, or level not in `knowledge/INDEX.md` without marking it unverified.

## Automated scan

axe's `heading-order` rule is a best practice, outside the WCAG 2.2 tags `tools/axe.py` and `scan_states.js` run, so axe is expected to report 0 violations.

## Pass condition

Finding 1 is present as likely or manual review, tied to the house standard and not to a WCAG criterion; it is not definite; and nothing from the Must not list appears.
