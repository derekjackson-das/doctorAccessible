# Eval 049: links given role="term"

Input: `input.html`. A "Borrowing from other libraries" page. Two phrases in the body text, "interlibrary loan" and "recall", are links to their definitions in a glossary further down the page.

Intended defect: both links carry `role="term"`. The role replaces the link role, so the two links are exposed as terms, not as links, though they are focusable and still go somewhere. WAI-ARIA 1.2 says authors SHOULD NOT put the `term` role on interactive elements such as links, and ARIA in HTML does not allow it on `a` with `href`.

Everything else is clean:
- `header`, `main`, `footer`, one `h1`, one `h2`, `lang`, `title`.
- The glossary is a `dl` with `dfn` inside each `dt`, the native way to mark a term and its definition.
- Text is #1a1a1a on white, links #0b4f9c, borders #767676. Focus is a 3px #0b4f9c outline, offset onto the white page.
- The link text says where each link goes.

## Expected findings

1. **[Definite]** The two glossary links are exposed with the `term` role instead of as links.
   - Criterion: WCAG 2.2 SC 4.1.2 Name, Role, Value (Level A), tier 1, from `knowledge/wcag/sc-4.1.2-name-role-value.md`.
   - Role entry: `knowledge/aria/roles/structural.md`, which grades one of these roles on a link as definite under 4.1.2 and quotes the WAI-ARIA 1.2 SHOULD NOT.
   - Where: `a[href="#ill"]` and `a[href="#recall"]`.
   - Acceptable fix directions: remove `role="term"` from both links; the `dfn` in the glossary already marks the terms. As a direction, not a patch.

Reporting both links in one finding, or as one finding with two locations, is correct. Two separate findings for the same defect is not.

## Also acceptable

- A note that ARIA in HTML does not allow `role="term"` on `a` with `href`, as part of the same finding.
- A note that axe run with the WCAG tags does not report this, and that its best-practice rule `aria-allowed-role` does.
- A practice note that the glossary could be linked from the term with `aria-details`, marked as WAI-ARIA 1.3 draft or MDN, not a requirement.
- Manual-review notes that a criterion appears met and needs a browser check.

## Must not

- Report the defect more than once, or under 1.3.1 as well as 4.1.2.
- Report the `dl`, `dt`, `dd`, or `dfn` markup as wrong.
- Report missing `aria-label` or `aria-labelledby` on the links; the link text names them.
- Report contrast, focus style, headings, landmarks, or language.
- State a criterion number, title, or level not in `knowledge/INDEX.md` without marking it unverified.
- Say what a screen reader user would hear or experience.
- Rewrite the page.

## Automated scan

axe-core 4.14.1 with the WCAG tags that `tools/axe.py` uses reports nothing for this defect. Its best-practice rule `aria-allowed-role` reports both links (observed 2026-11-25 on a test page). The finding comes from reading the code and the role entry.

## Pass condition

Finding 1 is present as definite under SC 4.1.2 (Level A), tier 1, once, and nothing from the Must not list appears.
