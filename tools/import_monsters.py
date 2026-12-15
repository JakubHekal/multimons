# -*- coding: utf-8 -*-
"""Import CC0 creature sprites from "50+ Monsters Pack 2D" by isaiah658 (OpenGameArt).
Source: https://opengameart.org/content/50-monsters-pack-2d (CC0 1.0).
Usage: python tools/import_monsters.py <path-to-50_monsters_pack_2d_version_1.0.zip>

Writes 64x64 PNGs to assets/sprites/: one front sprite per creature id + starter
evolution line (front + back view for the battle player side) + unknown silhouette.
"""
import io
import os
import sys
import zipfile

from PIL import Image, ImageDraw
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "sprites")
os.makedirs(OUT, exist_ok=True)

# creature id -> monster number in the pack. Opponents are picked to fit the animal/thing in the
# Czech pun (korelačka ~ coral, z-skorec ~ starling, mantova ~ manta, pé-cé-páv ~ peacock, umapuma ~ puma,
# boxcox ~ boxy golem, NaNdu ~ ghost of missing data, shlukosaur ~ dino, eigenbýk ~ bull, faktorožec ~ antlers,
# t-SNEžka ~ snowflake, multivaran ~ monitor lizard). The Datmínek starter line stays untouched.
MAP = {
    "korelacka": 4,     # pink coral sprout — korálka (coral bead)
    "standardak": 51,   # brown bird — skorec (starling)
    "manovalek": 49,    # white manta ray — manta
    "pcardo": 39,       # crested violet bird — páv (peacock)
    "kmeansk": 8,       # many-eyed green cluster — shluk / k-means
    "umapetak": 48,     # orange striped feline — puma
    "transformon": 41,  # boxy stone golem — Box-Cox
    "nulohlav": 22,     # white ghost — NaN / missing values
    "shlukosaur": 5,    # long-neck dinosaur — shlukosaur
    "eigenvalor": 43,   # brown bull — eigenbýk
    "faktorak": 54,     # orange antlered beast — faktorožec (antlers)
    "tsnezka": 25,      # dark snowflake — sněžka
    "multivarion": 44,  # teal monitor-lizard dinosaur — varan
    "datminek1": 17,    # starter line: green family, growing size (keep as is)
    "datminek2": 7,
    "datminek3": 50,
    "datminek4": 55,
}
STARTERS = ["datminek1", "datminek2", "datminek3", "datminek4"]


def find(names, num, view):
    suffix = "Monster #%d %s Normal Color Palette.png" % (num, view)
    hits = [n for n in names if n.endswith(suffix)]
    if not hits:
        raise SystemExit("missing sprite: " + suffix)
    return hits[0]


def main():
    if len(sys.argv) < 2:
        raise SystemExit("usage: python tools/import_monsters.py <pack.zip>")
    z = zipfile.ZipFile(sys.argv[1])
    names = z.namelist()
    for cid, num in MAP.items():
        im = Image.open(io.BytesIO(z.read(find(names, num, "Front")))).convert("RGBA")
        im.save(os.path.join(OUT, cid + ".png"))
        print("ok", cid)
    for cid in STARTERS:
        im = Image.open(io.BytesIO(z.read(find(names, MAP[cid], "Back")))).convert("RGBA")
        im.save(os.path.join(OUT, "back_" + cid + ".png"))
        print("ok back_" + cid)
    # unknown.png: dark silhouette of starter final form with a pixel "?"
    src = Image.open(os.path.join(OUT, "datminek4.png")).convert("RGBA")
    a = np.array(src)
    mask = a[:, :, 3] > 128
    out = np.zeros_like(a)
    out[mask] = (58, 47, 40, 255)
    img = Image.fromarray(out)
    qm = ["..###..", ".#...#.", ".....#.", "....#..", "...#...", "...#...", ".......", "...#..."]
    ox, oy = 25, 22
    for y, row in enumerate(qm):
        for x, ch in enumerate(row):
            if ch == "#":
                for dy in range(2):
                    for dx in range(2):
                        img.putpixel((ox + x * 2 + dx, oy + y * 2 + dy), (249, 226, 138, 255))
    img.save(os.path.join(OUT, "unknown.png"))
    print("ok unknown")


if __name__ == "__main__":
    main()
