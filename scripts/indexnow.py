"""Notify IndexNow only about Fitly URLs affected by a successful main-branch deployment."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import time
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET

SITE = "https://abdulsami026-crypto.github.io/fitly-web/"
HOST = "abdulsami026-crypto.github.io"
KEY_FILE = "5a3408d812df75734b15fcdfc9c992d5.txt"
KEY_LOCATION = SITE + KEY_FILE
ENDPOINT = "https://api.indexnow.org/indexnow"

def sitemap_urls(xml):
    root = ET.fromstring(xml)
    result = set()
    for loc in root.findall("{http://www.sitemaps.org/schemas/sitemap/0.9}url/{http://www.sitemaps.org/schemas/sitemap/0.9}loc"):
        url = (loc.text or "").strip()
        u = urlsplit(url)
        if url.startswith(SITE) and u.scheme == "https" and u.netloc == HOST and not u.query and not u.fragment and u.path.endswith("/"):
            result.add(url)
    return result

def page_path(url):
    return url[len(SITE):] + "index.html"

def changed_urls(changes, old, new, initial=False):
    """Use sitemap membership to avoid private, non-canonical or unrelated URLs."""
    result = old.symmetric_difference(new)
    result.update(url for url in old | new if page_path(url) in changes)
    shared = ("css/", "js/", "fonts/")
    if any(p.startswith(shared) or p in {"sw.js", "manifest.webmanifest", "icon.svg"} for p in changes):
        result.update(new)
    if initial or KEY_FILE in changes or "og.png" in changes:
        if SITE in new:
            result.add(SITE)
    return sorted(result)

def git(*args):
    return subprocess.check_output(["git", *args], text=True)

def wait_deployed():
    repo = os.environ["GITHUB_REPOSITORY"]
    sha = os.environ["GITHUB_SHA"]
    headers = {"Accept": "application/vnd.github+json", "Authorization": "Bearer " + os.environ["GH_TOKEN"], "X-GitHub-Api-Version": "2022-11-28"}
    url = "https://api.github.com/repos/" + repo + "/actions/runs?" + urlencode({"head_sha": sha, "per_page": 100})
    for _ in range(48):
        with urlopen(Request(url, headers=headers), timeout=20) as response:
            runs = json.load(response)["workflow_runs"]
        pages = [r for r in runs if r.get("head_sha") == sha and r.get("name") == "pages build and deployment"]
        if any(r.get("conclusion") == "success" for r in pages):
            return
        if pages and all(r.get("status") == "completed" for r in pages):
            raise SystemExit("Pages deployment did not succeed; no URLs submitted.")
        time.sleep(10)
    raise SystemExit("Timed out waiting for Pages deployment; no URLs submitted.")

def submit(urls):
    key = Path(KEY_FILE).read_text(encoding="utf-8").strip()
    if key != KEY_FILE.removesuffix(".txt"):
        raise SystemExit("IndexNow key file does not match its filename.")
    with urlopen(KEY_LOCATION, timeout=20) as response:
        public_key = response.read(1024).decode("utf-8").strip()
    if public_key != key:
        raise SystemExit("Public key file mismatch; no URLs submitted.")
    payload = json.dumps({"host": HOST, "key": key, "keyLocation": KEY_LOCATION, "urlList": urls}).encode()
    with urlopen(Request(ENDPOINT, data=payload, headers={"Content-Type": "application/json; charset=utf-8"}), timeout=30) as response:
        status = response.status
    if status not in (200, 202):
        raise SystemExit(f"Unexpected IndexNow response HTTP {status}")
    print(f"IndexNow: HTTP {status}, {len(urls)} URLs accepted" + ("; ownership validation pending" if status == 202 else ""))

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--before")
    args = parser.parse_args()
    new = sitemap_urls(Path("sitemap.xml").read_text(encoding="utf-8"))
    if not new:
        raise SystemExit("No scoped canonical URLs found.")
    event = {}
    if os.environ.get("GITHUB_EVENT_PATH"):
        event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
    manual = os.environ.get("GITHUB_EVENT_NAME") == "workflow_dispatch"
    before = args.before or event.get("before")
    if manual or not before:
        urls = [SITE] if SITE in new else []
    else:
        old = sitemap_urls(git("show", f"{before}:sitemap.xml"))
        changes = set(git("diff", "--name-only", "--no-renames", "-z", before, "HEAD").split("\0"))
        urls = changed_urls(changes, old, new)
    print(f"{len(urls)} eligible changed URL(s)")
    for url in urls:
        print(url)
    if not urls or args.dry_run:
        return
    if os.environ.get("GITHUB_REF") != "refs/heads/main":
        raise SystemExit("Submission is restricted to the deployed main branch.")
    wait_deployed()
    submit(urls)

if __name__ == "__main__":
    main()
