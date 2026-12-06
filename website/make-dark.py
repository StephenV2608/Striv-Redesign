"""Build striv-dark.css: dark mode for every page the Striv Redesign plugin styles.

The design files type most colors in directly, so instead of keeping a hand-made
dark copy of each one, this script reads them and writes a dark override for
every rule that sets a light background, dark text, a light border or a shadow.
build-wordpress.py runs it, so a color changed in a design file gets its dark
version automatically.

  output = striv-dark-base.css, top part (color tokens, the theme button)
         + the generated overrides
         + striv-dark-base.css, the part after /* @fixes */ (things the
           rules can't guess, e.g. logos that need a white tile)

Every override is scoped to html[data-srd-theme="dark"], which striv-dark-boot.js
sets from the visitor's device setting or their own choice.

Run on its own:  python3 make-dark.py
"""
import colorsys
import re
from pathlib import Path

root = Path(__file__).resolve().parent
design = root / "striv.tv-redesign" / "redesign"

# The design files, in the order the plugin loads them
SOURCES = [
    design / "striv-site.css",
    design / "striv-home.css",
    design / "striv-channel.css",
    design / "striv-schools.css",
    design / "striv-about.css",
    design / "striv-contact.css",
    design / "striv-legal.css",
    root / "bookmarklet" / "dashboard-reskin.css",
    root / "wordpress-plugin" / "striv-redesign" / "assets" / "dashboard-demo.css",
]
BASE = design / "striv-dark-base.css"
OUT = design / "striv-dark.css"
# The demo dashboard (strivrefreshed's /dashboard/app): one page with its styles inside it
APP = root / "striv.tv-redesign" / "dashboard" / "app.html"
APP_FIXES = design / "striv-dark-app-fixes.css"
APP_OUT = design / "striv-dark-app.css"
SCOPE = 'html[data-srd-theme="dark"]'

# ---------- Dark palette ----------
PAGE = (14, 15, 20)        # page background
PANEL = (27, 28, 36)       # cards, panels (light mode: white)
RAISED = (35, 36, 46)      # inner surfaces (light mode: very light grey)
TEXT = (236, 236, 241)
MUTED = (161, 161, 179)
LIGHT_PAGE_BGS = {(238, 240, 244), (240, 242, 246), (243, 244, 247)}   # light mode page greys

# ---------- Colors ----------
NAMED = {"white": (255, 255, 255, 1.0), "black": (0, 0, 0, 1.0), "#fff": None}
COLOR_RE = re.compile(r"#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b|rgba?\([^)]*\)|\bwhite\b|\bblack\b")


def parse(tok):
    t = tok.lower()
    if t in ("white", "black"):
        return NAMED[t]
    if t.startswith("#"):
        h = t[1:]
        if len(h) in (3, 4):
            h = "".join(c * 2 for c in h)
        r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
        a = int(h[6:8], 16) / 255 if len(h) == 8 else 1.0
        return (r, g, b, a)
    if "var(" in t:
        return None                                       # school-color tints: fine on dark as they are
    nums = re.findall(r"-?\d*\.?\d+%?", t)
    if len(nums) < 3 or any(n.endswith("%") for n in nums[:3]):
        return None
    r, g, b = (float(n) for n in nums[:3])
    a = nums[3] if len(nums) > 3 else "1"
    a = float(a[:-1]) / 100 if a.endswith("%") else float(a)
    return (int(r), int(g), int(b), a)


def fmt(r, g, b, a=1.0):
    r, g, b = (max(0, min(255, int(round(v)))) for v in (r, g, b))
    if a >= 0.999:
        return "#%02x%02x%02x" % (r, g, b)
    return "rgba(%d,%d,%d,%s)" % (r, g, b, ("%.3f" % a).rstrip("0").rstrip("."))


def lum(r, g, b):
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255


def sat(r, g, b):
    return colorsys.rgb_to_hls(r / 255, g / 255, b / 255)[2]


def hue_rgb(r, g, b, light, s=None):
    h, _, s0 = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    rr, gg, bb = colorsys.hls_to_rgb(h, light, s0 if s is None else s)
    return rr * 255, gg * 255, bb * 255


def is_inkish(r, g, b):
    """The design's near-black ink colors (#16161f, rgba(20,20,40,..), #111, #000...)."""
    return lum(r, g, b) < 0.2


def map_bg(c):
    r, g, b, a = c
    if a == 0:
        return None
    L, S = lum(r, g, b), sat(r, g, b)
    if is_inkish(r, g, b):
        # ink used as a faint tint on white (tracks, hovers) -> faint white on dark.
        # Solid ink backgrounds (footer, dark bands, black buttons) stay as they are.
        return fmt(255, 255, 255, min(a * 1.4, 0.16)) if a <= 0.2 else None
    if L > 0.97 and S < 0.2:                              # white
        if a < 0.35:
            return None                                   # white glass over photos: keep
        return fmt(*PANEL, a)
    if L > 0.85 and S < 0.25:                             # light greys
        if (r, g, b) in LIGHT_PAGE_BGS:
            return fmt(*PAGE, a)
        return fmt(*RAISED, a)
    if L > 0.8:                                           # light tints (orange-soft, cream...)
        return fmt(*hue_rgb(r, g, b, 0.55, 0.85), 0.14 * a if a < 1 else 0.14)
    return None


def map_text(c):
    r, g, b, a = c
    L, S = lum(r, g, b), sat(r, g, b)
    if a == 0:
        return None
    if is_inkish(r, g, b):
        return fmt(*TEXT, a)
    if S < 0.25 and L < 0.65:                             # greys: muted text
        return fmt(*MUTED, a)
    if L < 0.55 and S >= 0.25:                            # dark brand colors (orange-dark, purple...)
        return fmt(*hue_rgb(r, g, b, 0.68), a)
    return None


def map_border(c):
    r, g, b, a = c
    L, S = lum(r, g, b), sat(r, g, b)
    if a == 0:
        return None
    if is_inkish(r, g, b):
        return fmt(255, 255, 255, min(max(a, 0.06) * 1.2, 0.2)) if a < 0.5 else None
    if L > 0.8 and S < 0.25:
        return fmt(255, 255, 255, 0.1)
    if L > 0.75:
        return fmt(*hue_rgb(r, g, b, 0.6), 0.35)
    return None


def map_shadow(c):
    r, g, b, a = c
    if is_inkish(r, g, b) and a < 0.6:
        return fmt(0, 0, 0, min(a * 2.5, 0.6))
    return None


def kind_of(prop):
    p = prop.lower()
    if p.startswith("--"):
        if any(k in p for k in ("shadow",)):
            return "shadow"
        if any(k in p for k in ("border", "line", "rule")):
            return "border"
        if any(k in p for k in ("text", "ink", "muted", "fg")):
            return "text"
        if any(k in p for k in ("bg", "panel", "surface", "card", "soft", "hover")):
            return "bg"
        return None
    if p in ("color", "fill", "caret-color", "-webkit-text-fill-color", "text-decoration-color", "column-rule-color"):
        return "text"
    if p.startswith("background"):
        return "bg"
    if p.startswith("border") or p.startswith("outline") or p == "stroke":
        return "border"
    if p in ("box-shadow", "text-shadow", "filter"):
        return "shadow"
    return None


MAPPERS = {"bg": map_bg, "text": map_text, "border": map_border, "shadow": map_shadow}


def darken_value(prop, value):
    kind = kind_of(prop)
    if not kind:
        return None
    fn = MAPPERS[kind]
    changed = False

    def sub(m):
        nonlocal changed
        c = parse(m.group(0))
        if not c:
            return m.group(0)
        if prop.lower() == "fill":                        # svg fills: only dark ink becomes light
            out = fmt(*TEXT, c[3]) if is_inkish(*c[:3]) else None
        else:
            out = fn(c)
        if out is None:
            return m.group(0)
        changed = True
        return out

    new = COLOR_RE.sub(sub, value)
    # backgrounds with an image url (photos) are left alone
    if kind == "bg" and "url(" in value:
        return None
    return new if changed else None


# ---------- A small CSS reader (enough for these hand-written files) ----------
def strip_comments(css):
    return re.sub(r"/\*.*?\*/", "", css, flags=re.S)


def blocks(css):
    """Yield (prelude, body) for each top-level block, matching braces."""
    i, n = 0, len(css)
    while i < n:
        j = css.find("{", i)
        if j < 0:
            return
        prelude = css[i:j].strip()
        depth, k = 1, j + 1
        while k < n and depth:
            if css[k] == "{":
                depth += 1
            elif css[k] == "}":
                depth -= 1
            k += 1
        yield prelude, css[j + 1:k - 1]
        i = k


def scope_selector(sel):
    out = []
    for s in re.split(r",(?![^(]*\))", sel):
        s = s.strip()
        if not s:
            continue
        if s.startswith(":root"):
            out.append(SCOPE + s[5:])
        elif re.match(r"html\b", s):
            out.append(SCOPE + s[4:])
        else:
            out.append(SCOPE + " " + s)
    return ",\n".join(out)


def declarations(body):
    for d in re.split(r";(?![^(]*\))", body):
        if ":" not in d:
            continue
        prop, val = d.split(":", 1)
        yield prop.strip(), val.strip()


def convert(css, in_media=False):
    out = []
    for prelude, body in blocks(strip_comments(css)):
        low = prelude.lower()
        if low.startswith(("@keyframes", "@-webkit-keyframes", "@font-face", "@import", "@charset")):
            continue
        if low.startswith("@media") and "prefers-color-scheme" in low:
            continue
        if low.startswith(("@media", "@supports")):
            inner = convert(body, True)
            if inner.strip():
                out.append(prelude + " {\n" + inner + "}\n")
            continue
        if low.startswith("@"):
            continue
        decls = []
        for prop, val in declarations(body):
            imp = "!important" in val
            v = val.replace("!important", "").strip()
            new = darken_value(prop, v)
            # Inside @media: a rule that takes a background away (e.g. on phones) must keep
            # winning over the dark rules for wider screens, so repeat it in dark scope too
            if new is None and in_media and kind_of(prop) == "bg" and re.fullmatch(r"(none|transparent)", v.strip().lower()):
                new = v
            if new is not None:
                decls.append("  %s: %s%s;" % (prop, new, " !important" if imp else ""))
        if decls:
            out.append(scope_selector(prelude) + " {\n" + "\n".join(decls) + "\n}\n")
    return "".join(out)


def build():
    base = BASE.read_text()
    top, _, fixes = base.partition("/* @fixes */")
    parts = [top, "\n/* ====================================================================\n"
             "   Generated by make-dark.py from the design files. Don't edit below:\n"
             "   change the design file (or striv-dark-base.css) and rebuild.\n"
             "   ==================================================================== */\n"]
    for src in SOURCES:
        gen = convert(src.read_text())
        if gen.strip():
            parts.append("\n/* ---------- from %s ---------- */\n" % src.name + gen)
    # the hand-written fixes come last so they win over the generated rules
    if fixes.strip():
        parts.append("\n/* ---------- hand-written fixes (from striv-dark-base.css) ---------- */\n" + fixes)
    OUT.write_text("".join(parts))
    return OUT


def build_app():
    """Dark mode for the demo dashboard page: its own <style> blocks, same rules."""
    top = BASE.read_text().partition("/* @fixes */")[0]
    styles = re.findall(r"<style[^>]*>(.*?)</style>", APP.read_text(), flags=re.S)
    parts = [top, "\n/* ---------- generated by make-dark.py from dashboard/app.html ---------- */\n"]
    parts += [convert(css) for css in styles]
    if APP_FIXES.exists():
        parts.append("\n/* ---------- hand-written fixes (from striv-dark-app-fixes.css) ---------- */\n" + APP_FIXES.read_text())
    APP_OUT.write_text("".join(parts))
    return APP_OUT


if __name__ == "__main__":
    for p in (build(), build_app()):
        print("built %s (%d KB)" % (p.relative_to(root), p.stat().st_size // 1024))
