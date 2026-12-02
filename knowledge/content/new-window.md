# Content: Links that open a new window

The why behind one line of house standard 5, "A link that opens a file or a new window says so", and whether any WCAG criterion at our target applies.

- House standard: `docs/content-standards.md`, section 5.
- Sources:
  - W3C, WCAG 2.2 SC 3.2.5 Change on Request, Level AAA, W3C Recommendation 12 December 2024. https://www.w3.org/TR/WCAG22/#change-on-request Tier 1, beyond our target. No `wcag/` entry, as it is AAA; the text and level here were read from the Recommendation on 2026-12-02.
  - W3C, "Understanding Success Criterion 3.2.5: Change on Request". https://www.w3.org/WAI/WCAG22/Understanding/change-on-request.html Tier 2, accessed 2026-12-02.
  - W3C Techniques, all tier 2, accessed 2026-12-02: G200 "Opening new windows and tabs from a link only when necessary" (advisory for 3.2.5), https://www.w3.org/WAI/WCAG22/Techniques/general/G200; G201 "Giving users advanced warning when opening a new window" (advisory for 2.4.4, 2.4.6, 2.4.9, 3.2.5; updated 18 May 2026), https://www.w3.org/WAI/WCAG22/Techniques/general/G201; H83 "Using the target attribute to open a new window on user request and indicating this in link text" (sufficient for 3.2.5; updated 12 January 2026), https://www.w3.org/WAI/WCAG22/Techniques/html/H83; F22 and F52, failures of 3.2.5 (updated 15 July 2025 and 12 January 2026), https://www.w3.org/WAI/WCAG22/Techniques/failures/F22, https://www.w3.org/WAI/WCAG22/Techniques/failures/F52.
  - Adrian Roselli, "Link Targets and 3.2.5", 7 February 2020, updated 9 September 2024. https://adrianroselli.com/2020/02/link-targets-and-3-2-5.html Tier 3.
  - WebAIM, "Links and Hypertext: Hypertext Links", last updated 1 October 2013. https://webaim.org/techniques/hypertext/hypertext_links Tier 3. Over ten years old.
  - Jakob Nielsen and Anna Kaley, Nielsen Norman Group, "Opening Links in New Browser Windows and Tabs", 27 September 2020. https://www.nngroup.com/articles/new-browser-windows-and-tabs/ Tier 3, for UX claims only.
- WCAG: `wcag/sc-3.2.1-on-focus.md`, `wcag/sc-3.2.2-on-input.md` (the two cases at Level A), `wcag/sc-2.4.4-link-purpose-in-context.md`.
- Verified against the live sources: 2026-12-02 by Derek Jackson with Claude Code

## Status and reporting

A text that fails a WCAG criterion is reported under that criterion, once, at the confidence its `wcag/` entry gives. A text that meets WCAG but misses the house standard or the sources' guidance is reported as likely or manual review, never definite, and never as a WCAG failure. A project's `a11y-spec.md` may change the standard; the spec wins.

**The answer at our target.** A link the person activates that opens a new window or tab, without saying so, fails no Level A or AA criterion. Report it as likely under house standard 5, citing this entry, and say "house standard, no A or AA criterion". The W3C says this itself: G200 notes that indicating a link "opens in a new window or tab" is good practice but "not necessary to meet the requirements of any particular success criterion". The criterion that does address it, SC 3.2.5 Change on Request, is Level AAA. Its failure F22 is a new window the person did not ask for, and its sufficient technique H83 is `target` with the new window named in the link text.

**When a new window is a failure at Level A.** It is the trigger, not the window, that decides:

| What opens the window | Criterion | Grade |
|---|---|---|
| The person activates a link or button | None at A or AA. SC 3.2.5, AAA. | House standard, likely |
| Focus landing on an element | SC 3.2.1 On Focus (Level A), `wcag/sc-3.2.1-on-focus.md` | As that entry grades it: definite |
| Changing a checkbox, radio button, or select, without warning | SC 3.2.2 On Input (Level A), `wcag/sc-3.2.2-on-input.md`, F37 | As that entry grades it: definite |
| Page load, such as an advertising pop-up | No criterion at A or AA. SC 3.2.5, AAA, F52 | Manual review; note it as AAA, beyond target |

## What it is

A link that opens its destination in a new window or tab instead of the current one, usually with `target="_blank"` or with script.

## Why it matters

Understanding 3.2.5 explains that people who are blind or have low vision may not notice that a new window has opened, and then find the back button no longer works as expected. Nielsen and Kaley report that people often do not realise a new tab has opened, and call new windows not inclusive for blind and low-vision users (NN/g, 2020). Roselli reports that browsers and screen readers do not reliably convey `target="_blank"` before the link is followed, citing a 2020 test by a third party not on our list; WebAIM's older page says the same in 2013. So the link text has to carry it.

## How to do it

- **Prefer the same window.** G200 advises opening new windows only when necessary, such as help opened from a half-completed form, where leaving the page would lose the person's work. Nielsen and Kaley give the same advice; Roselli says not to open new windows by default, at any conformance level.
- **When a link does open a new window, say so in the link text**, after the words that say where it goes: "Fee schedule (opens in a new window)". H83 shows this form. Put the distinguishing words first (WebAIM; `content/link-text.md`).
- **An icon counts only if it has a text alternative inside the link.** WebAIM says the icon must be within the link, and warns that a common icon is read as "external site" rather than "new window".
- **Visible text, not only an `aria-label`.** Roselli recommends visible text; sighted users are surprised by new windows too, and `aria-label` replaces the visible link text for screen readers (`aria/accessible-name.md`).
- **Name a file too.** The same line of house standard 5 asks a link to a file to say so, with its type: "Fee schedule (PDF)".

## How to check it

- Find every `target` attribute other than `_self`, and every `window.open` in script. For each, check whether the link's visible text or an icon's text alternative inside the link says a new window opens.
- For script, find what triggers it: a click, a focus or `focusin` handler, a `change` handler, or page load. Use the table above to decide whether a criterion applies.
- Link text that says where it goes but not that it opens a new window is a house-standard finding, likely. It is not a SC 2.4.4 failure: the link's purpose is its destination, which the text gives.
