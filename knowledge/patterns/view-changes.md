# Pattern: View changes without a page load

- W3C pattern (tier 2): none. The ARIA Authoring Practices Guide has no pattern for a single-page application's view changes.
- W3C guidance (tier 2): "Understanding Success Criterion 2.4.2: Page Titled", updated 9 March 2026, says that where a single-page application changes its content without loading a new page, the title "should also be changed dynamically" to match the current view. https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html "Understanding Success Criterion 4.1.3: Status Messages", updated 4 October 2026, lists content shown by a tab, menu, or accordion, and changes that move focus, as outside that criterion. https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html
- Practitioner sources (tier 3, on `knowledge/SOURCES.md`):
  - Hidde de Vries, "Accessible page titles in a Single Page App", 19 July 2018, with a note added 2 June 2020. https://hidde.blog/accessible-page-titles-in-a-single-page-app/ Routers of the time changed the URL but not the title; setting the title is not announced; two ways to place focus. Names NVDA without a version.
  - Sara Soueidan, "Accessible notifications with ARIA Live Regions (Part 2)", 15 January 2024. https://www.sarasoueidan.com/blog/accessible-notifications-with-aria-live-regions-part-2/ Move focus to the new view's main heading rather than announce the change in a live region, and change the title too. Demonstrated with VoiceOver and Safari and NVDA and Firefox, without versions.
  - GOV.UK Service Manual, "Using progressive enhancement", 23 May 2016, updated 27 September 2024. https://www.gov.uk/service-manual/technology/using-progressive-enhancement Advises services not to be built as single-page applications, naming unannounced context changes, focus not handled between views, and broken back and forward buttons.
  - WebAIM, "Accessible JavaScript: Other Issues", updated 27 June 2020. https://webaim.org/techniques/javascript/other When a script removes the focused element, focus can fall back to the top of the page.
- Related entries: `wcag/sc-2.4.2-page-titled.md`, `wcag/sc-2.4.3-focus-order.md`, `wcag/sc-4.1.3-status-messages.md`, `aria/live-regions.md`, `patterns/tabs.md` (tabs are for sections of one view, not for navigation between views), `patterns/master-detail.md`, `html/links.md`
- Verified against the live sources: 2026-12-02 by Derek Jackson with Claude Code

## Status and reporting

The criteria listed below decide whether code fails WCAG; report a failure once, under its criterion. Everything else here is advice. Building a single-page application is never a finding on its own.

On each view change, three things are checked. Only the first two can fail a criterion:

| What | When it fails | Criterion and grade |
|---|---|---|
| The title | It stays the same while the view changes. | SC 2.4.2, as its entry grades it: likely from the code, definite once observed (for example, `tools/scan_states.js` printing the same title in two states). |
| Focus | The control that was activated is removed or replaced by the new view, and the script moves focus nowhere. | SC 2.4.3, the "Focus lost" case in its entry: likely, definite only when measured and a Tab then breaks the order. |
| Focus | The control that was activated stays (a navigation link or button), focus stays on it, and the new view follows it in the Tab order. | No criterion. Manual review under this entry: the change is not announced and the new view must be found by hand. |
| History | The view has no address of its own, or Back does not return to the previous view. | No criterion. Manual review under this entry (GOV.UK, above). |

A view change that moves focus is not a status message (Understanding 4.1.3, above), so a missing announcement is not reported under SC 4.1.3.

**Testing gap.** No source on the list gives screen reader and browser versions for a view change. De Vries names NVDA without a version, in 2018, against routers that have changed since. Soueidan demonstrates with VoiceOver and NVDA without versions. Nothing on the list tests where focus should go with voice control, magnification, or mobile screen readers. Sarah Higley's site could not be reached for this entry. Treat the advice on focus below as practice, to confirm with the project's own assistive technology.

## The need

Moving between distinct screens of one application (an overview, a list of grades, settings) without waiting for a full page load.

## The simpler alternative and its cost

- **Separate pages.** Each view is its own page with its own address. The browser then sets the title, starts focus at the top, announces the new page, and keeps history, with no script. GOV.UK advises this for its services. The cost: a page load between views, and state kept on the server or in the address.
- **One page with sections and a table of contents.** When the "views" are short and related, put them on one page with headings and same-page links (`patterns/tabs.md` makes the same point). The cost: a longer page.

## What doing it right requires

- **Change the title on every view change**, to name the view first and the application second, as for any page (`wcag/sc-2.4.2-page-titled.md`). A router does not always do this by default (de Vries). Setting the title is not announced by itself (de Vries).
- **Move focus to the new view.** The usual choice is the view's main heading, given `tabindex="-1"` so a script can focus it, with the heading's text matching the title (Soueidan). De Vries describes the alternative of moving focus to the top of the document, as a page load does, which then needs a skip link (`wcag/sc-2.4.1-bypass-blocks.md`). Either way, never leave focus on an element the view change removed (`wcag/sc-2.4.3-focus-order.md`).
- **Do not rely on a live region for the change.** When focus moves to the heading, the heading is announced; a live region on top of it repeats the news or competes with it (Soueidan; `aria/live-regions.md`).
- **Give each view an address, and make Back work.** Use links (`<a href>`) for navigation between views, update the address with the History API or the fragment, and render the matching view when the address changes (`popstate` or `hashchange`), including on Back and Forward and on a reload. Mark the current view's link with `aria-current="page"` (`patterns/master-detail.md`).
- **Tabs are not navigation.** A tab list switches sections within one view. Using `role="tab"` for the views of an application promises arrow-key behaviour and hides that each view is a destination (`patterns/tabs.md`).

## Criteria it touches

| SC | Title | Level | Entry | Why it comes up |
|---|---|---|---|---|
| 2.4.2 | Page Titled | A | `wcag/sc-2.4.2-page-titled.md` | The title must change with the view. |
| 2.4.3 | Focus Order | A | `wcag/sc-2.4.3-focus-order.md` | Focus lost when the view replaces the control that was used. |
| 2.4.1 | Bypass Blocks | A | `wcag/sc-2.4.1-bypass-blocks.md` | If focus goes to the top, repeated navigation must be skippable. |
| 4.1.2 | Name, Role, Value | A | `wcag/sc-4.1.2-name-role-value.md` | The current view's link exposes its state. |
| 4.1.3 | Status Messages | AA | `wcag/sc-4.1.3-status-messages.md` | Usually not: a change that moves focus is outside it. |

## Manual tests

For each way of changing view (navigation links, links inside a view, Back and Forward, a reload on a view's address):

1. Change the view with the keyboard. Check that the browser tab's title names the new view.
2. Check where focus is after the change: on the new view's heading, or at the top with a skip link working. Press Tab once and check that it goes to the next thing in the new view, not to the top of the page.
3. With the project's screen reader, change the view and record what is announced, and whether anything is announced twice.
4. Press Back. Check that the previous view returns, with its title, and record where focus is. Press Forward and check the same.
5. Reload on a view's address. Check that the same view, with its title, loads.
