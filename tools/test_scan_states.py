"""Run tools/scan_states.js on eval 051 and check what it reports.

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
PAGE = REPO / "evals" / "051-dialog-scroll-region-states" / "input.html"
STATES = TOOLS / "samples" / "states-051.js"


class ScanStates(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        node = shutil.which("node")
        if not node:
            raise unittest.SkipTest("Node.js is not on PATH")
        cls.out = tempfile.mkdtemp(prefix="test-scan-states-")
        cls.result = subprocess.run(
            [node, str(TOOLS / "scan_states.js"), str(PAGE), str(STATES), "--out", cls.out],
            capture_output=True, text=True, timeout=300,
        )
        if cls.result.returncode == 2:
            raise unittest.SkipTest(cls.result.stdout.strip())
        cls.summary = json.loads((pathlib.Path(cls.out) / "summary.json").read_text())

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


if __name__ == "__main__":
    unittest.main()
