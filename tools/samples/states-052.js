'use strict';
// States for evals/052-focus-lost-on-disable/input.html, used by test_scan_states.py.
module.exports = {
  passes: [{ id: 'light-1280', colorScheme: 'light', viewport: { width: 1280, height: 900 } }],
  states: [
    { name: 'page', region: 'html', steps: async () => {} },
    { name: 'after-save', region: 'html', measure: ['focus'], steps: async p => {
      await p.fill('#response', 'A first draft.');
      await p.focus('#save');
      await p.keyboard.press('Enter');
    } },
  ],
};
