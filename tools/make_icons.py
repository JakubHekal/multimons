# -*- coding: utf-8 -*-
"""16x16 pixel UI icons (hand-drawn ASCII pixel maps, ink outline, flat 2-tone shading).
Run: python tools/make_icons.py  -> assets/icons/*.png  (CC0)
Palette: k ink, w paper, W white, y gold, o amber, r coral, R coral-dark,
         t teal, T teal-dark, g green, G green-dark, p plum, P plum-dark,
         b blue, B blue-dark, s light gray, d gray, . transparent
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "icons")
os.makedirs(OUT, exist_ok=True)

PAL = {
    "k": (58, 47, 40), "w": (255, 246, 224), "W": (255, 255, 255),
    "y": (242, 193, 78), "o": (201, 138, 43),
    "r": (232, 131, 111), "R": (184, 90, 72),
    "t": (79, 167, 155), "T": (47, 107, 99),
    "g": (122, 168, 96), "G": (78, 122, 58),
    "p": (139, 107, 177), "P": (94, 69, 133),
    "b": (109, 158, 201), "B": (63, 106, 150),
    "s": (185, 168, 148), "d": (124, 106, 88),
}

ICONS = {
    "book": [
        "................",
        "..kkkkkkkkkkkk..",
        ".kTTTTTTTTTTTTk.",
        ".kTtttttttttTtk.",
        ".kTtwwwwwwwwtTk.",
        ".kTtwkkkkkkwtTk.",
        ".kTtwwwwwwwwtTk.",
        ".kTtwkkkkkkwtTk.",
        ".kTtwwwwwwwwtTk.",
        ".kTtwkkkkkkwtTk.",
        ".kTtwwwwwwwwtTk.",
        ".kTtwkkkkkkwtTk.",
        ".kTtwwwwwwwwtTk.",
        ".kTTTTTTTTTTTTk.",
        "..kkkkkkkkkkkk..",
        "................",
    ],
    "brain": [
        "................",
        "....kkk..kkk....",
        "...krrrkkrrrk...",
        "..krrrrrrrrrrk..",
        ".krrRrrrrrrrrrk.",
        ".krRRrrkkrrrrrk.",
        "krrRrrkrrkrrrrrk",
        "krrRrrkrrkrrrrrk",
        "krrrrrkrrkrrrrrk",
        ".krrrrkrrkrrrrk.",
        ".krrrrrkrrrrrrk.",
        "..krrrrkkrrrrk..",
        "...krrrrrrrrk...",
        "....kkrrrrkk....",
        "......kkkk......",
        "................",
    ],
    "bulb": [
        "......kkkk......",
        "....kkyyyykk....",
        "...kyyWWyyyyk...",
        "..kyyWWyyyyyyk..",
        "..kyyWyyyyyyyk..",
        ".kyyyyyyyyyyyyk.",
        ".kyyyyyyyyyyyyk.",
        ".kyyyyyyyyyyyyk.",
        "..kyyyyyyyyyyk..",
        "...kyyyyyyyyk...",
        "....kkyyyykk....",
        ".....kddddk.....",
        ".....kdsddk.....",
        ".....kddddk.....",
        "......kkkk......",
        "................",
    ],
    "trophy": [
        "..kkkkkkkkkkkk..",
        ".kkyyyyyyyyyykk.",
        "kkykyyyyyyyykykk",
        "kykyyyWWyyyyykyk",
        "kykyyyWWyyyyykyk",
        "kykyyyyyyyyyykyk",
        ".kkyyyyyyyyyykk.",
        "..kkkyyyyyykkk..",
        "...kkyyyyyykk...",
        ".....kkyykk.....",
        "......kyyk......",
        "......kyyk......",
        ".....kkyykk.....",
        "...kkssssssskk..",
        "..kkddddddddddk.",
        "..kkkkkkkkkkkk..",
    ],
    "badge": [
        "................",
        "..kkk......kkk..",
        "..kppk....kppk..",
        "..kppk....kppk..",
        "...kppk..kppk...",
        "...kppkkkkppk...",
        "....kkkyykkk....",
        "..kkyyyyyyyykk..",
        ".kyyyWWyyyyyyyk.",
        "kyyyyWWyyyyyyyok",
        "kyyyyyyyyyyyyook",
        "kyyyyoyyyyoyyok.",
        ".kyyoyyyyyoyyk..",
        "..kkyyyyyyyykk..",
        "....kkkkkkkk....",
        "................",
    ],
    "lock": [
        "......kkkk......",
        "....kkyyyykk....",
        "...kyykkkkyyk...",
        "..kyyk....kyyk..",
        "..kyk......kyk..",
        "..kyk......kyk..",
        ".kkkkkkkkkkkkkk.",
        ".kkyyyyyyyyyykk.",
        ".kyyyyyyyyyyyyk.",
        ".kyyoooyyoooyyk.",
        ".kyyyoooyoooyyk.",
        ".kyyyyoooyyyyok.",
        ".kyyyyyooyyyyok.",
        ".kyyyyyyyyyyyok.",
        ".kkkkkkkkkkkkkk.",
        "................",
    ],
    "check": [
        "................",
        "............kk..",
        "...........kggk.",
        "..........kgggk.",
        ".........kgggk..",
        "..kk....kgggk...",
        ".kggk..kgggk....",
        ".kgggkkgggk.....",
        "..kggggggk......",
        "...kggggk.......",
        "....kggk........",
        ".....kk.........",
        "................",
        "................",
        "................",
        "................",
    ],
    "cross": [
        "................",
        "..kkk......kkk..",
        ".krrrk....krrrk.",
        ".krrrrk..krrrrk.",
        "..krrrrkkrrrrk..",
        "...krrrrrrrrk...",
        "....krrrrrrk....",
        ".....krrrrk.....",
        ".....krrrrk.....",
        "....krrrrrrk....",
        "...krrrrrrrrk...",
        "..krrrrkkrrrrk..",
        ".krrrrk..krrrrk.",
        ".krrrk....krrrk.",
        "..kkk......kkk..",
        "................",
    ],
    "speech": [
        "................",
        "..kkkkkkkkkkkk..",
        ".kwwwwwwwwwwwwk.",
        "kwwwwwwwwwwwwwwk",
        "kwkkkwwkkkwwkkwk",
        "kwkkkwwkkkwwkkwk",
        "kwwwwwwwwwwwwwwk",
        "kwwwwwwwwwwwwwwk",
        "kwkkkwwkkkwwkkwk",
        "kwkkkwwkkkwwkkwk",
        "kwwwwwwwwwwwwwwk",
        ".kwwwwwwwwwwwwk.",
        "..kkkkwwkkkkkk..",
        "....kwwk........",
        "...kwwk.........",
        "...kkk..........",
    ],
    "sleep": [
        "................",
        ".kkkkkkkkkk.....",
        ".kppppppppk.....",
        "......kppk......",
        ".....kppk.......",
        "....kppk........",
        "...kppk.........",
        "..kppk..........",
        "..kpppppppk..kk.",
        "..kkkkkkkkk.kppk",
        "...........kppk.",
        "..........kppk..",
        ".........kppk...",
        "........kpppppk.",
        "........kkkkkkk.",
        "................",
    ],
    "sparkle": [
        ".......kk.......",
        "......kyyk......",
        "......kyyk......",
        ".....kyyyyk.....",
        "....kyyWWyyk....",
        "..kkyyyWWyyykk..",
        ".kyyyyyWWyyyyyk.",
        ".kyyyyyyyyyyyyk.",
        "..kkyyyyyyyykk..",
        "....kyyyyook....",
        ".....kyyook.....",
        "......kyook.....",
        "......kyok......",
        ".......kk.......",
        "................",
        "................",
    ],
    "star": [
        ".......kk.......",
        "......kyyk......",
        "......kyyk......",
        ".....kyyyyk.....",
        "kkkkkyyyyyykkkkk",
        "kyyyyyyyyyyyyyyk",
        ".kyyyyyyyyyyyyk.",
        "..kyyyyyyyyyyk..",
        "...kyyyyyyyyk...",
        "...kyyykkyyyk...",
        "..kyyyk..kyyyk..",
        "..kyyk....kyyk..",
        ".kyyk......kyyk.",
        ".kyk........kyk.",
        ".kk..........kk.",
        "................",
    ],
    "trash": [
        "................",
        ".....kkkkkk.....",
        "....kkssssskk...",
        "..kkkkkkkkkkkk..",
        ".kddddddddddddk.",
        "..kkkkkkkkkkkk..",
        "..kdkdkdkdkdkk..",
        "..kdsdkdsdkdsk..",
        "..kdsdkdsdkdsk..",
        "..kdsdkdsdkdsk..",
        "..kdsdkdsdkdsk..",
        "..kdsdkdsdkdsk..",
        "..kdsdkdsdkdsk..",
        "...kkkkkkkkkk...",
        "................",
        "................",
    ],
    "weak": [
        "................",
        ".......kk.......",
        "......krrk......",
        "......krrk......",
        ".....krrrrk.....",
        ".....krrrrk.....",
        "....krrWWrrk....",
        "....krrWWrrk....",
        "....krrrrrrk....",
        "....krrrrrrk....",
        ".....krrrrk.....",
        ".....krrrrk.....",
        "......krrk......",
        "......krrk......",
        ".......kk.......",
        "................",
    ],
    "sound_on": [
        "................",
        ".......kk.......",
        "......kwwk......",
        ".....kwwwk...t..",
        "....kwwwwk..t.t.",
        ".kkkkwwwwk...t.t",
        "kwwwwwwwwk.t..t.",
        "kwwwwwwwwk.t..t.",
        "kwwwwwwwwk.t..t.",
        "kwwwwwwwwk.t..t.",
        ".kkkkwwwwk...t.t",
        "....kwwwwk..t.t.",
        ".....kwwwk...t..",
        "......kwwk......",
        ".......kk.......",
        "................",
    ],
    "sound_off": [
        "................",
        ".......kk.......",
        "......kwwk......",
        ".....kwwwk......",
        "....kwwwwk.r..r.",
        ".kkkkwwwwk.rr.r.",
        "kwwwwwwwwk..rr..",
        "kwwwwwwwwk..rr..",
        "kwwwwwwwwk..rr..",
        "kwwwwwwwwk.rr.r.",
        ".kkkkwwwwk.r..r.",
        "....kwwwwk......",
        ".....kwwwk......",
        "......kwwk......",
        ".......kk.......",
        "................",
    ],
}

for name, rows in ICONS.items():
    assert len(rows) == 16 and all(len(r) == 16 for r in rows), name
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    px = im.load()
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != ".":
                px[x, y] = PAL[ch] + (255,)
    im.save(os.path.join(OUT, name + ".png"))


# ---- shape-drawn icons (PIL primitives + 1px ink outline around the whole silhouette) ----
from PIL import ImageDraw

INK = PAL["k"] + (255,)


def outline_rgba(im):
    """Add a 1px ink outline around every opaque pixel (outside the silhouette)."""
    w, h = im.size
    src = im.load()
    mask = [[src[x, y][3] > 0 for x in range(w)] for y in range(h)]
    out = im.copy()
    dst = out.load()
    for y in range(h):
        for x in range(w):
            if mask[y][x]:
                continue
            near = False
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and mask[ny][nx]:
                        near = True
            if near:
                dst[x, y] = INK
    return out


def star_points(cx, cy, r_out, r_in, n=5, rot=-90):
    import math
    pts = []
    for i in range(n * 2):
        r = r_out if i % 2 == 0 else r_in
        a = math.radians(rot + i * 180 / n)
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def draw_badge():
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # ribbon tails (plum, darker inner edge)
    d.polygon([(1.5, 0.5), (5, 0.5), (7.5, 6), (4.5, 6.5)], fill=PAL["p"] + (255,))
    d.polygon([(14.5, 0.5), (11, 0.5), (8.5, 6), (11.5, 6.5)], fill=PAL["p"] + (255,))
    d.line([(3.5, 1), (6, 5.5)], fill=PAL["P"] + (255,), width=1)
    d.line([(12.5, 1), (10, 5.5)], fill=PAL["P"] + (255,), width=1)
    # gold disc
    d.ellipse((1, 4, 14, 15), fill=PAL["y"] + (255,))
    d.arc((2, 5, 13, 14), 20, 110, fill=PAL["o"] + (255,), width=1)
    # white star
    d.polygon(star_points(7.5, 9.6, 4.4, 1.9), fill=PAL["w"] + (255,))
    return outline_rgba(im)


def draw_weak():
    import math
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    coral = PAL["r"] + (255,)
    dark = PAL["R"] + (255,)
    d.ellipse((1.2, 1.2, 8.2, 8.2), fill=coral)
    d.ellipse((7.8, 1.2, 14.8, 8.2), fill=coral)
    d.polygon([(1.6, 6.2), (14.4, 6.2), (8.0, 14.6)], fill=coral)
    # right-side shade
    d.polygon([(11.5, 7.6), (14.2, 6.2), (8.0, 14.6)], fill=dark)
    # zigzag crack in paper colour
    d.line([(8, 2), (6, 6), (9, 8), (6, 11), (8, 13)], fill=PAL["w"] + (255,), width=1)
    return outline_rgba(im)


def draw_speech():
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    paper = PAL["w"] + (255,)
    # bubble body with cut corners (pixel-rounded)
    d.rectangle((1, 1, 14, 10), fill=paper)
    d.rectangle((0, 3, 15, 8), fill=paper)
    # tail
    d.polygon([(3, 10), (8, 10), (3, 14)], fill=paper)
    # three ink dots (2x2)
    for dx in (3, 7, 11):
        d.rectangle((dx, 5, dx + 1, 6), fill=INK)
    return outline_rgba(im)


def draw_lock():
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    gold = PAL["y"] + (255,)
    # shackle (ink)
    d.arc((4, 1, 11, 9), 180, 360, fill=INK, width=2)
    d.rectangle((3, 5, 5, 9), fill=INK)
    d.rectangle((10, 5, 12, 9), fill=INK)
    # body
    d.rectangle((1, 7, 14, 14), fill=gold)
    d.rectangle((2, 8, 13, 13), fill=gold)
    d.line([(2, 13), (13, 13)], fill=PAL["o"] + (255,), width=1)
    # keyhole
    d.rectangle((7, 9, 8, 10), fill=INK)
    d.rectangle((7, 10, 8, 12), fill=INK)
    return outline_rgba(im)


def draw_brain():
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    coral = PAL["r"] + (255,)
    dark = PAL["R"] + (255,)
    # two cerebral hemispheres + cerebellum bump
    d.ellipse((0.5, 0.5, 8.5, 12.5), fill=coral)
    d.ellipse((6.5, 0.5, 14.5, 12.5), fill=coral)
    d.ellipse((4.5, 9.5, 10.5, 14.5), fill=coral)
    # central fissure and cortex folds (darker coral)
    d.line([(7.5, 2), (7.5, 10)], fill=dark, width=1)
    d.line([(3, 3), (4, 4), (3, 5), (4, 6)], fill=dark, width=1)
    d.line([(5, 7), (4, 8), (5, 9)], fill=dark, width=1)
    d.line([(12, 3), (11, 4), (12, 5), (11, 6)], fill=dark, width=1)
    d.line([(10, 7), (11, 8), (10, 9)], fill=dark, width=1)
    d.line([(6, 11), (7, 12), (8, 11)], fill=dark, width=1)
    return outline_rgba(im)


SHAPED = {"badge": draw_badge, "weak": draw_weak, "speech": draw_speech, "lock": draw_lock, "brain": draw_brain}
for name, fn in SHAPED.items():
    fn().save(os.path.join(OUT, name + ".png"))

print("icons:", len(ICONS), "->", OUT)
