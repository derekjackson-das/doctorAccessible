'use strict';
// States for tools/samples/site/index.html, used by test_scan_states.py. The page loads
// its CSS and JavaScript from root-relative paths, so it needs --root to be scanned as built.
module.exports = {
  states: [
    { name: 'page', region: 'html', steps: async () => {} },
    { name: 'details', region: '#panel', steps: async p => { await p.click('#show', { timeout: 3000 }); } },
  ],
  passes: [{ id: 'light-1280', colorScheme: 'light', viewport: { width: 1280, height: 900 } }],
};
