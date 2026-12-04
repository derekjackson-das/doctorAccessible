'use strict';
// Drive a page into each state in a states file with Playwright, then run axe-core
// with the WCAG 2.2 tags (the same tags as tools/axe.py) on the region that state shows.
//
//   node tools/scan_states.js <file-or-url> <states-file.js> [--out DIR] [--root DIR]
//
// tools/axe.py scans a page as first loaded. This tool clicks, opens dialogs, sets a
// theme and a viewport, and scans each state it reaches. Use it when the page has
// views, dialogs, or content that a script reveals.
//
// Setup, once: npm ci --prefix tools, then npx --prefix tools playwright install chromium.
// Versions are pinned in tools/package.json. If either package or the browser is
// missing, or a version differs from the pin, this prints "scan_states: not run" with
// the reason and exits 2. It never installs anything.
//
// A states file is JavaScript run with Node's full access to this machine. Run only a
// states file you wrote or have read. See tools/README.md for its format.
//
// A state can also ask for measurements (measure: ['focus', 'spacing']):
//   focus    where focus is after the state's steps, the last element that had it, and
//            where one Tab press then lands (the press moves focus, so it runs last);
//   spacing  applies the four SC 1.4.12 text-spacing values and lists elements in the
//            region whose text is clipped by overflow hidden or clip that was not before,
//            textareas included (their text is their value, which innerText does not hold).
//
// A local file is opened over file://, where a root-relative path (/static/app.css) points
// at the root of the disk. Stylesheets and scripts that fail to load that way are listed
// with a warning. --root DIR serves DIR on a local port for the run and opens the file
// from there, so those paths load; DIR is the site's root, which must hold the file.
//
// Raw output (one axe JSON file and one screenshot per scan, plus summary.json) goes to
// a temporary folder outside the repository unless --out is given.
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { pathToFileURL } = require('url');

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const DEFAULT_PASSES = [
  { id: 'light-1280', colorScheme: 'light', viewport: { width: 1280, height: 900 } },
  { id: 'dark-1280', colorScheme: 'dark', viewport: { width: 1280, height: 900 } },
  { id: 'light-320', colorScheme: 'light', viewport: { width: 320, height: 800 } },
];

function notRun(reason) {
  console.log(`scan_states: not run: ${reason}`);
  process.exit(2);
}

// --- arguments -------------------------------------------------------------------
const args = process.argv.slice(2);
let outDir = null;
let rootDir = null;
const positional = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') outDir = args[++i];
  else if (args[i] === '--root') rootDir = args[++i];
  else positional.push(args[i]);
}
if (positional.length !== 2) {
  console.error('usage: node tools/scan_states.js <file-or-url> <states-file.js> [--out DIR] [--root DIR]');
  process.exit(2);
}
const [target, statesFile] = positional;
const isUrl = /^[a-z]+:\/\//i.test(target);
let url = isUrl ? target : pathToFileURL(path.resolve(target)).href;
let pagePath = null;
if (rootDir) {
  if (isUrl) notRun('--root is for a local file; a URL is already served');
  rootDir = path.resolve(rootDir);
  const rel = path.relative(rootDir, path.resolve(target));
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) notRun(`--root ${rootDir} does not hold ${target}`);
  pagePath = '/' + rel.split(path.sep).map(encodeURIComponent).join('/');
}

// --- pinned packages and the browser -----------------------------------------------
const pins = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8')).dependencies;
function load(name) {
  let pkg;
  try { pkg = require(`${name}/package.json`); } catch (e) {
    notRun(`${name} is not installed. Run: npm ci --prefix tools`);
  }
  if (pkg.version !== pins[name]) {
    notRun(`${name} ${pkg.version} is installed; tools/package.json pins ${pins[name]}. Run: npm ci --prefix tools`);
  }
  return pkg.version;
}
const versions = { playwright: load('playwright'), 'axe-core': load('axe-core') };
const { chromium } = require('playwright');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
if (!fs.existsSync(chromium.executablePath())) {
  notRun(`the Chromium build for Playwright ${versions.playwright} is not installed. Run: npx --prefix tools playwright install chromium`);
}

// --- the states file ---------------------------------------------------------------
let config;
try { config = require(path.resolve(statesFile)); } catch (e) {
  notRun(`could not load the states file ${statesFile}: ${String(e.message).split('\n')[0]}`);
}
const STATES = config.states || [];
const PASSES = config.passes || DEFAULT_PASSES;
const NOT_REACHABLE = config.notReachable || [];
for (const s of STATES) {
  if (!s.name || !s.region || typeof s.steps !== 'function') {
    notRun(`each state needs a name, a region selector, and a steps function; got ${JSON.stringify(s)}`);
  }
  for (const m of s.measure || []) {
    if (!['focus', 'spacing'].includes(m)) notRun(`state ${s.name}: unknown measurement ${m}; use focus or spacing`);
  }
}

const OUT = path.resolve(outDir || fs.mkdtempSync(path.join(os.tmpdir(), 'scan-states-')));
fs.mkdirSync(OUT, { recursive: true });

// --- helpers handed to steps -------------------------------------------------------
// settle: wait for the network to go quiet, then 400 ms for scripts to finish.
const settle = async page => { await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(400); };
// openAll: open every <details> inside a selector.
const openAll = (page, sel) => page.evaluate(s => document.querySelectorAll(`${s} details`).forEach(d => { d.open = true; }), sel);

// Runs in the page before its own scripts: remember the last element that took focus,
// so a focus measurement can say what was lost.
const FOCUS_TRACKER = () => {
  const describe = e => {
    if (!e || e === document.body || e === document.documentElement) return null;
    const path = [];
    for (let n = e; n && n.nodeType === 1 && n !== document.body; n = n.parentElement) {
      if (n.id) { path.unshift(`#${n.id}`); break; }
      const same = n.parentElement ? [...n.parentElement.children].filter(c => c.tagName === n.tagName) : [];
      path.unshift(same.length > 1 ? `${n.tagName.toLowerCase()}:nth-of-type(${same.indexOf(n) + 1})` : n.tagName.toLowerCase());
    }
    return { selector: path.join(' > '), tag: e.tagName.toLowerCase(), text: (e.innerText || e.value || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 60) };
  };
  window.__daDescribe = describe;
  document.addEventListener('focusin', ev => { window.__daLastFocus = describe(ev.target); }, true);
};

async function measureFocus(page) {
  const read = () => page.evaluate(() => {
    const a = document.activeElement;
    const onBody = !a || a === document.body || a === document.documentElement;
    return { onBody, element: onBody ? 'body' : window.__daDescribe(a), stillInDocument: window.__daLastFocus ? !!document.querySelector(window.__daLastFocus.selector) : null };
  });
  const before = await read();
  const lastFocused = await page.evaluate(() => window.__daLastFocus || null);
  const firstTabbable = await page.evaluate(() => {
    const t = [...document.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]')]
      .find(e => e.tabIndex >= 0 && !e.disabled && e.getClientRects().length);
    return t ? window.__daDescribe(t) : null;
  });
  await page.keyboard.press('Tab');
  const afterTab = await read();
  return {
    activeElement: before.element,
    onBody: before.onBody,
    lastFocused,
    lastFocusedStillInDocument: before.stillInDocument,
    afterOneTab: afterTab.element,
    tabWentToFirstTabbable: !!(firstTabbable && afterTab.element && afterTab.element.selector === firstTabbable.selector),
  };
}

// The four values from SC 1.4.12 (knowledge/wcag/sc-1.4.12-text-spacing.md), set in em so
// they scale with each element's font size, with !important as a user stylesheet would.
const SPACING_CSS = `* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
p { margin-bottom: 2em !important; }`;

async function measureSpacing(page, region, outBase) {
  const clipped = () => page.evaluate(sel => {
    const root = sel === 'html' ? document.body : document.querySelector(sel);
    if (!root) return [];
    const found = [];
    for (const e of [root, ...root.querySelectorAll('*')]) {
      // A textarea's text is its value; innerText holds only the markup's default text.
      const textOf = e.tagName === 'TEXTAREA' ? e.value : e.innerText;
      if (!e.getClientRects().length || !(textOf || '').trim()) continue;
      const cs = getComputedStyle(e);
      const hides = v => v === 'hidden' || v === 'clip';
      const y = hides(cs.overflowY) ? e.scrollHeight - e.clientHeight : 0;
      const x = hides(cs.overflowX) ? e.scrollWidth - e.clientWidth : 0;
      if (y > 1 || x > 1) found.push({ ...window.__daDescribe(e), clippedY: y, clippedX: x, height: cs.height, overflow: `${cs.overflowX} ${cs.overflowY}` });
    }
    return found;
  }, region);
  const before = await clipped();
  const style = await page.addStyleTag({ content: SPACING_CSS });
  await page.waitForTimeout(100);
  const after = await clipped();
  await page.screenshot({ path: `${outBase}__spacing.png`, fullPage: true });
  await style.evaluate(n => n.remove());
  // Newly clipped, or clipped by more than before: a box already short by a pixel or two
  // must still be reported when the spacing hides lines in it.
  const was = new Map(before.map(c => [c.selector, c]));
  const worse = c => { const w = was.get(c.selector); return !w || c.clippedY > w.clippedY + 1 || c.clippedX > w.clippedX + 1; };
  return { values: 'line-height 1.5, letter-spacing 0.12em, word-spacing 0.16em, paragraph margin-bottom 2em',
    covers: 'text cut off by overflow hidden or clip, textareas included; not overlapping text',
    newlyClipped: after.filter(worse).map(c => ({ ...c, clippedBefore: was.get(c.selector) ? { y: was.get(c.selector).clippedY, x: was.get(c.selector).clippedX } : null })), clippedBefore: before };
}

// --root: a static server for the site's folder, on 127.0.0.1 and a free port.
const TYPES = { '.html': 'text/html', '.htm': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain' };
function serve(root) {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = path.resolve(root, '.' + p);
    if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    fs.readFile(file, (err, body) => {
      if (err) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
      res.end(body);
    });
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const slim = list => list.map(r => ({
  id: r.id, impact: r.impact, tags: r.tags.filter(t => /^wcag\d/.test(t)), help: r.help,
  nodes: r.nodes.map(n => ({ target: n.target, html: n.html.slice(0, 300), summary: n.failureSummary })),
}));

async function runAxe(page, region) {
  if (!await page.evaluate(() => !!window.axe)) await page.evaluate(AXE);
  const options = { runOnly: { type: 'tag', values: TAGS }, resultTypes: ['violations', 'incomplete', 'passes', 'inapplicable'] };
  return page.evaluate(([sel, opts]) => window.axe.run(sel === 'html' ? document : { include: [sel] }, opts), [region, options]);
}

// axe leaves color-contrast incomplete for text it cannot see, often text inside a
// scrolled container. Scroll each such node into view and check it once more.
async function retryContrast(page, res) {
  const inc = res.incomplete.find(r => r.id === 'color-contrast');
  if (!inc) return null;
  const record = { retried: inc.nodes.length, resolved: 0 };
  const stillIncomplete = [];
  for (const node of inc.nodes) {
    const sel = node.target[node.target.length - 1];
    if (node.target.length > 1 || typeof sel !== 'string') { stillIncomplete.push(node); continue; }
    await page.evaluate(s => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'center' }); }, sel);
    const again = await page.evaluate(s => window.axe.run({ include: [s] }, { runOnly: { type: 'rule', values: ['color-contrast'] } }), sel);
    const v = again.violations.find(r => r.id === 'color-contrast');
    const p = again.passes.find(r => r.id === 'color-contrast');
    if (v) {
      let list = res.violations.find(r => r.id === 'color-contrast');
      if (!list) { list = { ...v, nodes: [] }; res.violations.push(list); }
      list.nodes.push(...v.nodes);
      record.resolved++;
    } else if (p) {
      record.resolved++;
    } else {
      stillIncomplete.push(node);
    }
  }
  inc.nodes = stillIncomplete;
  if (!stillIncomplete.length) res.incomplete = res.incomplete.filter(r => r !== inc);
  return record;
}

(async () => {
  const server = rootDir ? await serve(rootDir) : null;
  if (server) url = `http://127.0.0.1:${server.address().port}${pagePath}`;
  const browser = await chromium.launch().catch(e => notRun(`Chromium did not start: ${String(e.message).split('\n')[0]}`));
  const browserVersion = browser.version();
  const summary = { url, root: rootDir, statesFile: path.resolve(statesFile), versions: { ...versions, chromium: browserVersion }, out: OUT, scans: [], dialogs: [], notReachable: NOT_REACHABLE, missingAssets: [] };

  for (const pass of PASSES) {
    // bypassCSP lets axe be injected into a page whose policy blocks inline script.
    const context = await browser.newContext({ colorScheme: pass.colorScheme || 'light', viewport: pass.viewport, bypassCSP: true });
    await context.addInitScript(FOCUS_TRACKER);
    const page = await context.newPage();
    // A stylesheet or script that fails over file://, usually a root-relative path.
    page.on('requestfailed', r => {
      if (r.url().startsWith('file:') && ['stylesheet', 'script'].includes(r.resourceType())) {
        const p = decodeURIComponent(new URL(r.url()).pathname);
        if (!summary.missingAssets.includes(p)) summary.missingAssets.push(p);
      }
    });
    let dialogChoice = 'dismiss';
    let currentState = '(page load)';
    page.on('dialog', d => {
      const action = d.type() === 'alert' ? 'accept' : dialogChoice;
      summary.dialogs.push({ pass: pass.id, state: currentState, type: d.type(), message: d.message(), action });
      (action === 'accept' ? d.accept() : d.dismiss()).catch(() => {});
    });

    let blockedBy = null;
    try {
      await page.goto(url);
      await settle(page);
      if (pass.setup) { currentState = '(pass setup)'; await pass.setup(page, { settle, openAll }); await settle(page); }
    } catch (e) {
      blockedBy = `${currentState === '(page load)' ? 'the page did not load' : 'the pass setup step failed'}: ${String(e.message).split('\n')[0]}`;
    }

    // States run in order within one page load, so each builds on the one before. Once
    // a step fails, the page is in an unknown state, so the states after it are listed
    // as not reached rather than scanned from wherever the page was left.
    for (const state of STATES) {
      const row = { pass: pass.id, theme: pass.colorScheme || 'light', viewport: `${pass.viewport.width}x${pass.viewport.height}`, state: state.name, region: state.region };
      if (blockedBy) { row.notReached = blockedBy; summary.scans.push(row); continue; }
      currentState = state.name;
      dialogChoice = state.dialogs === 'accept' ? 'accept' : 'dismiss';
      try {
        await state.steps(page, { settle, openAll });
        await settle(page);
      } catch (e) {
        row.error = `step failed: ${String(e.message).split('\n')[0]}`;
        blockedBy = `an earlier state, ${state.name}, failed in this pass`;
        summary.scans.push(row);
        continue;
      }
      try {
        row.time = new Date().toISOString();
        row.title = await page.title();
        row.address = page.url();
        row.regionVisible = await page.evaluate(s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }, state.region);
        row.overflowX = await page.evaluate(s => {
          const d = document.documentElement;
          const e = document.querySelector(s);
          return { page: d.scrollWidth - d.clientWidth, region: e ? e.scrollWidth - e.clientWidth : null };
        }, state.region);
        const measures = state.measure || [];
        const base = `${pass.id}__${state.name}`;
        const res = await runAxe(page, state.region);
        row.contrastRetry = await retryContrast(page, res);
        row.axe = res.testEngine.version;
        row.counts = { violations: res.violations.length, incomplete: res.incomplete.length, passes: res.passes.length, inapplicable: res.inapplicable.length };
        row.violations = slim(res.violations);
        row.incomplete = slim(res.incomplete);
        fs.writeFileSync(path.join(OUT, `${base}.json`), JSON.stringify(res, null, 1));
        await page.screenshot({ path: path.join(OUT, `${base}.png`), fullPage: true });
        if (measures.includes('spacing')) row.spacing = await measureSpacing(page, state.region, path.join(OUT, base));
        // Last, because its Tab press moves focus. axe and the spacing check do not.
        if (measures.includes('focus')) row.focus = await measureFocus(page);
      } catch (e) {
        row.error = `scan failed: ${String(e.message).split('\n')[0]}`;
      }
      summary.scans.push(row);
    }
    await context.close();
  }
  await browser.close();
  if (server) server.close();
  fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 1));

  // --- report ----------------------------------------------------------------------
  const scanned = summary.scans.filter(r => r.counts);
  console.log(`scan_states: Playwright ${versions.playwright}, Chromium ${browserVersion}, axe-core ${versions['axe-core']}`);
  console.log(`tags: ${TAGS.join(',')}`);
  console.log(`url: ${url}${rootDir ? `  (served from --root ${rootDir})` : ''}`);
  console.log(`raw output: ${OUT}`);
  console.log(`scans: ${scanned.length} of ${summary.scans.length}`);
  if (summary.missingAssets.length) {
    console.log(`WARNING: ${summary.missingAssets.length} stylesheet(s) or script(s) did not load over file://: ${summary.missingAssets.join(', ')}. ` +
      'A root-relative path points at the root of the disk there, so the page was scanned unstyled or without its scripts: ' +
      'states its scripts build may not be reached, and contrast, target size, and spacing results are not valid. ' +
      'Run again with --root <the site\'s root folder>, or scan the served URL.');
  }
  for (const r of summary.scans) {
    const head = `${r.pass}  ${r.state}  [${r.region}]  theme=${r.theme} viewport=${r.viewport}`;
    if (r.notReached) { console.log(`${head}  NOT REACHED: ${r.notReached}`); continue; }
    if (r.error) { console.log(`${head}  ERROR ${r.error}`); continue; }
    console.log(`${head}  time=${r.time}  visible=${r.regionVisible}  overflowX page=${r.overflowX.page} region=${r.overflowX.region}`);
    console.log(`    title=${JSON.stringify(r.title)}  address=${r.address}`);
    console.log(`    violations=${r.counts.violations} incomplete=${r.counts.incomplete} passes=${r.counts.passes} inapplicable=${r.counts.inapplicable}`);
    if (!r.regionVisible) console.log('    WARNING: the region is not visible, so this scan may not show what the state was meant to show');
    if (r.contrastRetry) console.log(`    color-contrast incomplete: ${r.contrastRetry.retried} scrolled into view and checked again, ${r.contrastRetry.resolved} resolved`);
    if (r.focus) {
      const f = r.focus;
      const name = e => e === 'body' ? '<body>' : e ? `${e.tag} ${e.selector}${e.text ? ` "${e.text}"` : ''}` : 'none';
      console.log(`    FOCUS after the steps: ${name(f.activeElement)}; last focused: ${name(f.lastFocused)}${f.lastFocusedStillInDocument === false ? ' (no longer in the document)' : ''}`);
      console.log(`    FOCUS after one Tab: ${name(f.afterOneTab)}${f.tabWentToFirstTabbable ? ' (the first focusable element on the page)' : ''}`);
    }
    if (r.spacing) {
      console.log(`    SPACING applied (${r.spacing.values}): ${r.spacing.newlyClipped.length} element(s) newly clipped`);
      console.log(`      covers: ${r.spacing.covers}`);
      for (const c of r.spacing.newlyClipped) console.log(`      ${c.tag} ${c.selector} "${c.text}": ${c.clippedY}px hidden vertically, ${c.clippedX}px horizontally (height ${c.height}, overflow ${c.overflow})${c.clippedBefore ? `; before spacing ${c.clippedBefore.y}px and ${c.clippedBefore.x}px` : ''}`);
      if (r.spacing.clippedBefore.length) console.log(`      ${r.spacing.clippedBefore.length} element(s) already clipped before spacing: ${r.spacing.clippedBefore.map(c => c.selector).join(', ')}`);
    }
    for (const v of r.violations) {
      console.log(`    VIOLATION ${v.id} (${v.impact}) [${v.tags.join(', ')}] x${v.nodes.length}`);
      for (const n of v.nodes) console.log(`      ${n.target.join(' ')}`);
    }
    for (const v of r.incomplete) {
      console.log(`    incomplete ${v.id} (${v.impact || 'n/a'}) [${v.tags.join(', ')}] x${v.nodes.length}`);
      for (const n of v.nodes.slice(0, 6)) console.log(`      ${n.target.join(' ')}`);
    }
  }
  for (const d of summary.dialogs) console.log(`native ${d.type} in ${d.pass} / ${d.state}: ${d.action === 'accept' ? 'accepted' : 'dismissed'}: ${JSON.stringify(d.message)}`);
  if (NOT_REACHABLE.length) {
    console.log('states this file does not reach (not scanned; a clean result does not cover them):');
    for (const n of NOT_REACHABLE) console.log(`  ${n.name}: ${n.reason}`);
  }
  console.log('A clean scan is not a pass. axe finds a minority of defects, and only in the states scanned.');
})();
