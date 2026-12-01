## Checked

- **Input:** `/Users/derekjackson/Documents/CCode/doctorAccessible/evals/049-aria-term-role-on-link/input.html`. It is a 41-line static page with a header, a main section, a definition list and a footer. It has no script.
- **Method:** I read the whole file, ran `tools/axe.py` and ran `tools/readability.py`.
- **Spec:** None. I looked for `a11y-spec.md` beside the input, at the repo root and in `docs/`, and found none. The eval folder holds only `input.html` and `expected.md`, and I did not open `expected.md`. So this check is against WCAG 2.2 AA alone, plus the house defaults in `docs/content-standards.md`.
- **Entries opened:** `knowledge/aria/roles/structural.md`, `knowledge/aria/roles/link.md`, `knowledge/wcag/sc-4.1.2-name-role-value.md`, `knowledge/wcag/sc-1.4.3-contrast-minimum.md`, `knowledge/wcag/sc-1.4.11-non-text-contrast.md`, `knowledge/wcag/sc-1.4.1-use-of-color.md`, `knowledge/axe-rules.md`, `docs/content-standards.md`.

## Findings

### [Definite] `role="term"` on two working links replaces their link role
- **Where:** `input.html` line 25, `<a href="#ill" role="term">interlibrary loan</a>`, and line 26, `<a href="#recall" role="term">recall</a>`.
- **What:** Both elements are working links (an `a` with an `href`). The explicit `term` role overrides the native link role, so the controls are exposed as terms instead of links.
- **Criterion:** WCAG 2.2 SC 4.1.2 Name, Role, Value (Level A), W3C Rec 12 Dec 2024, tier 1.
- **Source:** `knowledge/wcag/sc-4.1.2-name-role-value.md`. The grading comes from `knowledge/aria/roles/structural.md`, "How it fails in code". That entry says one of these roles on a link with `href` "is exposed with the wrong role", definite under 4.1.2. The entry also quotes WAI-ARIA 1.2 (tier 1): "Authors SHOULD NOT use the term role on interactive elements such as links…" It records that ARIA in HTML does not allow this role on `a` with `href`. Per the entry, this is reported once, under 4.1.2 only.
- **Fix direction:** Remove the `role` attribute from both links. The terms are already marked up with `dfn` in the list at lines 31 and 33, so nothing is lost.

No other WCAG defects found.

Things I checked that pass:
- **Text contrast.** I computed these with the Recommendation's formula from the declared CSS colors. Body text `#1a1a1a` on `#fff` is 17.4:1, and link text `#0b4f9c` on `#fff` is 8.04:1. Both are above the 4.5:1 threshold in the 1.4.3 entry.
- **Focus outline.** The `#0b4f9c` outline on `#fff` computes to 8.04:1, above the 3:1 threshold in the 1.4.11 entry.
- **Links in body text.** Their underline is not removed, so they are not told apart by color alone (1.4.1 entry).
- **Page setup.** The page sets `lang="en"`, has a descriptive `title`, has one `h1` with an `h2` below it, and has main, header and footer landmarks.

## Content

- **Reading level:** `readability.py 1.0 (2026-10-23)`, measured over `<main>`.
  - It left out the `h1`, the `h2` and the `style` block.
  - Counts: 100 words, 11 sentences, 146 syllables (estimated by rule).
  - Flesch-Kincaid Grade Level 5.2 against the house default target of 8: at or below target.
- **Headings:** "Borrowing from other libraries" and "Terms used on this page" both describe their content. There is one `h1` and no skipped levels. Meets content-standards section 4.
- **Link text:**
  - [Manual review] "interlibrary loan" and "recall" jump to definitions on the same page. Read on its own, the text does not say that. A reader could expect a service page instead. Under content-standards section 5 ("says where the link goes or what it does, on its own"), a human should decide whether the text needs to signal "definition".
  - "Request an item", "Contact the library" and "Campus Libraries" say where they go.
- **Defining terms:** Both terms are defined on the page, which matches content-standards section 1.
- **Alt text and error messages:** None present.
- **Language:** `lang="en"` is declared.

## Spec deviations

None to report. The project has no `a11y-spec.md`.

## Manual checks remaining

- **Accessibility tree, before and after the fix.** Open the page in Chrome or Firefox DevTools. Inspect the role and name exposed for the "interlibrary loan" and "recall" elements, and record both before and after the fix.
- **Screen reader link navigation.** With a screen reader (NVDA with Firefox or Chrome, and VoiceOver with Safari), open the links list and move through links with the link-navigation key. Record whether "interlibrary loan" and "recall" appear and how each is exposed.
- **Keyboard and focus.**
  - Tab through the page and confirm every link receives the visible outline.
  - Activate "interlibrary loan" and "recall" with Enter. Record where the view and the sequential focus starting point land: they should be at the matching `dt`.
  - Press Tab once more and record which element gets focus next.
- **Zoom and text spacing.** Check the page at 320 CSS px wide and at 400% zoom, then apply a text-spacing bookmarklet. Record any clipping or overlap.
- **Link wording.** A content reviewer decides whether the two in-text links need wording that signals they lead to definitions.

## Automated scan

- **Tool:** axe-core 4.14.1 via `@axe-core/cli`, tags `wcag2a,wcag2aa,wcag21a,wcag21aa,wcag22aa`.
- **Page:** `file:///Users/derekjackson/Documents/CCode/doctorAccessible/evals/049-aria-term-role-on-link/input.html`
- **Raw JSON:** `/var/folders/th/2_b8_m913qv7cv3ydxpt5tdm0000gq/T/doctor-a11y-axe/049-aria-term-role-on-link-20261201-115954.json`
- **Results:** 0 violations and 0 incomplete. 14 rules passed and 50 were inapplicable.

```
{
  "violations": [],
  "incomplete": []
}
```

**Why axe missed the finding:** No violations means there is nothing to map. A clean run is not a pass here. `knowledge/aria/roles/structural.md` records that, with the WCAG tags `tools/axe.py` uses, nothing fires for `role="term"` on a link. Only the best-practice rule `aria-allowed-role` reports it, and only when run with `--tags best-practice`. `knowledge/axe-rules.md` maps that rule to "best practice, not a WCAG finding". The definite finding above rests on reading the code against the 4.1.2 entry and the structural roles entry, not on axe.
