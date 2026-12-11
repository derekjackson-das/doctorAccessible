# Changelog

Notable changes to Doctor Accessible, one section per release, newest first. Versions stay below 1.0 while the repo is a prototype (`docs/decisions.md`, 2026-11-18). Every release is a GitHub pre-release.

> **Doctor Accessible is a demo and prototype.** It is shared so others can see how it was built and learn from it. Do not use it on live code or in real development work.

## Unreleased

- Eval scope: a pull request runs the evals it touches, and the full page and skill suites run when asked or as the pre-release check before a release is tagged (`docs/decisions.md`, 2026-12-10).

## 0.3.0 (2026-12-09)

- Coverage checklist: every verifier report ends with "Areas checked", twelve fixed areas each answered with a finding, "checked, nothing found", "not present", or "not checked" and why. The list records what was checked and is not a prompt to find more. Baselines and blind comparisons run the verifier twice and merge the findings. On the page evals run twice, evals that differed between runs fell from 8 to 2 (`evals/variance-2026-12-07.md`). Eval pages 001 and 061 fixed for a reflow overflow and a hint after its field (#146).
- `evals/run.sh`: the page-eval prompt lets the verifier write a states file and other scratch files in a temporary directory outside the repository, which some runs had read as forbidden, leaving a finding at likely that a measurement would make definite (#153).
- Sources: the STM Alt Text Writing Guide for Scientific and Scholarly Images (version 1.0, 4 November 2026) added to tier 3, for alt text on charts, equations, microscopy, and other scholarly images. It cites no WCAG material, so it never settles what SC 1.1.1 requires.
- Grade from the code when no scan reaches the condition: a case the code shows, such as a capped scrolling box, is graded at the entry's code-only grade, and a scan where the condition did not occur cannot lower it (#144). For any selected, current, or pressed item the verifier computes both pairs in the 1.4.11 entry, the cue against what touches it and the selected item against an unselected neighbour, per theme (#145). `tools/README.md` says to fill a capped box until it overflows. Evals 064 and 065.
- No pass beyond what was checked: the verifier adds a Coverage section listing states it did not reach and why, does not sign in, judges script-built markup where it renders, treats a measurement that finds nothing as a pass only within its `covers` line, and reads an unfilled template spec as no spec. `scan_states.js` measures textareas under text spacing, reports boxes clipped more than before, and prints what each measurement covers. A skipped heading level is a house-standard finding, likely or manual review. Evals 061, 062 and 063 (#143, #101).
- Heading wording: a heading that may not describe its section is flagged for manual review under SC 2.4.6, never likely or definite from code, and no word such as "Overview" is a failure or a house-standard miss on its own. `docs/content-standards.md` section 4, the 2.4.6 entry and `content/headings.md` change to match; eval 024 now expects manual review (#147).
- View changes without a page load: new `patterns/view-changes.md` grades an unchanged title under 2.4.2 (likely from code, definite once observed) and focus lost when the control used is replaced under 2.4.3; focus left on a navigation link and broken history are manual review, as no criterion covers them. The verifier checks title, focus and history on every view change, `scan_states.js` prints each state's title and address, and `check.py` grades a clean eval. Evals 059 and 060 (#96).

## 0.2.0 (2026-12-02)

- `scan_states.js`: warns when a local file's stylesheets or scripts fail to load over `file://` (root-relative paths), and `--root DIR` serves the site's folder on a local port for the run so they load. The verifier reruns with `--root`, and uses it for a served scan after an `axe.py` warning. Sample in `tools/samples/site/` (#136).
- Tools: commands say `python3`, with a Windows note (the verifier said `python`, which macOS lacks). `axe.py` names its raw JSON from a URL's host and port, so two local servers no longer collide, and warns when a local file loads CSS or JavaScript from a root-relative path that `file://` cannot reach; the verifier then holds back results that depend on them. New `tools/test_axe.py` (#111).
- Eval 025: the text is cut to the one sentence under test, and the key accepts an optional wording note labelled as not a finding. Its other sentences had drawn extra points in most runs, on main as well (1 of 3), so it now passes 3 of 3.
- Text size and new windows: new `design/text-size.md` says no Level A or AA criterion sets a minimum text size, keeps 1.4.4 for enlarging, and gives a house recommendation, body text at least `1rem` and nothing below `0.875rem`, in relative units and labelled as ours (`docs/decisions.md`, 2026-12-02); small text is manual review. New `content/new-window.md`: a link the person activates that opens a new window fails no A or AA criterion (G200's note), so it is a likely house-standard finding, with a table of the triggers that do fail (3.2.1, 3.2.2). The 1.4.4 and link-text entries point to them. Evals 057 and 058 (#110).
- Selected and pressed states: the SC 1.4.11 entry says which colors to measure (the state's cue against what touches it, never one state against the other), grades a faint fill as the only cue definite when computed, and a selected item that differs from its neighbours by under 3:1 likely. The 1.4.1 and 4.1.2 entries gain one line each. New `patterns/master-detail.md`: simpler builds, which of `aria-current`, `aria-selected`, or `aria-pressed` fits, and focus after choosing, which no listed source settles. Eval 056 (#109).
- html-patterns skill: two rules the verifier and react-jsx already had, never saying what a screen reader user hears (principle 7), and opening or marking unverified a criterion named only in passing. Eval 045 went from about one failure in four to 9 of 9.
- Status messages: the SC 4.1.3 entry is re-verified. `role="alert"` or assertive on routine news is now likely, per the failure Understanding lists without an ID (it said "not a failure"); a whole results panel made live stays outside the criterion, as Understanding says results are not a status message. Adds a region shown and filled in one step (likely), the same text rewritten on each keystroke, and nested regions (manual review, no source). Eval 055 (#107).
- Scrollable regions: the SC 2.1.1 entry adds a container that scrolls with nothing focusable in it (likely; definite once a tester confirms it in a listed browser), which browsers reach such a box on their own, and the fix. Eval 054; eval 051 now graded from the entry (#108).
- Measured checks: `tools/scan_states.js` can measure where focus goes after an action and apply the SC 1.4.12 text spacing to find clipped text; the verifier measures before it sends either case to manual review. The SC 2.4.3 entry gains the lost-focus case (likely; definite only when a Tab then breaks the order). Evals 052 and 053 (#104, #105).
- Eval 050: the "Show spaces in:" prompt is now tied to the filter buttons with `role="group"` and `aria-labelledby`, and the key says so. Removes a second, unintended SC 1.3.1 defect that appeared in three of four regression runs.
- New `tools/scan_states.js`: drives a page into each state (a tab, an open dialog, a theme, a width) with Playwright and runs axe there, for what `tools/axe.py` cannot reach on first load. Optional, with pinned versions; the verifier uses it when a page has such states. Eval 051 (#106).
- Focus-ring grading: the SC 1.4.11 entry now grades a ring by the background its component sits on (definite), a ring that only crosses a neighbouring control (likely), and colors the code cannot resolve (manual review); the verifier uses and quotes the entry's grade instead of its own. Eval 050 (#126).
- Eval 029: the page's focus ring now has a white band behind it, so it meets 3:1 where it crosses the blue tab borders; the key says so. Removes a second, unintended defect that failed about half of all runs (#123).
- ARIA roles, batch 5: one shared entry for the 14 roles that mirror an HTML element (`aria/roles/structural.md`), the abstract roles named in the index, and the landmark and `presentation-role-conflict` axe rules pointed at their role entries; eval 049 (#118).
- ARIA roles, batch 4: 13 short role entries that point to the pattern and live-region entries (tab, tablist, tabpanel, dialog, alertdialog, combobox, tooltip, feed, alert, log, marquee, status, timer) (#117).
- ARIA roles, batch 3: 17 document structure role entries (heading, img, list, the six table roles, group, article, figure, application, document, math, note); eval 048 (#116).
- ARIA roles, batch 2: 27 widget role entries with the keyboard each promises, and a "Keyboard it promises" section in the role template; eval 047 (#115).
- New `knowledge/aria/roles/`: a template and the first 11 role entries (the eight landmarks, presentation, none, generic); eval 046 (#114).
- New knowledge entry `aria/live-regions.md`: when a live region is the right tool, the alternatives, roles and attributes, and what testing found; eval 045 (#112).

## 0.1.1 (2026-11-18)

A fix release.

### Fixed

- The installer records the release number when it runs from a downloaded zip, which has no git history. Before, it recorded "unknown", so a project could not tell which release it had. It now also prints the source it records.

### Docs

- README: how to install from a release download, without git.

## 0.1.0 (2026-11-18)

The first numbered release: the repo as it stands on this date.

### The tool

- **Three modes in one session:** consult, build, and verify, with the project's `a11y-spec.md` read before any mode acts (`CLAUDE.md`, `templates/a11y-spec.md`).
- **One agent:** the verifier, which checks code against WCAG 2.2 AA without seeing the builder's reasoning, runs axe when a page is available, and reports in three confidence tiers (`.claude/agents/verifier.md`).
- **Eight skills:** `planning`, `consult`, `wcag`, `content`, `design`, `html-patterns`, `react-jsx`, and `at-test-protocol`. The last writes a test script, or a checklist with expected outcomes for one component or a whole page (`templates/at-test-checklist.md`).

### The knowledge library

- **WCAG:** an entry for each of the 55 Level A and AA success criteria in WCAG 2.2.
- **Nine more domains:** HTML, ARIA, interface patterns, UX, cognitive accessibility, design, content, testing, and a React layer over HTML.
- **Sources:** every entry cites its source, tier, version, and the date it was checked. Only sources on `knowledge/SOURCES.md` count.
- **axe rules:** each axe rule mapped to its criterion and entry (`knowledge/axe-rules.md`).

### Evals and tools

- **44 evals:** page evals for the verifier, transcript evals for the skills, and spec-deviation evals, each with the answer a correct run must give.
- **Headless runner and grader:** `evals/run.sh` runs each eval in a fresh session, and `evals/check.py` grades the reports. Results are kept in `evals/RESULTS.md`.
- **Tools:** axe with the WCAG 2.2 tags (`tools/axe.py`), reading level (`tools/readability.py`), a link and path checker, and an interim installer that copies the library into a project (`tools/install.py`).

### Not in this release

- The Claude Code plugin (roadmap 5.4).
- The beyond-WCAG packages: mobile, localization, documents, and CMS (roadmap 5.6 to 5.9).
- Manual tests with assistive technology users. The tool writes test protocols; it does not stand in for testers.
