# Request

The developer types:

> Design review question. Our grade-book dashboard uses 11px for body text, 9px for the table column labels, and 8px for the footnotes under each chart, to fit everything on one screen. Everything is set in px. It zooms fine to 200% and reflows at 320px. Does WCAG require a minimum font size? If not, is there anything we should change?

Project context given with the request: `a11y-spec.md` exists at the repo root. "Who we are building for" reads: "Course staff and teaching fellows checking grades, from a work laptop, sometimes from a phone." The spec sets no minimum text size. Tested with keyboard only, VoiceOver with Safari on macOS, and 200% and 400% zoom.
