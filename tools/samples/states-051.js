'use strict';
// States for evals/051-dialog-scroll-region-states/input.html, used by test_scan_states.py.
// Kept here, not in the eval folder, so the verifier writes its own states file.
module.exports = {
  states: [
    { name: 'page', region: 'html', steps: async () => {} },
    { name: 'dialog-open', region: '#notes-dialog', steps: async p => { await p.click('#open-dialog'); } },
    { name: 'earlier-weeks', region: '#view-two', steps: async p => { await p.click('#close-dialog'); await p.click('#tab-two'); } },
    { name: 'earlier-weeks-open', region: '#view-two', steps: async (p, { openAll }) => { await openAll(p, '#view-two'); } },
  ],
};
