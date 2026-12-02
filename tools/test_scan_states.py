"""Run tools/scan_states.js on evals 051, 052 and 053 and check what it reports.

    python3 -m unittest tools/test_scan_states.py

Skipped when Node.js, the pinned packages, or the browser are missing
(scan_states.js then prints "not run" and exits 2).
"""

import json
import pathlib
import shutil
import subprocess
import tempfile
import unittest

TOOLS = pathlib.Path(__file__).resolve().parent
REPO = TOOLS.parent
EVALS = REPO / "evals"


def scan(page, states):
    """Run the tool; skip the test when it says "not run"."""
    node = shutil.which("node")
    if not node:
        raise unittest.SkipTest("Node.js is not on PATH")
    out = tempfile.mkdtemp(prefix="test-scan-states-")
    result = subprocess.run(
        [node, str(TOOLS / "scan_states.js"), str(EVALS / page / "input.html"), str(TOOLS / "samples" / states), "--out", out],
        capture_output=True, text=True, timeout=300,
    )
    if result.returncode == 2:
        shutil.rmtree(out, ignore_errors=True)
        raise unittest.SkipTest(result.stdout.strip())
    summary = json.loads((pathlib.Path(out) / "summary.json").read_text())
    return out, result, summary


class ScanStates(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.out, cls.result, cls.summary = scan("051-dialog-scroll-region-states", "states-051.js")

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(getattr(cls, "out", ""), ignore_errors=True)

    def test_exit_zero(self):
        self.assertEqual(self.result.returncode, 0, self.result.stdout + self.result.stderr)

    def test_twelve_scans_labelled(self):
        scans = self.summary["scans"]
        self.assertEqual(len(scans), 12)
        for s in scans:
            for key in ("pass", "theme", "viewport", "state", "time", "counts"):
                self.assertIn(key, s)

    def test_one_violation_in_dialog_state_of_each_pass(self):
        for s in self.summary["scans"]:
            ids = [v["id"] for v in s["violations"]]
            if s["state"] == "dialog-open":
                self.assertEqual(ids, ["scrollable-region-focusable"], s["pass"])
            else:
                self.assertEqual(ids, [], f'{s["pass"]} {s["state"]}')


class Measurements(unittest.TestCase):
    def test_focus_lost_on_disable(self):
        out, result, summary = scan("052-focus-lost-on-disable", "states-052.js")
        self.addCleanup(shutil.rmtree, out, True)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        focus = next(s for s in summary["scans"] if s["state"] == "after-save")["focus"]
        self.assertTrue(focus["onBody"])
        self.assertEqual(focus["lastFocused"]["selector"], "#save")
        self.assertEqual(focus["afterOneTab"]["selector"], "#submit")
        self.assertFalse(focus["tabWentToFirstTabbable"])

    def test_text_spacing_clips_deadlines(self):
        out, result, summary = scan("053-text-spacing-clipped", "states-053.js")
        self.addCleanup(shutil.rmtree, out, True)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        for s in summary["scans"]:
            clipped = s["spacing"]["newlyClipped"]
            self.assertEqual(len(clipped), 3, s["pass"])
            self.assertTrue(all(c["clippedY"] > 1 for c in clipped))
            self.assertEqual(s["spacing"]["clippedBefore"], [])


if __name__ == "__main__":
    unittest.main()
