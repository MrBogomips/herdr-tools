"""Rules for the site's sources that the Astro build does not check by itself.

Every plugin of the repository has its page, a link from the home page and an install line; no
page spells out a version by hand (they come from the manifests and the Spoon through the Version
and MinHerdr components); and every image a page references exists in a plugin's docs/ folder.
The build itself, and the harness's checks, run with `pnpm build` and `mrbogomips-seo`.
"""
from __future__ import annotations

import re
import unittest
from pathlib import Path
from typing import List

SITE = Path(__file__).resolve().parent
REPO = SITE.parent
DOCS = SITE / "src" / "content" / "docs"
VERSION_BY_HAND = re.compile(r"\bv?\d+\.\d+\.\d+\b")
IMAGE = re.compile(r"!\[[^\]]*\]\(([^)\s]+)")


def plugin_names() -> List[str]:
    return sorted(manifest.parent.name for manifest in REPO.glob("*/herdr-plugin.toml"))


def pages() -> List[Path]:
    return sorted(path for path in DOCS.rglob("*") if path.suffix in (".md", ".mdx"))


class Pages(unittest.TestCase):
    def test_every_plugin_has_a_page_a_home_link_and_an_install_line(self) -> None:
        # The home's text and links live in its components, shared by the two languages.
        home = (SITE / "src" / "components" / "home" / "links.ts").read_text(encoding="utf-8")
        install = (DOCS / "install.mdx").read_text(encoding="utf-8")
        for plugin in plugin_names():
            with self.subTest(plugin=plugin):
                self.assertTrue((DOCS / "{}.mdx".format(plugin)).is_file())
                self.assertIn('id: "{}"'.format(plugin), home)
                self.assertIn("herdr plugin install MrBogomips/herdr-tools/{}".format(plugin), install)
                self.assertIn('<Version of="{}" />'.format(plugin), install)

    def test_herdr_jump_has_its_page(self) -> None:
        self.assertTrue((DOCS / "herdr-jump.mdx").is_file())

    def test_pages_spell_out_no_version(self) -> None:
        for page in pages():
            with self.subTest(page=str(page.relative_to(DOCS))):
                body = page.read_text(encoding="utf-8")
                # Fenced code may hold example versions of other software (Python 3.13, say).
                prose = re.sub(r"```.*?```", "", body, flags=re.S)
                self.assertEqual(VERSION_BY_HAND.findall(prose), [])

    def test_images_come_from_the_plugin_folders(self) -> None:
        for page in pages():
            for target in IMAGE.findall(page.read_text(encoding="utf-8")):
                with self.subTest(page=str(page.relative_to(DOCS)), image=target):
                    path = (page.parent / target).resolve()
                    self.assertTrue(path.is_file())
                    self.assertEqual(path.parent.name, "docs")
                    self.assertNotIn(SITE, path.parents)

    def test_every_italian_page_has_an_english_source(self) -> None:
        for page in (DOCS / "it").rglob("*.md*"):
            with self.subTest(page=str(page.relative_to(DOCS))):
                self.assertTrue((DOCS / page.relative_to(DOCS / "it")).is_file())


if __name__ == "__main__":
    unittest.main()
