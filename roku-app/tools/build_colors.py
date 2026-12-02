#!/usr/bin/env python3
"""
Copy the redesign's school colors (striv-html/redesign/school-colors.js) into the
Roku app and browser preview, so both use the same school-color rings as striv.tv.

Writes:
  app/data/school-colors.json   {"accent": {ABBR: "#rrggbb"}, "channels": {slug: ABBR}, "names": {"school name": ABBR}}
  preview/school-colors.js      same data as window.STRIV_COLORS

Usage:  python3 build_colors.py [path/to/school-colors.js]
Re-run whenever school-colors.js changes (e.g. a new school's colors are added).
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT = os.path.join(HERE, "..", "..", "striv-html", "redesign", "school-colors.js")


def js_object(src, name):
    m = re.search(r"window\." + name + r"\s*=\s*(\{.*?\});", src, re.S)
    if not m:
        return {}
    body = re.sub(r"/\*.*?\*/", "", m.group(1), flags=re.S)
    body = re.sub(r",\s*}", "}", body)
    return json.loads(body)


def rgb(h):
    return [int(h[i:i + 2], 16) for i in (0, 2, 4)]


def lum(c):
    return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255


def accent(pair):
    """Same rule as StrivColors.accent: color 1 unless it's basically white, then color 2."""
    if not pair or (pair[0] == "000000" and pair[1] == "000000"):
        return None
    ring = rgb(pair[0])
    if lum(ring) > 0.9:
        ring = rgb(pair[1])
    if lum(ring) > 0.9:
        return None
    return "#" + "".join(f"{v:02x}" for v in ring)


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else DEFAULT
    src = open(path, encoding="utf-8").read()
    colors = js_object(src, "STRIV_SCHOOL_COLORS")
    out = {
        "accent": {k.upper(): a for k, v in colors.items() if (a := accent(v))},
        "channels": {k: v.upper() for k, v in js_object(src, "STRIV_CHANNEL_ABBR").items()},
        "names": {k.lower(): v.upper() for k, v in js_object(src, "STRIV_SCHOOL_NAMES").items()},
    }
    app = os.path.join(HERE, "..", "app", "data", "school-colors.json")
    with open(app, "w") as f:
        json.dump(out, f, separators=(",", ":"))
    with open(os.path.join(HERE, "..", "preview", "school-colors.js"), "w") as f:
        f.write("window.STRIV_COLORS = " + json.dumps(out, separators=(",", ":")) + ";\n")
    print(f"{len(out['accent'])} school colors, {len(out['channels'])} channels, {len(out['names'])} names -> {app}")


if __name__ == "__main__":
    main()
