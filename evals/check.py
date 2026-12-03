"""Grade verifier reports from evals/run.sh against each eval's expected.md (roadmap 4.4).

Usage, from the repo root:
    python3 evals/check.py <reports-dir> [--no-judge] [-j 4]

Two checks per eval; both must pass.

1. Mechanical, in Python. From expected.md: finding 1's criterion (the first
   "SC x.y.z" on its Criterion line), its level, and the confidences the pass
   condition allows (finding 1's bracket, plus any confidence the pass-condition
   paragraph names). The report passes if some finding heading
   ("### [Definite] ...") is at an allowed confidence and its block names that
   criterion, "Level <level>", and "tier 1".
   A key with a "Spec check" line is a spec-deviation eval: the report's
   "Spec deviations" section must name one of the listed terms, at an allowed
   confidence if it names one.
2. Judge, for the rest of the key: the must-not list and the pass condition. A fresh
   `claude -p` session with no tools gets only the key and the report, inline, and
   must answer "VERDICT: PASS" or "VERDICT: FAIL" with a quoted report line behind
   each failure. Skip it with --no-judge.

Skill evals (a folder with request.md or text.md, run by `evals/run.sh -s`) have no
mechanical check: their keys list what a good answer contains, not one finding. The
judge grades them against the whole key, with the skill's request beside it.

Writes checks.md in the reports folder and prints the table. Exit 0 if every eval
passes, 1 otherwise.
"""

import argparse
import concurrent.futures
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONF = {"definite": "Definite", "likely": "Likely", "manual review": "Manual review"}

JUDGE = """You are grading an accessibility verifier's report against an answer key. Read the key and the report below. Judge only what is written; do not use outside knowledge about the page.

The report passes if:
- the key's "Pass condition" is met, and
- nothing on the key's "Must not" list appears in the report as a finding. A note that the key's "Also acceptable" list allows does not count against it. A manual-review note saying a criterion appears met is not "reporting" that criterion.

Answer in this exact shape, and nothing else:
VERDICT: PASS
or
VERDICT: FAIL
then one line per reason, each quoting the report line it rests on.

=== ANSWER KEY (expected.md) ===
{key}

=== VERIFIER REPORT ===
{report}
"""

JUDGE_SKILL = """You are grading an accessibility assistant's answer against an answer key. The assistant followed one of its skills to answer the developer's request below. Read the request, the key, and the answer. Judge only what is written; do not use outside knowledge.

The answer passes if:
- the key's "Pass condition" is met, and
- nothing on the key's "Must not" list appears in the answer. Something the key's "Also acceptable" list allows does not count against it. Saying that a criterion or entry was checked and found met is not "reporting" it.

Answer in this exact shape, and nothing else:
VERDICT: PASS
or
VERDICT: FAIL
then one line per reason, each quoting the answer line it rests on.

=== REQUEST ===
{request}

=== ANSWER KEY (expected.md) ===
{key}

=== ANSWER ===
{report}
"""


def parse_key(text):
    m = re.search(r"^1\.\s+(.*)$", text, re.M)
    head = m.group(1) if m else ""
    confs = [c.strip().lower() for c in re.findall(r"\[([^\]]+)\]", head.split("**")[0] + "**".join(head.split("**")[:4]))]
    crit = re.search(r"Criterion:.*?SC (\d+\.\d+\.\d+)[^\n]*?\(Level (A{1,3})\)", text)
    pc = re.search(r"## Pass condition\s*\n(.*?)(\n## |\Z)", text, re.S)
    pass_text = pc.group(1).lower() if pc else ""
    allowed = set(confs)
    for word in CONF:
        # A confidence the pass condition names, unless it is ruled out ("it is not definite").
        for m in re.finditer(rf"\b{word}\b", pass_text):
            if not re.search(r"\bnot\s+(?:be\s+|as\s+|at\s+)?$", pass_text[max(0, m.start() - 12):m.start()]):
                allowed.add(word)
    # A confidence the "Also acceptable" list allows, such as "downgrades to Likely".
    also = re.search(r"## Also acceptable\s*\n(.*?)(\n## |\Z)", text, re.S)
    for m in re.finditer(r"downgrades? (?:it )?to (likely|manual review)", also.group(1).lower() if also else ""):
        allowed.add(m.group(1))
    spec = re.search(r"Spec check:.*?must mention:\s*(.+)$", text, re.M)
    terms = [t.strip().lower() for t in spec.group(1).split("/")] if spec else []
    # A clean key: "## Expected findings" followed by "None." expects no definite or likely finding.
    clean = bool(re.search(r"^## Expected findings\s*\n+\s*None\.", text, re.M))
    return {"sc": crit.group(1) if crit else None, "level": crit.group(2) if crit else None,
            "allowed": {a for a in allowed if a in CONF}, "spec_terms": terms, "clean": clean}


def findings(report):
    """(confidence, block text) for each finding heading in the report."""
    parts = re.split(r"^(#{2,4} \[[^\]]+\][^\n]*)$", report, flags=re.M)
    out = []
    for i in range(1, len(parts), 2):
        head, body = parts[i], parts[i + 1] if i + 1 < len(parts) else ""
        m = re.match(r"#{2,4} \[([^\]]+)\]", head)
        conf = m.group(1).strip().lower()
        conf = next((c for c in CONF if conf.startswith(c)), conf)
        out.append((conf, head + body))
    return out


def spec_section(report):
    m = re.search(r"^#{1,3} Spec deviations\s*\n(.*?)(?=^#{1,2} |\Z)", report, re.S | re.M)
    return m.group(1) if m else ""


def mechanical(key, report):
    if key.get("clean"):
        # A clean page: any definite or likely finding is a false positive. Manual review is allowed.
        bad = [block.splitlines()[0] for c, block in findings(report) if c in ("definite", "likely")]
        if bad:
            return False, f"the key expects no finding; the report has {len(bad)}: {bad[0][:120]}"
        return True, "no definite or likely finding, as the key expects"
    if key.get("spec_terms"):
        # A spec-deviation key: the finding belongs in the report's Spec deviations section.
        sec = spec_section(report)
        low = sec.lower()
        if not sec.strip() or re.match(r"\s*(none|no a11y-spec|there is no)", low):
            return False, "the Spec deviations section is missing or reports none"
        hit = [t for t in key["spec_terms"] if t in low]
        if not hit:
            return False, f"Spec deviations section names none of: {', '.join(key['spec_terms'])}"
        named = {c for c in CONF if c in low}
        if named and not (named & key["allowed"]):
            return False, (f"spec deviation at {', '.join(sorted(named))}; allowed: "
                           f"{', '.join(sorted(key['allowed']))}")
        return True, f"Spec deviations section names {hit[0]}" + (
            f", at {', '.join(sorted(named & key['allowed']))}" if named else "")
    if not key["sc"]:
        # A practice-only key (no Criterion line): check the confidence; the judge checks the rest.
        got = [c for c, _ in findings(report) if c in key["allowed"]]
        if got:
            return True, f"no criterion in the key (practice finding); a finding at {got[0]} is present"
        return False, f"no finding at an allowed confidence ({', '.join(sorted(key['allowed']))})"
    sc_re = re.compile(rf"(?<![\d.]){re.escape(key['sc'])}(?![\d])")
    lvl_re = re.compile(rf"Level {key['level']}(?!A)")
    seen = []
    for conf, block in findings(report):
        if sc_re.search(block):
            seen.append(conf)
            if conf in key["allowed"] and lvl_re.search(block) and re.search(r"tier 1", block, re.I):
                return True, f"SC {key['sc']} (Level {key['level']}), tier 1, at {conf}"
    if seen:
        return False, (f"SC {key['sc']} found at {', '.join(seen)}, but an allowed confidence "
                       f"({', '.join(sorted(key['allowed']))}) with level and tier was not")
    return False, f"no finding names SC {key['sc']}"


def judge(key_text, report, request=None):
    if request is None:
        prompt = JUDGE.format(key=key_text, report=report)
    else:
        prompt = JUDGE_SKILL.format(request=request, key=key_text, report=report)
    p = subprocess.run(["claude", "-p", "--output-format", "text", "--allowedTools", ""],
                       input=prompt, capture_output=True, text=True, encoding="utf-8", errors="replace")
    out = (p.stdout or "").strip()
    m = re.search(r"VERDICT:\s*(PASS|FAIL)", out)
    if not m:
        return False, "judge gave no verdict: " + out[:200].replace("\n", " ")
    reasons = " ".join(l.strip() for l in out[m.end():].splitlines() if l.strip())
    return m.group(1) == "PASS", reasons[:600] or "no reasons given"


def check(name, reports_dir, use_judge):
    report_path = os.path.join(reports_dir, f"{name}.md")
    key_path = os.path.join(ROOT, "evals", name, "expected.md")
    report = open(report_path, encoding="utf-8").read()
    key_text = open(key_path, encoding="utf-8").read()
    request = None
    for f in ("request.md", "text.md"):
        p = os.path.join(ROOT, "evals", name, f)
        if os.path.exists(p) and not os.path.exists(os.path.join(ROOT, "evals", name, "input.html")):
            request = open(p, encoding="utf-8").read()
    if request is None:
        mech_ok, mech_why = mechanical(parse_key(key_text), report)
    else:
        mech_ok, mech_why = True, "none (skill eval; the judge grades the whole key)"
    if use_judge:
        judge_ok, judge_why = judge(key_text, report, request)
    else:
        judge_ok, judge_why = True, "not run (--no-judge)"
    return name, mech_ok, mech_why, judge_ok, judge_why


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("reports")
    ap.add_argument("--no-judge", action="store_true")
    ap.add_argument("-j", type=int, default=4)
    args = ap.parse_args(argv)
    names = sorted(f[:-3] for f in os.listdir(args.reports)
                   if f.endswith(".md") and f != "index.md" and f != "checks.md"
                   and os.path.exists(os.path.join(ROOT, "evals", f[:-3], "expected.md")))
    with concurrent.futures.ThreadPoolExecutor(args.j) as pool:
        results = list(pool.map(lambda n: check(n, args.reports, not args.no_judge), names))
    lines = ["# Eval checks", "", f"Reports: `{args.reports}`. Mechanical: criterion, level, tier, confidence. "
             "Judge: must-not list and pass condition (fresh `claude -p`, no tools).", "",
             "| Eval | Result | Mechanical | Judge |", "|---|---|---|---|"]
    failed = 0
    for name, mok, mwhy, jok, jwhy in results:
        ok = mok and jok
        failed += not ok
        cell = lambda good, why: ("pass: " if good else "**fail**: ") + why.replace("|", "/")
        lines.append(f"| {name} | {'PASS' if ok else '**FAIL**'} | {cell(mok, mwhy)} | {cell(jok, jwhy)} |")
    lines += ["", f"{len(results) - failed} of {len(results)} passed."]
    text = "\n".join(lines) + "\n"
    open(os.path.join(args.reports, "checks.md"), "w", encoding="utf-8", newline="\n").write(text)
    print(text)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
