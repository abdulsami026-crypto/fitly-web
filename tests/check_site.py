"""Static SEO/accessibility regression checks (Python standard library)."""
from html.parser import HTMLParser
from pathlib import Path
import json
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://abdulsami026-crypto.github.io/fitly-web/"

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}
        self.canonical = None
        self.h1 = 0
        self.images = []
        self.ld = []
        self.in_ld = False
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "meta" and "name" in a:
            self.meta[a["name"]] = a.get("content")
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical = a.get("href")
        if tag == "h1":
            self.h1 += 1
        if tag == "img":
            self.images.append(a)
        if tag == "script" and a.get("type") == "application/ld+json":
            self.in_ld = True
    def handle_data(self, data):
        if self.in_ld:
            self.ld.append(json.loads(data))
    def handle_endtag(self, tag):
        if tag == "script":
            self.in_ld = False

paths = sorted(ROOT.glob("*/index.html")) + [ROOT / "index.html", ROOT / "404.html"]
descriptions, canonicals = set(), set()
for p in paths:
    page = Page()
    page.feed(p.read_text(encoding="utf-8"))
    assert page.h1 == 1, f"{p}: expected exactly one h1"
    assert all("alt" in i for i in page.images), f"{p}: missing image alt"
    description = page.meta.get("description")
    assert description and description not in descriptions, f"{p}: missing or duplicate description"
    descriptions.add(description)
    if p.name == "404.html":
        assert "noindex" in page.meta.get("robots", ""), "404 must be noindex"
        continue
    expected = BASE + (p.parent.relative_to(ROOT).as_posix() + "/" if p.parent != ROOT else "")
    assert page.canonical == expected, f"{p}: incorrect canonical"
    canonicals.add(expected)
    for schema in page.ld:
        if schema.get("@type") == "WebApplication":
            assert schema["url"] == expected, f"{p}: schema URL mismatch"
sitemap = ET.parse(ROOT / "sitemap.xml")
assert {n.text for n in sitemap.iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")} == canonicals
assert not (ROOT / "js/vendor/heic2any.min.js").exists()
print(f"PASS: {len(paths)} pages, unique descriptions, headings, image alt attributes and sitemap/canonical checks")
