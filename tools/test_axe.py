"""Checks the parts of tools/axe.py that do not need axe: the raw JSON's name and the
file:// warning for root-relative assets.

Run: python3 -m unittest tools/test_axe.py   (from the repo root)
"""

import os
import pathlib
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(__file__))
import axe  # noqa: E402


class RawName(unittest.TestCase):
    def test_url_gives_host_and_port(self):
        self.assertEqual(axe.raw_name("http://127.0.0.1:8000/"), "127.0.0.1-8000")

    def test_two_ports_differ(self):
        self.assertNotEqual(axe.raw_name("http://127.0.0.1:8000/"), axe.raw_name("http://127.0.0.1:8001/"))

    def test_url_adds_last_path_part(self):
        self.assertEqual(axe.raw_name("http://localhost:3000/about/"), "localhost-3000-about")
        self.assertEqual(axe.raw_name("https://example.com/a/page.html"), "example.com-page")

    def test_url_without_port_or_path(self):
        self.assertEqual(axe.raw_name("https://example.com"), "example.com")

    def test_eval_input_gives_folder(self):
        self.assertEqual(axe.raw_name("evals/001-missing-label/input.html"), "001-missing-label")
        self.assertEqual(axe.raw_name("site/index.html"), "site")

    def test_other_file_gives_stem(self):
        self.assertEqual(axe.raw_name("page.html"), "page")

    def test_file_url_is_read_as_a_path(self):
        self.assertEqual(axe.raw_name("file:///Users/x/my%20site/index.html"), "my-site")


class RootRelativeAssets(unittest.TestCase):
    PAGE = ('<link rel="stylesheet" href="/static/app.css">'
            '<link rel="icon" href="/favicon.ico">'
            '<link rel="stylesheet" href="local.css">'
            '<link rel="stylesheet" href="https://cdn.example.com/x.css">'
            '<script src="/static/app.js"></script>'
            '<script src="//cdn.example.com/y.js"></script>'
            '<script>var inline = 1;</script>'
            '<img src="/logo.png" alt="">')

    def test_finds_root_relative_css_and_js_only(self):
        self.assertEqual(axe.root_relative_assets(self.PAGE), ["/static/app.css", "/static/app.js"])

    def test_warning_for_a_file_that_loads_them(self):
        with tempfile.TemporaryDirectory() as d:
            page = pathlib.Path(d, "index.html")
            page.write_text(self.PAGE, encoding="utf-8")
            warning = axe.file_warning(axe.to_url(str(page)))
        self.assertIn("/static/app.css, /static/app.js", warning)
        self.assertIn("Serve the folder", warning)

    def test_no_warning_without_them(self):
        with tempfile.TemporaryDirectory() as d:
            page = pathlib.Path(d, "index.html")
            page.write_text('<link rel="stylesheet" href="local.css">', encoding="utf-8")
            self.assertIsNone(axe.file_warning(axe.to_url(str(page))))

    def test_no_warning_for_a_url(self):
        self.assertIsNone(axe.file_warning("http://127.0.0.1:8000/"))


if __name__ == "__main__":
    unittest.main()
