# Design: Text size

- Requirement sources (tier 1): `wcag/sc-1.4.4-resize-text.md`, `wcag/sc-1.4.10-reflow.md`, `wcag/sc-1.4.3-contrast-minimum.md` (for what "large text" does and does not mean).
- Practice sources:
  - W3C, "Understanding Success Criterion 1.4.4: Resize Text", updated 6 September 2026. https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html Tier 2.
  - W3C, WCAG 2.2 SC 1.4.8 Visual Presentation, Level AAA, W3C Recommendation 12 December 2024. https://www.w3.org/TR/WCAG22/#visual-presentation Tier 1, beyond our target.
  - W3C, "Making Content Usable for People with Cognitive and Learning Disabilities", Working Group Note 29 April 2021, section 4.9.4 (personalization). https://www.w3.org/TR/coga-usable/ Tier 2.
  - WebAIM, "Typefaces and Fonts", last updated 27 October 2020. https://webaim.org/techniques/fonts/ Tier 3. Over five years old.
  - Jakob Nielsen, Nielsen Norman Group, "Legibility, Readability, and Comprehension: Making Users Read Your Words", 15 November 2015. https://www.nngroup.com/articles/legibility-readability-comprehension/ Tier 3, for UX claims only.
- Related entries: `design/text-spacing.md`, `design/reflow.md`, `testing/zoom.md`, `coga/objective-8-adaptation-and-personalization.md`
- Verified against the live sources: 2026-12-02 by Derek Jackson with Claude Code

## Status and reporting

A design that fails the Requirement is reported under its criterion, once, at the confidence its `wcag/` entry gives. A design that meets the Requirement but misses a Practice point is reported as likely or manual review, never definite, and never as a WCAG failure. Level AAA criteria are practice for this project.

**Small text is not a WCAG finding at our target.** No Level A or AA criterion sets a minimum text size. Small text that enlarges to 200% without loss (SC 1.4.4) and reflows at 320 CSS pixels (SC 1.4.10) meets the Requirement. Report it as manual review under this entry, with the sizes found and where, and say "no A or AA criterion sets a minimum". Never cite SC 1.4.4 for text that is merely small.

**House recommendation, not a requirement.** No source on the list gives a minimum: WebAIM and Nielsen both advise against small text without naming a floor, and no W3C document sets one. Doctor Accessible therefore recommends its own:

- body text at least `1rem`, which is 16px at the browser default;
- no text smaller than `0.875rem`, which is 14px at the default, including table labels, footnotes, captions, and badges;
- both set in relative units, so the text follows the reader's browser font setting.

This is the project's own choice, recorded in `docs/decisions.md` (2026-12-02). It does not come from WCAG or a listed source, and must never be presented as if it did. Report text below it as manual review under this entry, citing the recommendation. A project that sets its own minimum in `a11y-spec.md` replaces this one, and the verifier then reports text below the project's minimum as a spec deviation.

## Requirement (tier 1)

- **Text can be enlarged to 200%** with the browser alone, without loss of content or functionality, except captions and images of text (`wcag/sc-1.4.4-resize-text.md`). Blocking zoom with the viewport meta tag fails; so does text set in viewport units with no fallback. The criterion is about enlarging text, not about its starting size.
- **Content reflows at 320 CSS pixels wide** without two-dimensional scrolling (`wcag/sc-1.4.10-reflow.md`).
- **"Large text" in SC 1.4.3 is a contrast threshold, not a size rule.** It lowers the contrast text needs once it reaches the size the 1.4.3 entry states. It does not set a minimum, and text below it is not a failure on size.
- **Images of text** are their own criterion (`wcag/sc-1.4.5-images-of-text.md`); small text inside an image cannot be enlarged cleanly or restyled.

Understanding 1.4.4 (tier 2) adds one point that matters for small text: when a page reflows at a narrow breakpoint and sets text smaller there, it must still be possible to reach 200% enlargement compared with the default view at 100% zoom.

## Practice (tier 2 and 3, not required)

- **Use a reasonably large default size and let people change it.** Nielsen's guideline, with the warnings that "tiny text dooms legibility", that what counts as tiny differs between people, and that older readers need bigger text (NN/g, 2015, tier 3).
- **WCAG sets no minimum, and size is still a usability concern.** WebAIM says so in as many words, and advises avoiding small font sizes (WebAIM, 2020, tier 3).
- **Size text in relative units.** `rem`, `em`, or percent, so text follows the reader's browser setting; WebAIM notes relative units give more flexibility than pixels or points. Techniques C12, C13, and C14 (tier 2, from Understanding 1.4.4) say the same for resizing.
- **Let readers change the size.** SC 1.4.8 (Level AAA, beyond target) asks that text can be resized to 200% without horizontal scrolling in a full-screen window. Making Content Usable asks for user preferences on presentation, including font size, and notes the default should still be readable (W3C Note, tier 2).
- **Do not shrink text to fit.** Small text is often used to fit a fixed space: a table, a card, a badge, a chart label. The fix is a layout that grows (`design/reflow.md`, `design/text-spacing.md`), not smaller text.

## How to check

- List the computed font sizes in use (browser developer tools, or `getComputedStyle` over the text nodes) and note any below the house recommendation (body under `1rem`, any text under `0.875rem`, at the browser default), or below the spec's minimum if it sets one, with where they occur. Report them as manual review under this entry.
- Zoom to 200% and look for text that is clipped, overlapped, or does not grow (`wcag/sc-1.4.4-resize-text.md`, `testing/zoom.md`).
- Set the browser's default font size larger and check that text sized in relative units follows it; text in `px` will not.
- At a 320px-wide window, check that any breakpoint that reduces text still allows 200% enlargement against the default view.
