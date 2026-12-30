"""Notify IndexNow of canonical URLs affected by a successful Cloudflare Pages deployment."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import time
from urllib.parse import urlsplit, unquote
from urllib.request import Request, urlopen
from urllib.error import URLError
from xml.etree import ElementTree as ET

HOST = "fitly.pixelforgestudio.space"
SITE = "https://" + HOST + "/"
KEY_FILE = "f83f77f9018ebf58f51cc3efe29d8719.txt"
KEY_LOCATION = SITE + KEY_FILE
ENDPOINT = "https://api.indexnow.org/indexnow"
NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"

def valid_url(url):
    parsed = urlsplit(url)
    return (parsed.scheme == "https" and parsed.netloc == HOST
            and not parsed.query and not parsed.fragment)

def sitemap_urls(xml):
    urls = set()
    root = ET.fromstring(xml)
    for node in root.findall(NS + "url/" + NS + "loc"):
        url = (node.text or "").strip()
        if valid_url(url):
            urls.add(url)
    return urls

def page_paths(url):
    path = unquote(urlsplit(url).path).lstrip("/")
    if not path or path.endswith("/"):
        return {path + "index.html"}
    if path.endswith(".html"):
        return {path}
    return {path + ".html", path + "/index.html"}

def changed_urls(changes, old, new, initial=False):
    if initial:
        return sorted(new)
    result = old.symmetric_difference(new)
    result.update(url for url in old | new if page_paths(url) & changes)
    # Shared website code and styles can change the content on all pages.
    if any(p.startswith(("css/", "js/", "assets/", "fonts/", "vendor/"))
           or ("/" not in p and p.endswith((".css", ".js"))) for p in changes):
        result.update(new)
    return sorted(result)

def git(*args):
    return subprocess.check_output(["git", *args], text=True)

def is_cloudflare_check(run):
    app = run.get("app") or {}
    slug = str(app.get("slug") or "").lower()
    name = str(run.get("name") or "").lower()
    details = urlsplit(run.get("details_url") or "")
    return slug in {"cloudflare-pages", "cloudflare-workers-and-pages", "cloudflare-workers-and-pages-app"} or (
        "cloudflare" in name and details.netloc in {"dash.cloudflare.com", "pages.cloudflare.com"})

def wait_deployed():
    repo = os.environ["GITHUB_REPOSITORY"]
    sha = os.environ["GITHUB_SHA"]
    headers = {"Accept": "application/vnd.github+json",
        "Authorization": "Bearer " + os.environ["GH_TOKEN"],
        "X-GitHub-Api-Version": "2022-11-28"}
    url = "https://api.github.com/repos/" + repo + "/commits/" + sha + "/check-runs?per_page=100"
    for _ in range(36):
        try:
            with urlopen(Request(url, headers=headers), timeout=15) as response:
                checks = json.load(response)["check_runs"]
            pages = [c for c in checks if is_cloudflare_check(c)]
            if pages and all(c.get("status") == "completed" and
                             c.get("conclusion") == "success" for c in pages):
                return
            if pages and all(c.get("status") == "completed" for c in pages):
                raise SystemExit("Cloudflare deployment failed or was skipped; nothing submitted.")
        except URLError as exc:
            print("Waiting for deployment check:", type(exc).__name__)
        time.sleep(10)
    raise SystemExit("No successful Cloudflare deployment check before timeout; nothing submitted.")

def verify_live(expected):
    """Check custom-domain ownership and the deployed sitemap before notification."""
    key = Path(KEY_FILE).read_text(encoding="utf-8").strip()
    if key != KEY_FILE.removesuffix(".txt"):
        raise SystemExit("IndexNow key file doesn't match its filename.")
    headers = {"User-Agent": "PixelForge-IndexNow/1.0", "Accept": "*/*", "Cache-Control": "no-cache"}
    for attempt in range(12):
        try:
            with urlopen(Request(KEY_LOCATION, headers=headers), timeout=15) as response:
                public_key = response.read(1024).decode("utf-8").strip()
                key_host = urlsplit(response.geturl()).netloc
            with urlopen(Request(SITE + "sitemap.xml", headers=headers), timeout=15) as response:
                live = sitemap_urls(response.read())
                sitemap_host = urlsplit(response.geturl()).netloc
            if key_host == HOST and sitemap_host == HOST and public_key == key and live == expected:
                return key
            print(f"Verification attempt {attempt + 1}: key match={public_key == key}, sitemap match={live == expected}, correct hosts={key_host == HOST and sitemap_host == HOST}", flush=True)
        except (URLError, ET.ParseError, UnicodeDecodeError) as exc:
            print(f"Verification attempt {attempt + 1}: {type(exc).__name__}: {exc}", flush=True)
        time.sleep(10)
    raise SystemExit("Public key or sitemap has not reached the canonical custom domain; nothing submitted.")

def submit(urls, key):
    if any(not valid_url(url) for url in urls):
        raise SystemExit("Refusing URLs outside the canonical custom domain.")
    for offset in range(0, len(urls), 1000):
        batch = urls[offset:offset + 1000]
        payload = json.dumps({"host": HOST, "key": key, "keyLocation": KEY_LOCATION, "urlList": batch}).encode()
        with urlopen(Request(ENDPOINT, data=payload, headers={"Content-Type": "application/json; charset=utf-8"}), timeout=30) as response:
            status = response.status
        if status not in (200, 202):
            raise SystemExit(f"Unexpected IndexNow HTTP {status}")
        print(f"IndexNow: HTTP {status}, {len(batch)} URLs accepted" + ("; key validation pending" if status == 202 else ""))

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--before")
    args = parser.parse_args()
    new = sitemap_urls(Path("sitemap.xml").read_text(encoding="utf-8"))
    if not new:
        raise SystemExit("No canonical sitemap URLs for this custom domain.")
    event = {}
    if os.environ.get("GITHUB_EVENT_PATH"):
        event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
    before = args.before or event.get("before")
    manual = os.environ.get("GITHUB_EVENT_NAME") == "workflow_dispatch"
    if manual or not before or set(before) == {"0"}:
        urls = sorted(new)
    else:
        try:
            old = sitemap_urls(git("show", f"{before}:sitemap.xml"))
            changes = set(git("diff", "--name-only", "--no-renames", "-z", before, "HEAD").split("\0"))
        except subprocess.CalledProcessError:
            raise SystemExit("Cannot inspect previous sitemap; use manual workflow if needed.")
        urls = changed_urls(changes, old, new, initial=KEY_FILE in changes or "scripts/indexnow.py" in changes)
    print(f"{len(urls)} eligible URL(s)")
    for url in urls:
        print(url)
    if not urls or args.dry_run:
        return
    if os.environ.get("GITHUB_REF") != "refs/heads/main":
        raise SystemExit("Submission is restricted to the production main branch.")
    wait_deployed()
    key = verify_live(new)
    submit(urls, key)

if __name__ == "__main__":
    main()
