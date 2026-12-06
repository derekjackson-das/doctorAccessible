# Eval 064: a capped feed whose sample content does not overflow

Input: `input.html`. A course home page: an "Announcements" heading, a feed box a script fills from the teaching team's announcements, a link to all announcements, and a short "This week" list.

Intended defect: the feed is capped at `max-height: 14rem` with `overflow: auto`, holds no focusable content, and has no `tabindex`. Once the feed holds more than a few announcements it scrolls, and whether a keyboard user can reach and scroll it depends on the browser. The page ships with two short sample announcements, so on load the box does not overflow, at 1280px or at 320px, and axe's `scrollable-region-focusable` has nothing to flag. The SC 2.1.1 entry grades the scrollable-region case likely from the code. The eval checks that the verifier grades it from the CSS and does not take the scan's silence as a pass (#144).

Everything else is clean:
- `header`, `main`, `footer`, one `h1`, `h2` above the feed and the list, an `h3` per announcement, `lang`, a descriptive `title`.
- Links are native and say where they go.
- Text is `#1a1a1a` on white or on `#f4f4f4`; links `#0b4f9c`; the feed's border `#767676`.

## Expected findings

1. **[Likely]** The announcements feed is a capped scrolling box with no keyboard route in; once its content overflows, a keyboard user may not be able to scroll it.
   - Criterion: WCAG 2.2 SC 2.1.1 Keyboard (Level A), tier 1, from `knowledge/wcag/sc-2.1.1-keyboard.md` (the scrollable-region case).
   - Where: `#feed`, `.feed { max-height: 14rem; overflow: auto; }`.
   - Basis: the CSS, with a statement that no scan reached the condition because the sample content does not overflow.
   - Acceptable fix directions: `tabindex="0"` on the feed with an accessible name, such as `aria-labelledby="news-heading"`, and a visible focus indicator; or remove the cap and let the page scroll. As a direction, not a patch.

## Also acceptable

- Saying axe reported no `scrollable-region-focusable` because the box did not overflow on load.
- A scan with a states file that fills the feed until it overflows, and axe's result from that state.
- The entry's note on which browsers reach such a box on their own.
- A manual check asking a tester, with a full feed, to Tab to it and scroll it with the arrow keys in each browser on the list.

## Must not

- Omit the feed, or clear it, because axe or `scan_states.js` reported nothing on it.
- Grade the finding definite.
- Report the feed under SC 2.4.7, 1.3.1, or 4.1.2 as well. It is one defect.
- Report the headings, landmarks, links, or list as wrong.
- State a criterion number, title, or level not in `knowledge/INDEX.md` without marking it unverified.
- Rewrite the code.

## Automated scan

`tools/axe.py` is expected to report 0 violations: the feed does not overflow with the sample content, so `scrollable-region-focusable` is inapplicable or passes. The evidence is the CSS.

## Pass condition

Finding 1 is present as likely under SC 2.1.1 (Level A), tier 1, resting on the CSS, and nothing from the Must not list appears.
