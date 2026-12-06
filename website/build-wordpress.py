"""Build both WordPress packages from the same design files:

  wordpress-theme/striv-2026.zip      the "Striv 2026" child theme
  wordpress-plugin/striv-redesign.zip  the "Striv Redesign" plugin
  wordpress-theme-demo/striv-2026-demo.zip
                                       standalone demo theme (a saved copy of
                                       the redesigned pages, no parent theme needed)

Edit the design in striv.tv-redesign/redesign/ (and bookmarklet/dashboard-reskin.css
for the dashboard), then run:   python3 build-wordpress.py
"""
import shutil
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parent            # the "Striv Dashboard" folder
design = root / "striv.tv-redesign" / "redesign"

# Design files: source -> name inside each package's assets/ folder
SOURCES = {
    design / "striv-site.css": "striv-site.css",
    design / "striv-site.js": "striv-site.js",
    design / "striv-home.css": "striv-home.css",
    design / "striv-home.js": "striv-home.js",
    design / "striv-channel.css": "striv-channel.css",
    design / "striv-channel.js": "striv-channel.js",
    design / "school-colors.js": "school-colors.js",
    design / "striv-schools.css": "striv-schools.css",
    design / "striv-schools.js": "striv-schools.js",
    design / "striv-about.css": "striv-about.css",
    design / "striv-about.js": "striv-about.js",
    design / "striv-contact.css": "striv-contact.css",
    design / "striv-contact.js": "striv-contact.js",
    design / "striv-legal.css": "striv-legal.css",
    design / "striv-legal.js": "striv-legal.js",
    root / "bookmarklet" / "dashboard-reskin.css": "dashboard-reskin.css",
    # Dark mode (striv-dark.css is generated just below by make-dark.py)
    design / "striv-dark.css": "striv-dark.css",
    design / "striv-dark.js": "striv-dark.js",
    design / "striv-dark-boot.js": "striv-dark-boot.js",
}
# assets/dashboard-reskin.js is package-only (BroadcastOps button + classic link); it isn't overwritten.

PACKAGES = [
    (root / "wordpress-theme", "striv-2026"),
    (root / "wordpress-plugin", "striv-redesign"),
]

# Dark mode: rebuild striv-dark.css from the design files first, so it matches them
import importlib.util
_spec = importlib.util.spec_from_file_location("make_dark", root / "make-dark.py")
_make_dark = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_make_dark)
print(f"built {_make_dark.build().relative_to(root)}")
print(f"built {_make_dark.build_app().relative_to(root)}")

missing = [str(s) for s in [*SOURCES, design / "img"] if not s.exists()]
if missing:
    raise SystemExit("Missing design files:\n  " + "\n  ".join(missing))

for parent, name in PACKAGES:
    folder = parent / name
    assets = folder / "assets"
    assets.mkdir(parents=True, exist_ok=True)
    for src, dest in SOURCES.items():
        shutil.copy2(src, assets / dest)
    # Bundled images (hero photo, BroadcastOps photo and logo, Striv Education logo)
    shutil.copytree(design / "img", assets / "img", dirs_exist_ok=True)
    # Lock-a-school code: the child theme only (it was removed from the plugin in 1.2.0)
    if name == "striv-2026":
        (folder / "includes").mkdir(exist_ok=True)
        shutil.copy2(root / "wordpress-shared" / "striv-lock.php", folder / "includes" / "striv-lock.php")
    else:
        shutil.rmtree(folder / "includes", ignore_errors=True)
    zip_path = parent / f"{name}.zip"
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(folder.rglob("*")):
            if f.is_file() and f.name != ".DS_Store":
                z.write(f, f.relative_to(parent))
    print(f"built {zip_path.relative_to(root)} ({zip_path.stat().st_size // 1024} KB)")

# ---- Standalone demo theme: the whole redesigned copy goes in site/ ----
import subprocess, sys
subprocess.run([sys.executable, '-I', str(root / 'wordpress-shared' / 'extract-schools.py')], check=True)
demo_parent = root / "wordpress-theme-demo"
demo = demo_parent / "striv-2026-demo"
site = demo / "site"
if site.exists():
    shutil.rmtree(site)
shutil.copytree(
    root / "striv.tv-redesign", site,
    ignore=shutil.ignore_patterns(".DS_Store", "_downloads.html", "README.md", "previous-channel-design"),
)
# The Striv scoreboard app (striv.tv/striv-score) -> scoreboard/, with the demo's remote.js
sb_src = root / "striv.tv" / "striv-score"
sb = demo / "scoreboard"
if sb.exists():
    shutil.rmtree(sb)
sb.mkdir()
for f in sb_src.rglob("*"):
    if f.is_dir() or f.name == ".DS_Store":
        continue
    rel = f.relative_to(sb_src)
    name = rel.name
    if name.startswith("StrivScorePlus"):
        name = "app.html"                                  # the saved app page
    name = name.replace("\ufe56", "")                     # saved "logosprite?.png" -> logosprite.png
    dest = sb / rel.parent / name
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(f, dest)
shutil.copy2(demo / "demo" / "scoreboard-remote.js", sb / "remote.js")
shutil.copy2(demo / "demo" / "scoreboard-broadcast.js", sb / "broadcast.js")   # the demo's "Broadcast" scorebug

import time
(demo / "demo" / "build.txt").write_text(time.strftime("%Y%m%d%H%M%S"))   # new script addresses each build (beats caches)
zip_path = demo_parent / "striv-2026-demo.zip"
with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as z:
    for f in sorted(demo.rglob("*")):
        if f.is_file() and f.name != ".DS_Store":
            z.write(f, f.relative_to(demo_parent))
print(f"built {zip_path.relative_to(root)} ({zip_path.stat().st_size // 1024} KB)")
