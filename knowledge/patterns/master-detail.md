# Pattern: Master-detail

- W3C pattern (tier 2): none. The ARIA Authoring Practices Guide has no master-detail pattern. The parts it does cover: "Listbox Pattern", https://www.w3.org/WAI/ARIA/apg/patterns/listbox/, and "Tabs Pattern", https://www.w3.org/WAI/ARIA/apg/patterns/tabs/, both accessed 2026-12-02 (the pages show no date). Patterns, not requirements.
- W3C specification (tier 1): WAI-ARIA 1.2, W3C Recommendation 6 June 2023, the definitions of `aria-current`, `aria-selected`, and `aria-pressed`. https://www.w3.org/TR/wai-aria-1.2/
- W3C tutorial: none.
- Practitioner sources (tier 3, on `knowledge/SOURCES.md`):
  - Adrian Roselli, "Feedback on a Pagination Pattern", 1 July 2024, updated 5 December 2025. https://adrianroselli.com/2024/07/feedback-on-a-pagination-pattern.html Records what NVDA with Firefox, JAWS with Chrome, and VoiceOver with Safari output for a link with `aria-current="page"`, with braille; desktop only, no versions given.
  - Léonie Watson, "Using the aria-current attribute", 14 January 2017. https://tink.uk/using-the-aria-current-attribute/ What each `aria-current` value is for; no test results.
  - Sarah Higley, "The web needs interactive lists", 8 October 2026. https://sarahmhigley.com/writing/interactive-lists/ Why a listbox is a poor fit for a list of things you act on; a proposal for a new role, no test results.
- Related entries: `patterns/tabs.md` (tabs are a master-detail with the detail in place), `patterns/accordion.md`, `html/links.md`, `html/buttons.md`, `aria/roles/listbox.md`, `aria/roles/option.md`, `aria/roles/button.md`, `wcag/sc-4.1.2-name-role-value.md`, `wcag/sc-1.4.11-non-text-contrast.md`
- Verified against the live sources: 2026-12-02 by Derek Jackson with Claude Code

## Status and reporting

The criteria listed below decide whether code fails WCAG; report a failure once, under its criterion. Everything else here is advice. Using this pattern, or not using the simpler alternative, is never a finding on its own. A departure from the Authoring Practices is likely or manual review at most, and only when a criterion entry or a practitioner test ties it to a real barrier.

**Testing gap.** No source on the list tests a master-detail layout. Roselli's results cover `aria-current="page"` on a link in a navigation, on desktop screen readers, without versions. Nothing on the list reports how `aria-current="true"` on a button is output, how any of the three states behaves on mobile screen readers, or where focus should go after an item is chosen. a11ysupport.io, also on the list, renders its results with script and was not read for this entry.

## The need

Working through a set of similar items, such as messages, applications, or course sections, reading one at a time while keeping the place in the list. The list shows enough to choose; the detail shows everything about the one chosen.

## The simpler alternative and its cost

- **A list of links to separate pages.** Each item gets its own URL and page. The browser handles history, the link can be shared and bookmarked, and the current page is marked with `aria-current="page"` where the list appears again. The cost: the list and the detail are not side by side, and moving to the next item means going back to the list (or adding next and previous links).
- **Every item's detail on one page, under headings.** For a few short items, a page with a heading per item and a table of contents at the top, as `patterns/tabs.md` describes for tabs. Nothing to select, nothing to expose. The cost: a long page.
- **A disclosure per item** (`patterns/accordion.md`). The detail opens under its item, so the place in the list is never lost and it works at any width. The cost: no side-by-side view, and several open items make a long page.

At narrow widths a master-detail usually collapses to one column anyway (SC 1.4.10), which is one of these three in different clothes. Build that version first and check whether the wide layout is still needed.

## What doing it right requires

- **Native elements for the items.** A link when choosing an item changes the URL; a `button` when it only changes the detail on the same page (`html/links.md`, `html/buttons.md`). Never a clickable `div` or card.
- **Expose which item is current.** Pick the one state that fits the build:
  - **Links to a URL per item:** `aria-current="page"` on the current one. WAI-ARIA 1.2 gives the page token for exactly this; Roselli records it output as "current page" by NVDA, JAWS, and VoiceOver.
  - **Buttons that change the detail in place:** `aria-current="true"`. WAI-ARIA 1.2 says `aria-current` "is used when an element within a set of related elements is visually styled to indicate it is the current item in the set", and that only one element in a set should carry it. Output from screen readers for a button with it is not tested by any source on the list; it is in the manual tests below.
  - **`aria-pressed` only when each item toggles on its own.** WAI-ARIA 1.2 defines a toggle button as one that a second activation sets back to false. A set where choosing one item unchooses another, and choosing the current one again does nothing, is not a set of toggles.
  - **A listbox with `aria-selected` only when the items hold nothing interactive.** The APG Listbox Pattern says a listbox "does not provide an accessible way to present a list of interactive elements, such as links, buttons, or checkboxes", and a listbox brings its own keyboard model (one tab stop, arrow keys) that has to be built. Higley's 2026 post argues the same limit. Roles and states: `aria/roles/listbox.md`, `aria/roles/option.md`.
  - **Tabs, when the items are few and the detail replaces itself in place.** That is the Tabs Pattern, with `aria-selected` on the tab; see `patterns/tabs.md`. WAI-ARIA 1.2 says not to use `aria-current` in place of `aria-selected` where `aria-selected` has the same meaning, as in a tab list.
- **A visible cue that reaches 3:1 and is not color alone.** Measure it as `wcag/sc-1.4.11-non-text-contrast.md` says ("Measuring a state"): a fill against the page around the item, a bar or mark against the item's own fill. A heavier border, a bar, or an icon also keeps the cue from resting on hue (SC 1.4.1).
- **A named detail area.** A heading at the top of the detail, so it can be found by heading navigation, and the item's name in it.
- **Where focus goes: no source on the list says.** Two defensible choices, each with a cost:
  - Leave focus on the chosen item. The person can keep moving through the list; a screen reader user has to go and find the detail, which the heading makes easier.
  - Move focus to the detail's heading. Reading starts at once; going back to the list means a link or a key to return, every time.
  When the layout is one column and the detail appears below or in place of the list, leaving focus on the item hides the result from anyone who cannot see the change, so moving focus, or putting the detail right after the item, carries more weight there. Record the choice in the project's `a11y-spec.md` and test it. If focus moves, it must not be lost (`wcag/sc-2.4.3-focus-order.md`).
- **Do not make the whole detail area a live region.** The SC 4.1.3 entry treats a whole panel made live as not a failure but manual review, for the noise it makes (`wcag/sc-4.1.3-status-messages.md`).

## Criteria it touches

| SC | Title | Level | Entry | Why it comes up |
|---|---|---|---|---|
| 4.1.2 | Name, Role, Value | A | `wcag/sc-4.1.2-name-role-value.md` | Items that are real links or buttons; the current item exposed in code |
| 1.4.11 | Non-text Contrast | AA | `wcag/sc-1.4.11-non-text-contrast.md` | The cue that shows which item is current, measured against what touches it |
| 1.4.1 | Use of Color | A | `wcag/sc-1.4.1-use-of-color.md` | A current item shown by a change of hue alone |
| 2.1.1 | Keyboard | A | `wcag/sc-2.1.1-keyboard.md` | Every item reachable and operable by keyboard |
| 2.4.3 | Focus Order | A | `wcag/sc-2.4.3-focus-order.md` | Focus moved to the detail and back, or lost when the detail re-renders |
| 2.4.7 | Focus Visible | AA | `wcag/sc-2.4.7-focus-visible.md` | Focus on an item that also carries a current cue; the two must look different |
| 1.3.1 | Info and Relationships | A | `wcag/sc-1.3.1-info-and-relationships.md` | The list as a list; the detail's heading |
| 1.4.10 | Reflow | AA | `wcag/sc-1.4.10-reflow.md` | Two columns at 320px |

## Manual tests

With the assistive technology named in the project's `a11y-spec.md`:
- Keyboard only: Tab reaches each item; Enter (and Space, for a button) chooses it; record where focus is afterwards and how many key presses it takes to reach the detail and to get back to the next item.
- Focus and current together: put focus on an item that is not current, then on the current one; record whether the focus indicator and the current cue can be told apart.
- Screen reader: move to each item and record what is output for its name, its role, and whether it is current; choose an item and record what is output, if anything, and where the reading position is. Do this for the state the build uses (`aria-current="page"`, `aria-current="true"`, `aria-selected`, or `aria-pressed`), on each screen reader and browser pair in the spec, including mobile.
- Zoom to 400% or a 320px-wide window: the layout becomes one column; record where the detail appears after choosing an item and whether focus or reading order reaches it.
- Forced colors or Windows High Contrast: record whether the current item can still be told apart from the others.
