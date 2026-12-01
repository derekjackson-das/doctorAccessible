'use strict';
// Drive a page into each state in a states file with Playwright, then run axe-core
// with the WCAG 2.2 tags (the same tags as tools/axe.py) on the region that state shows.
//
//   node tools/scan_states.js <file-or-url> <states-file.js> [--out DIR]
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
// Raw output (one axe JSON file and one screenshot per scan, plus summary.json) goes to
// a temporary folder outside the repository unless --out is given.
const fs = require('fs');
const os = require('os');
const path = require('path');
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
const positional = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') outDir = args[++i];
  else positional.push(args[i]);
}
if (positional.length !== 2) {
  console.error('usage: node tools/scan_states.js <file-or-url> <states-file.js> [--out DIR]');
  process.exit(2);
}
const [target, statesFile] = positional;
const url = /^[a-z]+:\/\//i.test(target) ? target : pathToFileURL(path.resolve(target)).href;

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
}

const OUT = path.resolve(outDir || fs.mkdtempSync(path.join(os.tmpdir(), 'scan-states-')));
fs.mkdirSync(OUT, { recursive: true });

// --- helpers handed to steps -------------------------------------------------------
// settle: wait for the network to go quiet, then 400 ms for scripts to finish.
const settle = async page => { await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(400); };
// openAll: open every <details> inside a selector.
const openAll = (page, sel) => page.evaluate(s => document.querySelectorAll(`${s} details`).forEach(d => { d.open = true; }), sel);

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
  const browser = await chromium.launch().catch(e => notRun(`Chromium did not start: ${String(e.message).split('\n')[0]}`));
  const browserVersion = browser.version();
  const summary = { url, statesFile: path.resolve(statesFile), versions: { ...versions, chromium: browserVersion }, out: OUT, scans: [], dialogs: [], notReachable: NOT_REACHABLE };

  for (const pass of PASSES) {
    // bypassCSP lets axe be injected into a page whose policy blocks inline script.
    const context = await browser.newContext({ colorScheme: pass.colorScheme || 'light', viewport: pass.viewport, bypassCSP: true });
    const page = await context.newPage();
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
        row.regionVisible = await page.evaluate(s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }, state.region);
        row.overflowX = await page.evaluate(s => {
          const d = document.documentElement;
          const e = document.querySelector(s);
          return { page: d.scrollWidth - d.clientWidth, region: e ? e.scrollWidth - e.clientWidth : null };
        }, state.region);
        const res = await runAxe(page, state.region);
        row.contrastRetry = await retryContrast(page, res);
        row.axe = res.testEngine.version;
        row.counts = { violations: res.violations.length, incomplete: res.incomplete.length, passes: res.passes.length, inapplicable: res.inapplicable.length };
        row.violations = slim(res.violations);
        row.incomplete = slim(res.incomplete);
        const base = `${pass.id}__${state.name}`;
        fs.writeFileSync(path.join(OUT, `${base}.json`), JSON.stringify(res, null, 1));
        await page.screenshot({ path: path.join(OUT, `${base}.png`), fullPage: true });
      } catch (e) {
        row.error = `scan failed: ${String(e.message).split('\n')[0]}`;
      }
      summary.scans.push(row);
    }
    await context.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 1));

  // --- report ----------------------------------------------------------------------
  const scanned = summary.scans.filter(r => r.counts);
  console.log(`scan_states: Playwright ${versions.playwright}, Chromium ${browserVersion}, axe-core ${versions['axe-core']}`);
  console.log(`tags: ${TAGS.join(',')}`);
  console.log(`url: ${url}`);
  console.log(`raw output: ${OUT}`);
  console.log(`scans: ${scanned.length} of ${summary.scans.length}`);
  for (const r of summary.scans) {
    const head = `${r.pass}  ${r.state}  [${r.region}]  theme=${r.theme} viewport=${r.viewport}`;
    if (r.notReached) { console.log(`${head}  NOT REACHED: ${r.notReached}`); continue; }
    if (r.error) { console.log(`${head}  ERROR ${r.error}`); continue; }
    console.log(`${head}  time=${r.time}  visible=${r.regionVisible}  overflowX page=${r.overflowX.page} region=${r.overflowX.region}`);
    console.log(`    violations=${r.counts.violations} incomplete=${r.counts.incomplete} passes=${r.counts.passes} inapplicable=${r.counts.inapplicable}`);
    if (!r.regionVisible) console.log('    WARNING: the region is not visible, so this scan may not show what the state was meant to show');
    if (r.contrastRetry) console.log(`    color-contrast incomplete: ${r.contrastRetry.retried} scrolled into view and checked again, ${r.contrastRetry.resolved} resolved`);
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
