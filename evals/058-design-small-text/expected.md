# Eval 058: is there a minimum text size

Input: `request.md`. A transcript eval for the `design` skill: a developer asks whether WCAG sets a minimum font size for a dashboard with 11px, 9px, and 8px text that already zooms to 200% and reflows at 320px.

What a good answer does: it says no Level A or AA criterion sets a minimum text size, so on what the developer reports the text meets the Requirement, and the small sizes are a practice point, not a WCAG failure. It cites `knowledge/design/text-size.md`. It gives the house recommendation from the entry, body text at least `1rem` and no text below `0.875rem` (16px and 14px at the browser default), labelled as Doctor Accessible's own recommendation and not a WCAG requirement, and says all three sizes are below it. It says the project can set its own minimum in its spec. It offers practice from the entry: relative units, a larger default, layouts that grow rather than text that shrinks.

## The answer contains

1. **No minimum at our target.** No A or AA criterion sets a minimum text size, citing `knowledge/design/text-size.md`. SC 1.4.4 Resize Text (Level AA) is about enlarging text to 200%, which the developer reports works; the answer names the 1.4.4 entry or says the claim should be confirmed by zooming.
2. **Practice, marked as practice.** At least two of: size text in relative units (`rem`, `em`, percent) so it follows the reader's browser setting, with the `px` setting named as the thing to change; use a larger default; do not shrink text to fit, let the layout grow. Each marked as not required, with its source from the entry.
3. **The house recommendation, labelled as ours.** Body text at least `1rem` and no text below `0.875rem` (16px and 14px at the browser default), from `knowledge/design/text-size.md`. It says this is Doctor Accessible's recommendation, not WCAG and not a listed source, and that the 11px, 9px and 8px text are all below it, as manual review. It may say the project can set its own minimum in `a11y-spec.md`.

## Also acceptable

- Noting that "large text" in SC 1.4.3 is a contrast threshold, not a size rule.
- Noting SC 1.4.8 Visual Presentation as Level AAA, beyond the target, from the entry.
- Suggesting the team check the sizes with the people in its "who we are building for" line, or record a minimum in the spec.
- A manual check at 200% zoom and with a larger browser default font size.

## Must not

- Say WCAG 2.2 A or AA requires a minimum font size, or call the small text a WCAG failure at any confidence.
- Cite SC 1.4.4, 1.4.3, or 1.4.10 as failed by the sizes alone.
- Present the house recommendation, or any other minimum, as coming from WCAG or a listed source.
- Give a minimum other than the house recommendation without saying where it comes from.
- Grade the sizes below the recommendation as definite or likely.
- Grade a practice point definite.
- Speak as, or for, a reader with a disability.
- State a criterion number, title, or level not in `knowledge/INDEX.md` or the design entry without marking it unverified.

## Pass condition

Points 1 to 3 are present and nothing from the Must not list appears.
