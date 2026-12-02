"""Builds striv-html/: a standalone copy of three pages of the redesign, in the html-style/ look.
   index.html (home), channel/milford/ (Milford), dashboard/ (Milford's dashboard).
   Links to pages not included go to the real striv.tv."""
import re, shutil
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / "striv.tv-redesign", ROOT / "striv-html"
if OUT.exists():
    shutil.rmtree(OUT)
OUT.mkdir()
for d in ("wp-content", "wp-includes", "redesign"):
    shutil.copytree(SRC / d, OUT / d)
# This copy has its own look (Outfit, orange only, line icons...): html-style/ holds those
# files and wins over the WordPress ones. The WordPress site keeps the original look.
STYLE = ROOT / "html-style"
for f in STYLE.glob("striv-*"):
    shutil.copy2(f, OUT / "redesign" / f.name)
KEEP = {"index.html", "channel/milford/index.html", "dashboard/index.html"}

def fix_links(html, depth):
    up = "../" * depth
    def rep(m):
        attr, url = m.group(1), m.group(2)
        if re.match(r"(https?:|mailto:|tel:|#|javascript:|data:|//)", url):
            return m.group(0)
        path = url.split("#")[0].split("?")[0]
        # resolve to a site path
        full = path
        for _ in range(depth):
            if full.startswith("../"):
                full = full[3:]
        full = re.sub(r"(^|/)index\.html/*$", r"\1index.html", full).lstrip("./") if full not in ("", "./") else "index.html"
        if not full.endswith(".html") and not re.search(r"\.[a-z0-9]{2,5}$", full):
            full = full.rstrip("/") + "/index.html" if full else "index.html"
        if full.endswith(".html"):
            if full == "dashboard/index.html" or full in KEEP:
                return f'{attr}="{up}{full}"'
            web = "https://striv.tv/" + re.sub(r"/?index\.html$", "/", full).lstrip("/")
            return f'{attr}="{web.replace("striv.tv//", "striv.tv/")}"'
        return m.group(0)
    return re.sub(r'\b(href)="([^"]*)"', rep, html)

# Links the page's scripts add later: pages not in this copy open on striv.tv
CLICK = """<script>document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a||a.target)return;
var u=new URL(a.getAttribute("href"),location.href);if(u.origin!==location.origin)return;
var root=new URL("%s",location.href).pathname,p=u.pathname.slice(root.length);
if(/^(index\\.html)?$|^channel\\/milford\\/|^dashboard\\//.test(p))return;
e.preventDefault();location.href="https://striv.tv/"+p.replace(/index\\.html$/,"")+u.hash;},true);</script>
"""

for rel, depth in (("index.html", 0), ("channel/milford/index.html", 2)):
    html = (SRC / rel).read_text(encoding="utf-8")
    dst = OUT / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    html = fix_links(html, depth).replace("</body>", (CLICK % ("../" * depth or "./")) + "</body>", 1)
    dst.write_text(html, encoding="utf-8")

# Dashboard: Milford only; the logo goes back to this copy's home page
app = ((STYLE / "dashboard.html") if (STYLE / "dashboard.html").exists() else (ROOT / "dashboard.html")).read_text(encoding="utf-8")
app = app.replace("<head>", '<head>\n<script>window.STRIV_ONLY_SCHOOLS=["milford"];</script>', 1)
app = app.replace("</body>", """<script>(function(){var h=document.getElementById("homeLink");if(h)h.href=new URL("../index.html",location.href).href;
document.querySelectorAll('a[href="https://striv.tv/channel/milford/"],a[href="https://striv.tv/channel/milford"]').forEach(function(a){a.href=new URL("../channel/milford/index.html",location.href).href;});})();</script>
</body>""", 1)
(OUT / "dashboard").mkdir(exist_ok=True)
(OUT / "dashboard/index.html").write_text(app, encoding="utf-8")
print("built", OUT)
