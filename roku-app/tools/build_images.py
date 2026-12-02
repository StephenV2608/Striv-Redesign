#!/usr/bin/env python3
"""
Generates the shape images the Roku app uses to draw the striv.tv look
(Roku can't draw rounded corners, circles, gradients or shadows by itself).

All shapes are white so the app can tint them any color (Poster.blendColor).
*.9.png files are 9-patch images: Roku stretches their middle and keeps the
corners crisp, so one file works for any card size.

Usage: python3 build_images.py      (writes into app/images/ui/)
Standard library only.
"""
import math
import os
import struct
import zlib

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "app", "images", "ui")
SS = 4  # supersampling for smooth edges


def write_png(path, w, h, rows):
    raw = b"".join(b"\x00" + bytes(r) for r in rows)
    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0))
                + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))


def render(w, h, coverage, color=(255, 255, 255)):
    """coverage(x, y) -> 0..1 alpha at a sub-pixel point. Returns RGBA rows."""
    rows = []
    for y in range(h):
        row = []
        for x in range(w):
            a = 0.0
            for sy in range(SS):
                for sx in range(SS):
                    a += coverage(x + (sx + .5) / SS, y + (sy + .5) / SS)
            a /= SS * SS
            row += [color[0], color[1], color[2], max(0, min(255, round(a * 255)))]
        rows.append(row)
    return rows


def rrect_dist(x, y, w, h, r):
    """Signed distance from point to a rounded rectangle (negative inside)."""
    qx = abs(x - w / 2) - (w / 2 - r)
    qy = abs(y - h / 2) - (h / 2 - r)
    outside = math.hypot(max(qx, 0), max(qy, 0))
    return outside + min(max(qx, qy), 0) - r


def nine_patch(name, size, rows, stretch_from, stretch_to):
    """Wrap RGBA rows (size x size) in the 1px 9-patch border marking the stretch area."""
    w = h = size + 2
    clear = [0, 0, 0, 0]
    black = [0, 0, 0, 255]
    top = clear + [c for x in range(size) for c in (black if stretch_from <= x < stretch_to else clear)] + clear
    out = [top]
    for y in range(size):
        mark = black if stretch_from <= y < stretch_to else clear
        out.append(mark + rows[y] + clear)
    out.append(clear * w)
    write_png(os.path.join(OUT, name + ".9.png"), w, h, out)


def main():
    os.makedirs(OUT, exist_ok=True)

    # Rounded cards (fill) and corner masks (everything OUTSIDE the rounded corner)
    for r in (12, 18, 28):
        size = r * 2 + 4
        fill = render(size, size, lambda x, y: 1.0 if rrect_dist(x, y, size, size, r) <= 0 else 0.0)
        nine_patch(f"card_r{r}", size, fill, r, r + 4)
        mask = render(size, size, lambda x, y: 0.0 if rrect_dist(x, y, size, size, r) <= 0 else 1.0)
        nine_patch(f"mask_r{r}", size, mask, r, r + 4)

    # Orange key highlight for the search keyboard (can't be tinted, so it's pre-colored).
    # A small radius, so single-letter keys read as rounded squares, not circles.
    r = 6
    size = r * 2 + 4
    key = render(size, size, lambda x, y: 1.0 if rrect_dist(x, y, size, size, r) <= 0 else 0.0, (249, 131, 21))
    nine_patch("focus_key", size, key, r, r + 4)

    # Fully transparent image for MiniKeyboard.keyboardBitmapUri. Roku draws that bitmap
    # at its own size in the middle of the keyboard (it isn't stretched), so the visible
    # panel is a separate Poster behind the keyboard instead (see SearchView.xml).
    write_png(os.path.join(OUT, "clear.png"), 4, 4, [[0, 0, 0, 0] * 4 for _ in range(4)])

    # Dark keyboard panel (a Poster behind the search keyboard), so it stands out from the light page
    r = 18
    size = r * 2 + 4
    kbd = render(size, size, lambda x, y: 1.0 if rrect_dist(x, y, size, size, r) <= 0 else 0.0, (22, 22, 31))
    nine_patch("keyboard_dark", size, kbd, r, r + 4)

    # Focus ring: 5px outline around an 18px-radius card (drawn 5px outside it)
    r, t = 23, 5
    size = r * 2 + 4
    ring = render(size, size, lambda x, y: 1.0 if -t <= rrect_dist(x, y, size, size, r) <= 0 else 0.0)
    nine_patch("focus_r18", size, ring, r, r + 4)

    # Soft drop shadow for cards (place 24px outside the card, 8px lower)
    pad, r = 24, 18
    size = (pad + r) * 2 + 4
    def shadow(x, y):
        d = rrect_dist(x, y - 0, size, size, r + pad) + pad   # 0 at the card edge
        if d <= 0:
            return 0.10
        return 0.10 * max(0.0, 1 - d / pad) ** 2
    nine_patch("shadow_r18", size, render(size, size, shadow, (20, 20, 40)), pad + r, pad + r + 4)

    # Pills (radius = half the height) for each height the app uses
    for hgt in (34, 36, 40, 42, 60, 64, 70):
        r = hgt / 2
        w = hgt + 4
        rows = render(w, hgt, lambda x, y: 1.0 if rrect_dist(x, y, w, hgt, r) <= 0 else 0.0)
        # stretch horizontally only (middle 4 columns); vertical stretch 1 row in the middle
        ww, hh = w + 2, hgt + 2
        clear, black = [0, 0, 0, 0], [0, 0, 0, 255]
        top = clear + [c for x in range(w) for c in (black if hgt // 2 <= x < hgt // 2 + 4 else clear)] + clear
        out = [top]
        for y in range(hgt):
            mark = black if y == hgt // 2 else clear
            out.append(mark + rows[y] + clear)
        out.append(clear * ww)
        write_png(os.path.join(OUT, f"pill_h{hgt}.9.png"), ww, hh, out)

    # Circles: solid disc, logo ring (stroke = 1/22 of the diameter, like the site), soft glow
    n = 256
    write_png(os.path.join(OUT, "disc.png"), n, n,
              render(n, n, lambda x, y: 1.0 if math.hypot(x - n / 2, y - n / 2) <= n / 2 else 0.0))
    stroke = n / 22
    write_png(os.path.join(OUT, "ring.png"), n, n,
              render(n, n, lambda x, y: 1.0 if n / 2 - stroke <= math.hypot(x - n / 2, y - n / 2) <= n / 2 else 0.0))
    global SS
    SS = 1
    write_png(os.path.join(OUT, "glow.png"), n, n,
              render(n, n, lambda x, y: max(0.0, 1 - math.hypot(x - n / 2, y - n / 2) / (n / 2)) ** 2))

    # Hero shade: dark on the left fading out to the right (site: .hero .shade)
    def shade_alpha(t):
        stops = [(0, .96), (.38, .88), (.72, .25), (1, 0)]
        for (x0, a0), (x1, a1) in zip(stops, stops[1:]):
            if x0 <= t <= x1:
                return a0 + (a1 - a0) * (t - x0) / (x1 - x0)
        return 0
    w = 256
    write_png(os.path.join(OUT, "shade_left.png"), w, 4,
              [[v for x in range(w) for v in (12, 12, 18, round(255 * shade_alpha(x / (w - 1))))] for _ in range(4)])
    print("wrote", len(os.listdir(OUT)), "images to", OUT)


if __name__ == "__main__":
    main()
