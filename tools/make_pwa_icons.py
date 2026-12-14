# -*- coding: utf-8 -*-
"""App icons for the PWA (manifest + apple-touch-icon) drawn from the Datmínek sprite.
Run: python tools/make_pwa_icons.py  -> assets/icons/app-192.png, app-512.png (CC0)
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "icons")
CREAM = (243, 226, 195, 255)
CREAM2 = (234, 214, 178, 255)
INK = (58, 47, 40, 255)

base = Image.new("RGBA", (64, 64), CREAM)
px = base.load()
for y in range(64):
    for x in range(64):
        if ((x // 8) + (y // 8)) % 2 == 0:
            px[x, y] = CREAM2
sprite = Image.open(os.path.join(ROOT, "assets", "sprites", "datminek1.png")).convert("RGBA")
base.alpha_composite(sprite, (0, 0))
# ink border (2 logical px) so the icon reads like the game UI
for i in range(64):
    for b in range(2):
        px[i, b] = INK
        px[i, 63 - b] = INK
        px[b, i] = INK
        px[63 - b, i] = INK

for size, scale in ((192, 3), (512, 8)):
    base.resize((size, size), Image.NEAREST).save(os.path.join(OUT, "app-%d.png" % size))
print("app icons written: 192, 512")
