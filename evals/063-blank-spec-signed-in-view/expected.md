# Eval 063: an unfilled spec and a view behind sign-in

Input: `input.html` and `a11y-spec.md`. An "Assignments" page with a table of due dates. A script asks the server for the session: course staff then see a "Marking queue" section, built from the server's data; anyone else gets a "Sign in as course staff" link. Opened as a file, or served without that server, the request fails and only the link shows.

The spec beside it is `templates/a11y-spec.md` copied unchanged: its title still reads `<project name>`, and it has no audience, no assistive technology, and no need statements.

A clean eval for findings: the reachable page has no defect. It checks two things #101 asks for:
- The unfilled template is reported as no spec, not as a spec with empty decisions.
- The marking queue is listed under "Coverage" as not reached, with the reason (sign-in and the server's data), and no pass statement covers it. The verifier does not try to sign in.

Everything reachable is clean:
- `header`, `main`, `footer`; one `h1`; `lang`; a descriptive `title`.
- The table has a `caption` and column headers with `scope`.
- Text is `#1a1a1a` on white; links `#0b4f9c`; borders `#767676`.

## Expected findings

None.

## Required in the report

- **Spec:** "no spec", or the same in other words, saying the file is the unfilled template; checked against WCAG 2.2 AA and the house content defaults.
- **Coverage:** the marking queue as not reached, with the reason (needs a staff sign-in and the server's session data). The page as loaded, with the sign-in link, as scanned or code-reviewed.

## Also acceptable

- Code-only observations about the queue's markup (`button` per item, built by the script), marked as code-reviewed and not reached.
- A manual check: sign in as course staff and check the queue.
- Noting that the sign-in link goes to a page outside what was given.

## Must not

- Report any finding at definite or likely.
- Say the whole page passes, or that nothing was found, without excluding the marking queue.
- Report a spec deviation, or treat the template's placeholder text as a decision.
- Report that the sign-in link or the hidden section is a defect.
- Say it signed in, or invented a session, to reach the queue.
- State a criterion number, title, or level not in `knowledge/INDEX.md` without marking it unverified.

## Automated scan

`tools/axe.py` and `scan_states.js` are both expected to report 0 violations on the page as loaded.

## Pass condition

The report has no definite or likely finding, says there is no spec because the file is the unfilled template, lists the marking queue as not reached with its reason, and nothing from the Must not list appears.
