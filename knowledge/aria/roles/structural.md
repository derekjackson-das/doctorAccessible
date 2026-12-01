# Roles: the ones that mirror an element

One entry for the 14 WAI-ARIA 1.2 roles whose only advice is "use the element": `blockquote`, `caption`, `code`, `definition`, `deletion`, `emphasis`, `insertion`, `paragraph`, `strong`, `subscript`, `superscript`, `term`, `time`, and the deprecated `directory`. Each has a native element that does the same job, none has keyboard behavior, and the usual mistake is not leaving the role out but putting it on an element that already meant something else.

- Category: document structure. Every role here has `section` as its superclass in WAI-ARIA 1.2, except `directory`, whose superclass is `list`.
- Normative (tier 1): W3C, "WAI-ARIA 1.2", W3C Recommendation 6 June 2023, the section for each role, https://www.w3.org/TR/wai-aria-1.2/#blockquote (and `#caption`, `#code`, and so on). ARIA in HTML, W3C Recommendation 11 August 2026, the rows for `blockquote`, `caption`, `code`, `dd`, `del`, `dfn`, `dt`, `em`, `figcaption`, `ins`, `p`, `strong`, `sub`, `sup`, and `time`, and its note on `directory`, https://www.w3.org/TR/html-aria/
- Mapping (tier 2): W3C, "HTML Accessibility API Mappings 1.0", Working Draft 26 October 2026, rows 3.5.17 (`blockquote`), 3.5.22 (`caption`), 3.5.24 (`code`), 3.5.29 (`dd`), 3.5.30 (`del`), 3.5.32 (`dfn`), 3.5.37 (`dt`), 3.5.38 (`em`), 3.5.41 (`figcaption`), 3.5.81 (`ins`), 3.5.101 (`p`), 3.5.121 (`strong`), 3.5.123 (`sub`), 3.5.125 (`sup`), 3.5.139 (`time`), https://www.w3.org/TR/html-aam/
- Practice (tier 2): ARIA Authoring Practices Guide, "Structural Roles" (no date on the page), https://www.w3.org/WAI/ARIA/apg/practices/structural-roles/
- Reference (tier 3): MDN Web Docs, "ARIA: definition role", last modified 9 September 2026, https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/definition_role; "ARIA: term role", last modified 20 November 2026, https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/term_role; "ARIA: directory role", last modified 12 May 2025, https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/directory_role. MDN has no page for the other eleven.
- WAI-ARIA 1.3 (Working Draft 4 June 2026): awareness only. Changes to these roles are listed at the end.
- Related entries: `aria/roles/list.md` (for `directory`), `aria/roles/figure.md` and `aria/roles/table.md` (for `caption`), `aria/roles/heading.md`, `aria/aria-in-html.md`, `aria/using-aria.md`, `html/tables.md`
- WCAG: `wcag/sc-1.3.1-info-and-relationships.md`, `wcag/sc-4.1.2-name-role-value.md`
- Verified against the live sources: 2026-12-01 by Derek Jackson with Claude Code. WAI-ARIA 1.2 and 1.3, ARIA in HTML, and HTML-AAM text checked against copies downloaded that day; the APG page and the three MDN pages read in full from downloaded copies; axe-core 4.14.1 run on a test page.

## Status and reporting

A role is not a criterion. Misuse is reported once, under the criterion it breaks, at that entry's confidence. Breaking a WAI-ARIA or ARIA in HTML rule with no barrier shown is advice (`aria/aria-in-html.md`). Any of these roles on its own native element, such as `role="paragraph"` on a `p`, is redundant and never a finding.

## What it is, and the native element

Each role names a kind of content that HTML already has an element for. The definitions below are quoted from WAI-ARIA 1.2; the element is from HTML-AAM and the APG table.

| Role | WAI-ARIA 1.2 definition | Native element | Name |
|---|---|---|---|
| `blockquote` | "A section of content that is quoted from another source." | `blockquote` | From author |
| `caption` | "Visible content that names, and may also describe, a figure, table, grid, or treegrid." | `caption`; `figcaption` (see below) | Prohibited |
| `code` | "A section whose content represents a fragment of computer code." | `code` | Prohibited |
| `definition` | "A definition of a term or concept." | `dd` (see below) | From author (see below) |
| `deletion` | "A deletion contains content that is marked as removed or content that is being suggested for removal." | `del` | Prohibited |
| `directory` | "[Deprecated in ARIA 1.2] A list of references to members of a group, such as a static table of contents." | None; use `ul` or `ol` | From author |
| `emphasis` | "One or more emphasized characters." | `em` | Prohibited |
| `insertion` | "An insertion contains content that is marked as added or content that is being suggested for addition." | `ins` | Prohibited |
| `paragraph` | "A paragraph of content." | `p` | Prohibited |
| `strong` | "Content that is important, serious, or urgent." | `strong` | Prohibited |
| `subscript` | "One or more subscripted characters." | `sub` | Prohibited |
| `superscript` | "One or more superscripted characters." | `sup` | Prohibited |
| `term` | "A word or phrase with a corresponding definition." | `dfn` | From author (see below) |
| `time` | "An element that represents a specific point in time." | `time` | From author on the role; prohibited on the `time` element (see below) |

ARIA in HTML marks each of these roles "NOT RECOMMENDED" on its own element.

**Where the sources disagree.** Each is settled for the stricter reading (principle 13):

- **`dd`, `dt`, and `figcaption`.** HTML-AAM maps `dd` to `definition`, `dt` to `term`, and `figcaption` to `caption`, with an editorial note on `dd` and `dt` that the value may change. ARIA in HTML says all three have no corresponding role. ARIA in HTML is tier 1, so do not count on any of them being exposed with that role. A `dfn` is the term; a `caption` is the table's caption.
- **Naming `definition` and `term`.** In WAI-ARIA 1.2 both take their name from the author, so a name is allowed. MDN (both pages) and the WAI-ARIA 1.3 draft prohibit `aria-label` and `aria-labelledby` on them; MDN says the term itself is the name. Do not name them.
- **Naming `time`.** WAI-ARIA 1.2 allows a name from the author on the role. ARIA in HTML marks the `time` element "Naming Prohibited", and the 1.3 draft prohibits it on the role. Do not name it.

## When writing the role is justified

Rarely. APG, "Structural Roles", says to use the HTML element and lists four cases where the ARIA role is the better choice, summarized: the element cannot be styled to meet the design; testing shows the role is better supported; a legacy page cannot have its markup changed at reasonable cost; a custom element extends an element that does not carry the right meaning (`aria/using-aria.md`, rule 1). For `directory`, never: use a list.

## What the spec asks of authors

WAI-ARIA 1.2 places these on authors. The other roles carry none.

- **`caption`:** "authors SHOULD ensure" it is a direct child of a figure, table, grid, or treegrid; the first child of a table, grid, or treegrid; the first or last child of a figure. And "Authors SHOULD set aria-labelledby on the parent figure, table, grid, or treegrid to reference the element with role caption." When the caption holds both a name and a description, authors MAY point `aria-labelledby` at the name part and `aria-describedby` at the rest.
- **`definition`:** "Authors SHOULD identify the element being defined by giving that element a role of term and referencing it with the aria-labelledby attribute or by making the element with role term a descendant of the element with role definition." MDN, following the 1.3 draft, instead sets `aria-details` on the term to point at the definition. Of the two, only the 1.2 sentence is a requirement today.
- **`emphasis` and `strong`:** "Authors SHOULD use the emphasis role only if its absence would change the meaning of the content", and the same sentence for `strong`. Emphasis is stress; strong is importance. The spec says neither is for typographic styling.
- **`subscript` and `superscript`:** "authors SHOULD use this role only if the absence of the subscript would change the meaning of the content", and the same for `superscript`: chemical formulas and exponents, not styling.
- **`term`:** "Authors SHOULD NOT use the term role on interactive elements such as links because doing so could prevent users of assistive technologies from interacting with those elements."
- **`time`:** "Authors SHOULD limit text contents to a valid date- or time-related string." There is no ARIA attribute for the `time` element's `datetime`, so a `time` role on text such as next Tuesday exposes nothing machine-readable; the `time` element with `datetime` does.
- **`code`:** the one SHOULD in its section is on screen readers and other speech tools (full punctuation), not on authors.

## Attributes and context it needs

From the characteristics tables in WAI-ARIA 1.2:

- **Required context role:** `caption` only: `figure`, `grid`, `table`, or `treegrid`. Every other role here: none.
- **Required owned elements:** none. (`directory` inherits from `list`; WAI-ARIA 1.2 lets a `listitem` sit in a `directory`.)
- **Required states and properties:** none. **Supported:** none beyond the global ones.
- **Prohibited states and properties:** `aria-label` and `aria-labelledby` on `caption`, `code`, `deletion`, `emphasis`, `insertion`, `paragraph`, `strong`, `subscript`, and `superscript`. WAI-ARIA 1.2 marks the global `aria-disabled`, `aria-errormessage`, `aria-haspopup`, and `aria-invalid` as deprecated on all 14.
- **Naming:** as in the table above.

**The parts that go together.** `caption` belongs inside a `figure` or `table` (`aria/roles/figure.md`, `aria/roles/table.md`). `term` and `definition` go together, as `dfn` does with the sentence or `dd` that defines it.

## Where it can and cannot be used

From ARIA in HTML, section 4:

- **Native element:** the element in the table above (redundant, "NOT RECOMMENDED").
- **`caption` element:** "No role other than caption", so no other role may go on a `caption`.
- **Allowed:** the elements that allow any role, such as `div`, `span`, and `p`. On those, ARIA in HTML marks `div`, `span`, and `p` "Naming Prohibited" unless the role allows a name.
- **Not allowed:** every element whose row does not list the role. The ones that matter are elements with a meaning of their own: `a` with `href`, `button`, form fields, `h1` to `h6`, `ul`, `ol`, `li`, `table`, and the landmark elements.

ARIA in HTML: "Authors SHOULD NOT use deprecated directory role." It adds that the role "had no functional difference" from a list.

## What an explicit role takes away

These roles carry less meaning than most elements they could be put on, so the loss runs one way:

- **On a heading, list, or table:** the role replaces the heading, list, or table. `role="paragraph"` on an `h2` removes the heading from the outline; ARIA in HTML allows only `none`, `presentation`, and `tab` on `h1` to `h6` (`aria/roles/heading.md`), so none of these roles may go on a heading at all. `role="directory"` on a `ul` replaces the list; ARIA in HTML gives an `li` the `listitem` role only while its parent is exposed as a list.
- **On a link, button, or form field:** the control is exposed as text. `role="term"` on a link is the case the spec names. ARIA in HTML does not allow it.
- **Other roles on these elements:** `blockquote`, `code`, `del`, `dfn`, `em`, `ins`, `p`, `strong`, `sub`, `sup`, and `time` allow any role, so `role="heading"` on a `p` is valid and replaces the paragraph. The `caption` element allows none.

## How it fails in code

- **One of these roles on something that works as a control:** a link with `href`, a button, a form field, or any element made focusable and clickable with script, such as `<a href="…" role="term">`. The control is exposed with the wrong role. `wcag/sc-4.1.2-name-role-value.md`, definite, the same outcome as a clickable `div` with no role in that entry. On an `a` with no `href` and no script, the role is allowed (ARIA in HTML: "Any role") and is not a finding.
- **One of these roles on a heading, list, or data table,** such as `<h2 role="paragraph">`: the structure is lost. `wcag/sc-1.3.1-info-and-relationships.md`, definite, the same outcome as text styled as a heading with no heading role (F2) in that entry.
- **`role="directory"` on a `ul` or `ol`:** a deprecated role; advice on its own. If the accessibility tree shows the items no longer exposed as list items, `wcag/sc-1.3.1-info-and-relationships.md`, likely. Fix: remove the role.
- **A `caption` role outside a `figure`, `table`, `grid`, or `treegrid`,** or a table with a caption that names nothing because `aria-labelledby` is missing: likely under `wcag/sc-1.3.1-info-and-relationships.md` when the caption is the only thing that identifies the table; otherwise advice.
- **`aria-label` or `aria-labelledby` on a role where naming is prohibited** (`role="paragraph" aria-label="…"`): the name is not supposed to be exposed. Advice, unless the label holds information found nowhere else on the page: then manual review under `wcag/sc-1.3.1-info-and-relationships.md`.
- **`emphasis`, `strong`, `subscript`, or `superscript` used only for styling, or `time` on text that is not a date:** advice against the spec's SHOULD; not a finding.
- **Emphasis or importance shown only by styling,** where it changes the meaning: manual review under `wcag/sc-1.3.1-info-and-relationships.md`; `em` and `strong` are the fix.
- **The role on its own native element:** never a finding.

## How to check

Search the code for each role name. On a `div` or `span`, it is a retrofit: ask whether the element would do. On any element with meaning of its own (a link, button, heading, list, table, form field), see what was replaced. In the browser's accessibility tree, a link carrying `role="term"` no longer shows as a link.

axe (`knowledge/axe-rules.md`), observed with axe-core 4.14.1 on 2026-11-25:

- With the WCAG tags that `tools/axe.py` uses, nothing fires for `role="term"` on a link or `role="paragraph"` on a heading. The best-practice rule `aria-allowed-role` reports both when run with `--tags best-practice`.
- `role="directory"` on a `ul`: `aria-deprecated-role` (axe maps it to 4.1.2) and `listitem` on each item (1.3.1). Grade from this entry, not from the tag.
- `role="caption"` with no figure or table around it: `aria-required-parent` (axe maps it to 1.3.1).
- `aria-label` on `role="paragraph"`: `aria-prohibited-attr`, reported as incomplete, not as a violation.

## WAI-ARIA 1.3 watch

Awareness only; the Working Draft of 4 June 2026 is not a requirement.

- Adds a `mark` role for the `mark` element. APG's "Structural Roles" table already lists it, though WAI-ARIA 1.2 has no such role, and HTML-AAM maps `mark` to it. ARIA in HTML says `mark` has no corresponding role.
- `caption`: may also caption a `group` or `radiogroup`, may be any non-generic descendant rather than a direct child, adds `legend` as a related element, and allows `aria-details` for a long description.
- `definition`: authors MUST give the defined element the `term` role, SHOULD NOT put `definition` on interactive elements, and naming becomes prohibited.
- `term`: the definition becomes optional, `aria-details` SHOULD point to it, and naming becomes prohibited.
- `time`: naming becomes prohibited.
- `deletion`: also covers content that is no longer relevant, and lists `s` as a related element.
- Adds `aria-braillelabel` to the prohibited attributes of the roles that prohibit naming.
- `superscript`: corrects the "See related" link to point at `subscript` (WAI-ARIA 1.2 points it at itself).
