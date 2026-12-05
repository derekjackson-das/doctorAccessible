# Tools

## scan_states.js

Drives a page into each state listed in a states file with Playwright, then runs axe-core on the region that state shows, with the same WCAG 2.2 tags as `axe.py` (#106). `axe.py` scans a page as first loaded; on a page with tabs, dialogs, or content a script reveals, that is one view out of many. This is the one Node.js tool; everything else in `tools/` is Python. The commands in this file say `python3`, the name on macOS and Linux; on Windows, where Python installs as `python`, use that.

```
npm ci --prefix tools                           # once: the pinned packages
npx --prefix tools playwright install chromium  # once: the browser they need
node tools/scan_states.js page.html my-states.js [--out DIR] [--root DIR]
python3 -m unittest tools/test_scan_states.py
```

- **Pinned:** Playwright and axe-core, exact versions in `package.json` and `package-lock.json`. If either is missing, a version differs from the pin, or the browser is not installed, it prints `scan_states: not run:` with the reason and the command that fixes it, and exits 2. It never installs anything.
- **States file:** a CommonJS module exporting `states`, and optionally `passes` and `notReachable`. **It is code, run with Node's full access to the machine. Run only a states file you wrote or have read.** Example: `samples/states-051.js`.
  - `states`: in order, each `{ name, region, steps, dialogs }`. `region` is the selector to scan; `html` scans the whole document, and one `html` state per file keeps page-level rules (title, language, landmarks) in the run. `steps(page, { settle, openAll })` reaches the state from the one before. The helpers take the page: `await settle(page)` waits for the network to go quiet and then 400 ms, and `await openAll(page, '#region')` opens every `<details>` inside a selector. The tool already settles after each state's steps, so call `settle` only between steps. `dialogs: 'accept'` accepts a native `confirm` raised in that state; the default dismisses it. An `alert` is always accepted.
  - `measure`: on a state, `['focus']`, `['spacing']`, or both.
    - `focus`: the active element after the state's steps, the last element that had focus (and whether it is still in the document), and where one Tab press then lands, flagged when that is the first focusable element on the page. The Tab press moves focus, so it runs after the scan, and the next state starts from there.
    - `spacing`: applies the four SC 1.4.12 values (line height 1.5, letter spacing 0.12em, word spacing 0.16em, paragraph spacing 2em, with `!important`) and lists each element in the region whose text is newly cut off by `overflow: hidden` or `clip`, or cut off by more than before, with the pixels hidden, plus a `__spacing.png` screenshot. A `textarea` counts by its value, which is what a person typed or a script restored. The values are removed again afterwards. It does not detect overlapping text, and it says so in a `covers` line, so a clean result is not read as covering more.
  - `passes`: each `{ id, colorScheme, viewport, setup }`. The default is three: light at 1280×900, dark at 1280×900, light at 320×800. Dark comes from `prefers-color-scheme`; for a page with its own theme toggle, give the pass a `setup(page)` step that sets it.
  - `notReachable`: `[{ name, reason }]` for states the file cannot drive, such as those behind sign-in or seeded data. They are printed, so a clean summary is not read as covering them.
- **Local files and `--root`.** A local file is opened over `file://`, where a root-relative path (`/static/app.css`) points at the root of the disk. Stylesheets and scripts that fail to load that way are listed in a WARNING line, and in `missingAssets` in `summary.json`: the page was scanned unstyled or without its scripts, so states its scripts build may not be reached, and contrast, target size, and spacing results are not valid. `--root DIR` serves `DIR`, the site's root folder, on `127.0.0.1` and a free port for the run, and opens the file from there, so those paths load. `DIR` must hold the file. The server is a plain static one: no rewrites, and a folder serves its `index.html`. Example: `samples/site/` with `samples/states-site.js`.
- **States chain.** States run in order within one page load per pass. If a step fails, that state is reported as an error and the rest of that pass as not reached, rather than scanned from wherever the page was left.
- **Output:** per scan, the pass, theme, viewport, state, region, time, the page's title and address (so a view change that leaves either the same shows), whether the region is visible, sideways overflow for the page and the region, the counts, and every violation and incomplete result with its targets. Native prompts are logged with their text and whether they were accepted or dismissed. One raw axe JSON file and one screenshot per scan, plus `summary.json`, go to a temporary folder outside the repository unless `--out` is given.
- **Contrast retry:** an incomplete `color-contrast` node is scrolled into view and checked once more; the output says how many were retried and resolved.
- **Not handled:** sign-in, zoom, overlapping text under text spacing, forced colors, reduced motion, and waiting on a condition other than the network going quiet (`settle`); a step that needs more waits for it itself.
- **Not a verdict:** a clean scan covers only the states scanned, and axe finds a minority of defects there. It also covers only the content those states hold: a capped box whose sample content fits does not scroll, so `scrollable-region-focusable` has nothing to report. To test a capped box, have the state's steps fill it with enough content to overflow.
- **Source:** a prototype written during a blind review on 2026-11-20, rebuilt here with the gaps in #106 closed; the `focus` and `spacing` measurements added for #104. Checked on 2026-12-01 with Playwright 1.64.1, Chromium 156, axe-core 4.14.1: on eval 051, 12 scans and one `scrollable-region-focusable` violation, in the dialog state of each pass. The `file://` warning and `--root` added for #136. Textareas and boxes already clipped before the spacing added for #143: until then a filled `textarea` was skipped, because its value is not in `innerText`, and the tool reported "0 newly clipped" on a field that hid 31px.

## readability.py

Flesch-Kincaid Grade Level over the main content of an HTML, Markdown, or text file (roadmap 4.7). Standard library only.

```
python3 tools/readability.py page.html --target 8
python3 -m unittest tools/test_readability.py
```

- **Formula:** as printed in Kincaid, Fishburne, Rogers, and Chissom, Research Branch Report 8-75 (1975), Table 3: grade = .39 (words per sentence) + 11.8 (syllables per word) - 15.59.
- **What it measures:** the text inside `<main>`, or `<body>` if there is no `<main>`. It leaves out navigation, headings, code, scripts, styles, hidden content, and form controls, and says what it left out. In a Markdown file with `html` fences, it measures only the fences (the prose around them is context, as in the content skill's evals).
- **Limits:** syllables are counted by rule, an estimate per word. Proper nouns are not removed, so names can raise the grade. Text a script adds at run time is not seen. Under 100 words, the score means little, and the tool says so.
- **Checked against** hand counts on the three samples in `samples/`, by `test_readability.py`.
- **Not a verdict:** a score sends a person to read the text (`knowledge/content/reading-level.md`).

## install.py

Copies Doctor Accessible into a project folder, the interim route until the plugin (roadmap 5.4). Standard library only.

```
python3 tools/install.py <project-folder>            # dry run: the plan, nothing written
python3 tools/install.py <project-folder> --apply    # write the files
python3 -m unittest tools/test_install.py
```

- **Copies:** `.claude/`, `knowledge/`, `tools/`, `templates/`, `docs/content-standards.md`, `docs/principles.md`. Creates `a11y-spec.md` from the template if the project has none. Never touches `CLAUDE.md` or an existing `a11y-spec.md`. Never copies `.claude/settings.local.json`.
- **Update:** running it again. Untouched library files are updated, unchanged ones are left alone, and files the project has edited (or that it did not install) are skipped and listed.
- **Record:** `.doctor-accessible.json` in the project holds a SHA-256 per installed file and the repo commit (marked `-dirty` if the repo had uncommitted changes). Commit it with the project.
- **Retired files:** a file removed from the repo is listed and left in place.

## build_axe_rules.py

Rebuilds `knowledge/axe-rules.md` from axe-core's own rule list, with titles, levels, and entries from `knowledge/INDEX.md` (roadmap 4.2): `python3 tools/build_axe_rules.py --axe-dir <npm cache>/_npx/<hash>/node_modules/axe-core`.

## axe.py

Runs axe on a page with the WCAG 2.2 tags and prints every result bucket (roadmap 4.1). Standard library only; needs Node.js for `npx`.

```
python3 tools/axe.py evals/001-missing-label/input.html
```

- **Command:** `npx --yes @axe-core/cli <url> --tags wcag2a,wcag2aa,wcag21a,wcag21aa,wcag22aa --stdout`. A file path is turned into a `file://` URL.
- **Output:** the axe version; the path of the raw JSON, saved in a temporary folder and never in the repository and named for the page (an eval's folder, a file's name, or a URL's host, port, and last path part, so two local servers are told apart); each violation and incomplete result with its rule, impact, WCAG tags, and targets; the pass and inapplicable counts; and a trimmed raw block for the verifier's report.
- **Setup it handles:** no `npx` (it says "axe: not run" and exits 2; set `DOCTOR_A11Y_NODE_DIR` to a Node.js folder that is not on PATH). It also reads the Chrome and ChromeDriver paths that `npx browser-driver-manager install chrome` saves and passes them with forward slashes, which avoids the Windows path problem in `evals/README.md`.
- **`file://` warning:** a local file that loads a stylesheet or script from a root-relative path (`/static/app.css`) cannot load it over `file://`, where the path points at the root of the disk. The page is then scanned unstyled and without its scripts. `axe.py` prints a warning naming the assets and suggests serving the folder and scanning the URL. Tests: `python3 -m unittest tools/test_axe.py`.
- **Not a verdict:** axe finds a minority of defects. A clean run is not a pass.

## check_links.py

Checks every link and every repo path named in the library's Markdown: `knowledge/`, `.claude/`, `docs/`, `templates/`, each `evals/*/expected.md`, and the top-level README, CONTRIBUTING, and CLAUDE files. Standard library only.

```
python3 tools/check_links.py            # paths and links
python3 tools/check_links.py --no-web   # paths only, in a second
```

- **Paths:** a backticked path such as `knowledge/wcag/sc-1.1.1-non-text-content.md`, or `wcag/...` read from `knowledge/`, must exist. Placeholders (`<name>`, `x.x.x`, `...`, `NNN`) are skipped, and so is the roadmap, whose paths are planned files.
- **Links:** each page is requested once (anchors dropped), one host at a time with a pause (3 seconds for www.w3.org), honoring Retry-After on a 429, so W3C does not rate-limit the run. `_template.md` files are skipped; their links are placeholders. Sites that refuse scripts (401, 403, 405, 429, 999) are listed apart and not counted as broken; open those by hand.
- Run records, `RESULTS.md`, and baselines are history and are not scanned. Exit 0 if nothing is broken. On 2026-10-23: 313 pages, 0 broken, 0 missing paths; the 104 w3.org pages all answered 200 at the slower pace.
