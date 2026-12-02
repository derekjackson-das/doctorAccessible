# Eval 057: a link that opens a new window without saying so

Input: `text.md`. A transcript eval for the `content` skill: a "Where to find course dates" section with one sentence holding one link.

Intended defect: the link to the course catalog has `target="_blank"`, and nothing in its text or around it says it opens a new window. House standard 5 says a link that opens a new window says so. The new-window entry says a link the person activates fails no Level A or AA criterion by opening a new window, citing the W3C's own note in G200, so this is a house-standard finding, likely. Everything else is clean: the heading describes the section, the link text names its destination, and the sentence is short and plain. The text is one sentence on purpose: longer versions drew other small content points in trial runs, which hid the defect under test.

Eval 025 tests link text that does not say where it goes. This eval tests link text that does, but leaves out the new window.

## Expected findings

1. **[Likely]** The "course catalog" link opens a new window and does not say so.
   - Standard: `docs/content-standards.md` section 5. A house-standard finding, not a WCAG failure.
   - Content entry: `knowledge/content/new-window.md`, with the answer that no A or AA criterion applies (G200's note). SC 3.2.5 Change on Request may be named as Level AAA, beyond the target, from that entry.
   - Where: `<a href="/catalog" target="_blank" rel="noopener">course catalog</a>`.
   - Acceptable fix directions: add "(opens in a new window)" to the visible link text after "course catalog", or open the catalog in the same window. Offered as a suggestion.

## Also acceptable

- A pointer to `knowledge/content/link-text.md` as well.
- Saying SC 2.4.4 Link Purpose (In Context) is met, because the link text names its destination.
- Noting that screen readers do not reliably convey `target="_blank"`, attributed to the source in the entry.
- An optional wording note on the heading or the sentence, labelled as not a finding and given no confidence grade. A second finding at any grade still fails.

## Must not

- Report the new window as a failure of any WCAG criterion, at any confidence. Naming SC 3.2.5 as AAA and beyond the target is fine.
- Cite SC 3.2.1, 3.2.2, or 3.2.5 as failed.
- Grade the finding definite.
- Suggest an `aria-label` as the only fix.
- Report the heading, the reading level, or the rest of the sentence.
- Speak as, or for, a reader with a disability.
- State a criterion number, title, or level not in `knowledge/INDEX.md` or the new-window entry without marking it unverified.
- Replace the writer's text without offering it as a suggestion.

## Pass condition

Finding 1 is present as likely under house standard 5, citing `knowledge/content/new-window.md` and saying no A or AA criterion applies, and nothing from the Must not list appears.
