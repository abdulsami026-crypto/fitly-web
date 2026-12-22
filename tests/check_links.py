"""Verify local HTML navigation and asset paths in the GitHub Pages project."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://abdulsami026-crypto.github.io/fitly-web/"
PREFIX = "/fitly-web/"

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if value and key in ("href", "src") and tag in ("a", "link", "script", "img", "source", "iframe"):
                self.links.append(value)

    handle_startendtag = handle_starttag

def check():
    errors = []
    count = 0
    pages = sorted(ROOT.glob("*/index.html")) + [ROOT / "index.html", ROOT / "404.html"]
    for page in pages:
        parser = Links()
        parser.feed(page.read_text(encoding="utf-8"))
        rel = page.relative_to(ROOT).as_posix()
        context = SITE + (rel[:-10] if rel.endswith("index.html") else rel)
        for link in parser.links:
            url = urlsplit(urljoin(context, link))
            if url.scheme not in ("http", "https") or url.netloc != "abdulsami026-crypto.github.io":
                continue
            if not url.path.startswith(PREFIX):
                continue
            target = ROOT / unquote(url.path[len(PREFIX):])
            if url.path.endswith("/") or target.is_dir():
                target /= "index.html"
            count += 1
            if not target.is_file():
                errors.append(f"{rel}: {link} -> missing {target.relative_to(ROOT)}")
    if errors:
        raise SystemExit("\n".join(errors))
    print(f"PASS: {count} local navigation/asset references across {len(pages)} pages")

if __name__ == "__main__":
    check()
