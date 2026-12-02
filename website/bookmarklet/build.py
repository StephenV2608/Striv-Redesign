"""Build the dashboard bookmarklet: inline the CSS into the JS, minify lightly, and
write bookmarklet.txt plus the install page (install.html).
Run with:  python3 build.py"""
import json, re, urllib.parse
from pathlib import Path

here = Path(__file__).parent
css = (here / "dashboard-reskin.css").read_text()
css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
css = re.sub(r"\s+", " ", css)
css = re.sub(r"\s*([{};,>])\s*", r"\1", css).strip()

js = (here / "dashboard-reskin.js").read_text()
js = "\n".join(l for l in js.splitlines() if not l.strip().startswith("//"))
js = js.replace("__CSS__", json.dumps(css))
js = re.sub(r"\n\s*", "", js)

href = "javascript:" + urllib.parse.quote(js, safe="()[]{}=;,:/'!*.-_~?&+$@")
(here / "bookmarklet.txt").write_text(href)

tpl = (here / "install.template.html").read_text()
(here / "install.html").write_text(tpl.replace("__HREF__", href.replace("&", "&amp;").replace('"', "&quot;")))
print(f"bookmarklet: {len(href):,} chars")
