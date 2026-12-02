"""Build the Striv Redesign WordPress plugin.

Copies the current design files into striv-redesign/assets/ and makes
striv-redesign.zip, ready for Plugins -> Add New -> Upload Plugin.

Run from anywhere:  python3 build-plugin.py
"""
import shutil
import zipfile
from pathlib import Path

here = Path(__file__).resolve().parent
root = here.parent                                   # the "Striv Dashboard" folder
plugin = here / "striv-redesign"
assets = plugin / "assets"
assets.mkdir(parents=True, exist_ok=True)

# Design files: source -> name inside the plugin
sources = {
    root / "striv.tv-redesign/redesign/striv-site.css": "striv-site.css",
    root / "striv.tv-redesign/redesign/striv-site.js": "striv-site.js",
    root / "striv.tv-redesign/redesign/striv-home.css": "striv-home.css",
    root / "striv.tv-redesign/redesign/striv-home.js": "striv-home.js",
    root / "striv.tv-redesign/redesign/striv-channel.css": "striv-channel.css",
    root / "striv.tv-redesign/redesign/striv-channel.js": "striv-channel.js",
    root / "striv.tv-redesign/redesign/school-colors.js": "school-colors.js",
    root / "bookmarklet/dashboard-reskin.css": "dashboard-reskin.css",
}
# assets/dashboard-reskin.js is plugin-only and is left as is.

missing = [str(s) for s in sources if not s.exists()]
if missing:
    raise SystemExit("Missing design files:\n  " + "\n  ".join(missing))

for src, name in sources.items():
    shutil.copy2(src, assets / name)
    print(f"  copied {name}")

zip_path = here / "striv-redesign.zip"
with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as z:
    for f in sorted(plugin.rglob("*")):
        if f.is_file() and f.name != ".DS_Store":
            z.write(f, f.relative_to(here))
print(f"built {zip_path.name} ({zip_path.stat().st_size // 1024} KB)")
