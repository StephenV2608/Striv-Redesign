#!/usr/bin/env python3
"""Download every Striv school's logo into img/logos/ and write img/logos/index.json.

striv.tv's image files can't be drawn into the VR scene from another site (no CORS header),
so the app ships its own copies. Run this again whenever schools or logos change:

    python3 tools/fetch-logos.py

Uses the same pages and patterns as js/data.js: the /schools/ list, then each channel page's
og:image. Logos are resized to at most 512 px and saved as PNG (macOS `sips`).
"""
import concurrent.futures
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.request

BASE = "https://striv.tv"
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "img", "logos")
RE_SCHOOL = re.compile(r'<a class="searchable" href="(https://striv\.tv/channel/([^/"]+)/)"[^>]*>([^<]+)</a>')
RE_OG = re.compile(r'<meta property="og:image" content="([^"]+)"')
HEADERS = {"User-Agent": "StrivVR-logo-fetch/1.0"}


def get(url, timeout=30):
    with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=timeout) as r:
        return r.read()


def fetch_one(slug, url):
    try:
        html = get(url).decode("utf-8", "replace")
        m = RE_OG.search(html)
        if not m:
            return slug, None, "no og:image"
        data = get(m.group(1))
        with tempfile.NamedTemporaryFile(delete=False) as tmp:
            tmp.write(data)
        dest = os.path.join(OUT, slug + ".png")
        subprocess.run(["sips", "-s", "format", "png", "-Z", "512", tmp.name, "--out", dest],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        os.unlink(tmp.name)
        return slug, "img/logos/" + slug + ".png", None
    except Exception as e:  # one bad school shouldn't stop the rest
        return slug, None, str(e)


def main():
    os.makedirs(OUT, exist_ok=True)
    html = get(BASE + "/schools/").decode("utf-8", "replace")
    schools = {}
    for url, slug, _name in RE_SCHOOL.findall(html):
        schools.setdefault(slug, url)
    if not schools:
        sys.exit("No schools found on striv.tv/schools/ - has the page changed?")
    index, failed = {}, []
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        for slug, path, err in pool.map(lambda kv: fetch_one(*kv), schools.items()):
            if path:
                index[slug] = path
            else:
                failed.append(f"{slug} ({err})")
    with open(os.path.join(OUT, "index.json"), "w") as f:
        json.dump(dict(sorted(index.items())), f, indent=1)
    print(f"Saved {len(index)} of {len(schools)} school logos to img/logos/")
    if failed:
        print("No logo for: " + ", ".join(failed))


if __name__ == "__main__":
    main()
