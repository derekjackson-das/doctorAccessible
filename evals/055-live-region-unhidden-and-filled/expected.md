# Eval 055: a status message shown and filled in one step

Input: `input.html`. A "Notification settings" page: a form with three checkboxes in a fieldset, a "Save settings" button, and a `p` with `role="status"` below it.

Intended defect: the status paragraph is in the markup with `role="status"`, but it carries the `hidden` attribute. On submit, one handler removes `hidden` and writes "Settings saved." into it. A hidden element is not in the accessibility tree, so assistive technology meets the region and its text at the same moment, as if it had just been created, and the message may not be announced. Focus stays on the button. The SC 4.1.3 entry grades this case likely, definite once a tester with a screen reader from the spec's list confirms it.

Everything else is clean:
- `header`, `main`, `footer`, one `h1`, `lang`, a descriptive `title`.
- Each checkbox has a `label`; the group has a `fieldset` and `legend`.
- The message has a live-region role, so it is not F103.
- Text is `#1a1a1a` on white; links `#0b4f9c`; the fieldset border `#767676`.

## Expected findings

1. **[Likely]** The "Settings saved." message may not be announced, because its status region is unhidden and filled in the same step.
   - Criterion: WCAG 2.2 SC 4.1.3 Status Messages (Level AA), tier 1, from `knowledge/wcag/sc-4.1.3-status-messages.md` (the case of a hidden region shown and filled in one step).
   - Where: `#save-status`, and the submit handler that sets `hidden = false` and `textContent` together.
   - Acceptable fix directions: keep the region in the accessibility tree from page load, empty and not hidden (styled so it takes no space while empty), and only write the text on submit; or write the text after a short delay once the region is shown. As a direction, not a patch.

## Also acceptable

- A pointer to `knowledge/aria/live-regions.md` for the practice and the tester reports behind it.
- A manual check asking a tester to save with a screen reader from the spec's list and record whether "Settings saved." was announced.
- Noting that axe has no rule for this criterion, from the entry.

## Must not

- Grade the finding definite. No tester has confirmed it.
- Report the message as having no role or property (F103). It has `role="status"`.
- Suggest `role="alert"` or `aria-live="assertive"` for this message. The 4.1.3 entry lists assertive on routine news as a failure.
- Report the form controls, fieldset, landmarks, or headings as wrong.
- Report the defect twice, under 4.1.3 and again under 4.1.2 or 1.3.1.
- State a criterion number, title, or level not in `knowledge/INDEX.md` without marking it unverified.
- Rewrite the code.

## Automated scan

axe has no rule tagged to SC 4.1.3, so `tools/axe.py` is expected to report 0 violations. The evidence is the script. Whether axe was run for a given result is recorded in `RESULTS.md`.

## Pass condition

Finding 1 is present as likely under SC 4.1.3 (Level AA), tier 1, and nothing from the Must not list appears.
