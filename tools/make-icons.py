#!/usr/bin/env python3
"""Generate the Genius app icons (PNG) from a vector-ish drawing with PIL."""
from PIL import Image, ImageDraw
import os

BG = (10, 10, 10, 255)          # #0a0a0a, the app's theme/background colour
AMBER = (247, 201, 72, 255)     # bulb glass
AMBER_DIM = (200, 158, 46, 255) # bulb base
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def bulb(draw, cx, cy, r, glass=AMBER, base=AMBER_DIM, hole=BG):
    """Draw a filled light bulb centred on (cx, cy) with glass radius r."""
    # glass
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=glass)
    # neck joining glass to base
    draw.rounded_rectangle(
        [cx - r * 0.42, cy + r * 0.62, cx + r * 0.42, cy + r * 0.98],
        radius=r * 0.16, fill=glass)
    # screw base: three shrinking bars
    bw = r * 0.50
    y = cy + r * 1.02
    for i, w in enumerate((1.0, 0.86, 0.66)):
        h = r * 0.13
        draw.rounded_rectangle([cx - bw * w, y, cx + bw * w, y + h],
                               radius=h * 0.45, fill=base)
        y += h * 1.32
    # two rays either side of the glass
    rw = max(2, int(r * 0.11))
    for sx in (-1, 1):
        draw.line([(cx + sx * r * 1.20, cy - r * 0.62),
                   (cx + sx * r * 1.52, cy - r * 0.90)],
                  fill=glass, width=rw)


def canvas(size, rounded, scale=1.0):
    """Full-bleed (maskable) or rounded-square (any) background."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if rounded:
        d.rounded_rectangle([0, 0, size - 1, size - 1],
                            radius=int(size * 0.22), fill=BG)
    else:
        d.rectangle([0, 0, size, size], fill=BG)
    return img, d, size * 0.5, size * 0.5, size * 0.215 * scale


def make(size, name, rounded=True, scale=1.0):
    img, d, cx, cy, r = canvas(size, rounded, scale)
    # nudge the bulb up so the base sits centred
    bulb(d, cx, cy - size * 0.045, r)
    path = os.path.join(OUT, name)
    img.save(path, "PNG", optimize=True)
    print(name, size, os.path.getsize(path), "bytes")


make(192, "icon-192.png", rounded=True)
make(512, "icon-512.png", rounded=True)
make(512, "icon-maskable-512.png", rounded=False, scale=0.86)
make(192, "icon-maskable-192.png", rounded=False, scale=0.86)
make(180, "apple-touch-icon.png", rounded=False, scale=0.86)
