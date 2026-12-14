# MULTIMONS - procedural pixel-art map of Brno + landmark icons (CC0, own work).
# Run: python tools/make_map.py  -> assets/map/brno_map.png + <place>.png icons
import os, math, random
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "map")
os.makedirs(OUT, exist_ok=True)

INK = (58, 47, 40, 255)

def C(hexstr, a=255):
    hexstr = hexstr.lstrip("#")
    return (int(hexstr[0:2], 16), int(hexstr[2:4], 16), int(hexstr[4:6], 16), a)

def up(img, s):
    return img.resize((img.width * s, img.height * s), Image.NEAREST)

def outline(img, ink=INK):
    """1px ink outline around every opaque region (outside + enclosed holes)."""
    w, h = img.size
    src = img.copy()
    sp = src.load(); px = img.load()
    for y in range(h):
        for x in range(w):
            if sp[x, y][3] == 0:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and sp[nx, ny][3] > 0:
                        px[x, y] = ink
                        break
    return img

# ---------------------------------------------------------------- map
MW, MH = 180, 200
MAP_SCALE = 3

def chaikin(pts, it=2):
    for _ in range(it):
        out = [pts[0]]
        for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
            out.append((x1 * 0.75 + x2 * 0.25, y1 * 0.75 + y2 * 0.25))
            out.append((x1 * 0.25 + x2 * 0.75, y1 * 0.25 + y2 * 0.75))
        out.append(pts[-1])
        pts = out
    return pts

def thick_line(d, pts, col, w):
    r = w / 2.0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        d.line([(x1, y1), (x2, y2)], fill=col, width=w)
    for (x, y) in pts:
        d.ellipse([x - r, y - r, x + r, y + r], fill=col)

def tree(d, x, y, r=3, col="#6fa060", hi="#8cc47a"):
    d.ellipse([x - r, y - r, x + r, y + r], fill=C(col))
    d.ellipse([x - r + 1, y - r, x - 1, y - 1], fill=C(hi))
    d.rectangle([x - 0.5, y + r - 1, x + 0.5, y + r + 2], fill=C("#8a6a4a"))

def house(d, x, y, roof="#d9826a", w=6, h=5):
    d.rectangle([x, y + 2, x + w, y + h + 2], fill=C("#f3e4c4"))
    d.polygon([(x - 1, y + 2), (x + w + 1, y + 2), (x + w / 2, y - 2)], fill=C(roof))
    d.point((x + w / 2, y + 4), fill=C("#7a6a58"))

def make_map():
    img = Image.new("RGBA", (MW, MH), C("#cfe3ae"))
    d = ImageDraw.Draw(img)
    rnd = random.Random(7)

    # field quilt: big soft tone patches
    for (x, y, w, h, col) in [
        (0, 30, 40, 34, "#c8dda6"), (0, 162, 46, 38, "#c8dda6"),
        (132, 0, 48, 40, "#c8dda6"), (138, 140, 42, 60, "#c8dda6"),
        (60, 0, 62, 30, "#d8e9bd"), (96, 150, 36, 50, "#d8e9bd"),
        (58, 138, 40, 24, "#c8dda6"),
    ]:
        d.rectangle([x, y, x + w, y + h], fill=C(col))

    # grass tufts
    for _ in range(240):
        x = rnd.randint(2, MW - 3); y = rnd.randint(2, MH - 3)
        d.point((x, y), fill=C("#b6d192")); d.point((x + 1, y + 1), fill=C("#b6d192"))

    # forests on outskirts
    for (fx, fy, n, rad) in [(14, 62, 7, 11), (160, 14, 6, 10), (156, 178, 8, 13), (16, 186, 6, 9), (86, 18, 5, 7), (168, 104, 6, 9), (30, 86, 4, 6)]:
        for _ in range(n):
            a = rnd.random() * math.tau; r = rnd.random() * rad
            x = fx + math.cos(a) * r * 1.3; y = fy + math.sin(a) * r * 0.8
            tree(d, round(x), round(y), rnd.choice((3, 4, 4, 5)))

    # parks
    for (px, py, rw, rh) in [(106, 54, 16, 9), (48, 108, 12, 8), (30, 160, 12, 6), (66, 138, 9, 6)]:
        d.ellipse([px - rw, py - rh, px + rw, py + rh], fill=C("#a9d48c"))
    for (px, py) in [(100, 52), (112, 56), (106, 50), (110, 52), (44, 106), (52, 112), (34, 160), (68, 136)]:
        tree(d, px, py, 3)

    # Brno centre cobbled ground
    d.rounded_rectangle([66, 72, 136, 132], radius=10, fill=C("#e7d7b3"))
    for _ in range(120):
        x = rnd.randint(68, 134); y = rnd.randint(74, 130)
        d.point((x, y), fill=C("#d9c69c"))

    # houses in centre + near FEKT / Tugendhat
    roofcols = ["#d9826a", "#b86a55", "#4fa79b", "#c98a4b", "#8b6bb1", "#b86a55", "#d9826a"]
    for _ in range(34):
        x = rnd.randint(70, 130); y = rnd.randint(76, 124)
        house(d, x, y, rnd.choice(roofcols))
    for (hx, hy) in [(40, 60), (64, 42), (46, 40), (132, 58), (150, 54), (154, 78), (126, 136), (112, 140), (58, 142), (38, 132)]:
        house(d, hx, hy, rnd.choice(roofcols))

    # rivers: Svratka (west) + Svitava (east)
    svratka = chaikin([(32, 26), (40, 46), (35, 68), (28, 96), (32, 120), (42, 146), (48, 172), (50, 204)], 3)
    svitava = chaikin([(128, -4), (122, 30), (117, 60), (124, 92), (131, 124), (127, 160), (124, 204)], 3)
    for pts in (svratka, svitava):
        thick_line(d, pts, C("#6ea6bb"), 7)
        thick_line(d, pts, C("#86c5d9"), 5)
    # water sparkle
    for pts in (svratka, svitava):
        for i in range(3, len(pts) - 2, 5):
            x, y = pts[i]
            d.point((round(x) - 1, round(y)), fill=C("#b5e0ec"))

    # Brno reservoir (lake at north-west)
    d.ellipse([6, 8, 40, 28], fill=C("#6ea6bb"))
    d.ellipse([8, 10, 38, 26], fill=C("#86c5d9"))
    d.ellipse([16, 14, 28, 20], fill=C("#9fd3e3"))
    d.line([(35, 16), (39, 27)], fill=C("#cfc4b4"), width=2)  # dam

    # roads (edge then fill)
    roads = [
        [(86, 100), (93, 86), (97, 82), (94, 72), (72, 70)],
        [(97, 82), (108, 80), (118, 84)],
        [(118, 84), (122, 100), (120, 122)],
        [(97, 82), (100, 64), (108, 50)],
        [(108, 50), (128, 56), (146, 68)],
        [(72, 70), (62, 60), (54, 52)],
        [(54, 52), (42, 40), (33, 28)],
        [(86, 100), (84, 104), (66, 106), (46, 110)],
        [(86, 100), (102, 114), (120, 122)],
        [(84, 104), (74, 118), (66, 134)],
        [(66, 134), (48, 146), (30, 152)],
        [(108, 50), (118, 44)],
        [(128, 56), (134, 44)],
        [(46, 110), (58, 130), (66, 134)],
    ]
    for pts in roads:
        thick_line(d, pts, C("#d8be8a"), 6)
    for pts in roads:
        thick_line(d, pts, C("#f8e8bf"), 4)

    # bridges where roads cross rivers
    for (bx, by) in [(121, 55), (43, 146)]:
        d.rectangle([bx - 5, by - 4, bx + 5, by + 4], fill=C("#8a6a4a"))
        d.rectangle([bx - 5, by - 3, bx + 5, by - 2], fill=C("#b08a62"))
        d.rectangle([bx - 5, by + 2, bx + 5, by + 3], fill=C("#b08a62"))

    # a few trees inside centre-less spots
    for (tx, ty) in [(72, 92), (70, 96), (62, 92), (140, 92), (138, 112), (146, 112), (92, 140), (86, 146)]:
        tree(d, tx, ty, 3)

    # saved at 180x200 logical pixels (1:1 pixel art; game scales it with image-rendering: pixelated)
    img.save(os.path.join(OUT, "brno_map.png"))

# ---------------------------------------------------------------- icons (32x32 logical, saved 64x64)
S = 32

def new():
    return Image.new("RGBA", (S, S), (0, 0, 0, 0))

def D(img):
    return ImageDraw.Draw(img)

def poly(d, pts, col):
    d.polygon(pts, fill=C(col))

def rect(d, x0, y0, x1, y1, col):
    d.rectangle([x0, y0, x1, y1], fill=C(col))

def ell(d, x0, y0, x1, y1, col):
    d.ellipse([x0, y0, x1, y1], fill=C(col))

def icon_orloj():
    im = new(); d = D(im)
    # stepped base
    rect(d, 6, 26, 25, 29, "#4a4038"); rect(d, 6, 26, 25, 26, "#6a5c50")
    rect(d, 8, 24, 23, 26, "#5f544c")
    # black tapered obelisk with light edge
    poly(d, [(11, 24), (20, 24), (17, 8), (14, 8)], "#302a2e")
    poly(d, [(11, 24), (13, 24), (15, 8), (14, 8)], "#4a4248")
    d.point((12, 21), fill=C("#665c66")); d.point((13, 17), fill=C("#665c66")); d.point((13, 13), fill=C("#665c66"))
    # gold clock dial
    ell(d, 9, 4, 23, 18, "#d9a441"); ell(d, 10, 5, 22, 17, "#f3d27a")
    ell(d, 11, 6, 21, 16, "#302a2e")
    for (x, y) in [(16, 6), (16, 15), (11, 10), (20, 10), (12, 7), (19, 7), (12, 14), (19, 14)]:
        d.point((x, y), fill=C("#d9a441"))
    d.line([(16, 11), (16, 8)], fill=C("#ffd24a"), width=1)
    d.line([(16, 11), (19, 12)], fill=C("#ffd24a"), width=1)
    rect(d, 15, 10, 16, 11, "#ffd24a")
    # finial
    rect(d, 15, 2, 16, 4, "#d9a441")
    return im

def icon_spilberk():
    im = new(); d = D(im)
    ell(d, 3, 24, 29, 36, "#9cc48a"); ell(d, 7, 25, 21, 31, "#b5d6a0")
    # palace wall + crenels
    rect(d, 5, 16, 20, 27, "#e0c9a4"); rect(d, 5, 16, 20, 17, "#c4a97f")
    for x in (5, 9, 13, 17):
        rect(d, x, 13, x + 2, 16, "#e0c9a4")
    # windows slits
    for x in (8, 15):
        ell(d, x - 1, 19, x + 1, 22, "#4a4038"); rect(d, x - 1, 21, x + 1, 23, "#4a4038")
    # big tower
    rect(d, 19, 9, 27, 27, "#ead3ac"); rect(d, 26, 9, 27, 27, "#c4a97f")
    for x in (19, 23, 26):
        rect(d, x, 6, x + 2, 9, "#ead3ac")
    ell(d, 21, 12, 24, 16, "#4a4038"); rect(d, 21, 14, 24, 17, "#4a4038")
    rect(d, 22, 20, 24, 22, "#4a4038")
    # gate with portcullis
    ell(d, 9, 19, 15, 26, "#3a2f28"); rect(d, 9, 22, 15, 27, "#3a2f28")
    d.line([(11, 22), (11, 27)], fill=C("#7a6a58"), width=1)
    d.line([(13, 22), (13, 27)], fill=C("#7a6a58"), width=1)
    d.line([(9, 23), (15, 23)], fill=C("#7a6a58"), width=1)
    # brick hints
    for x in (6, 12, 18):
        d.point((x, 20), fill=C("#c4a97f")); d.point((x + 2, 24), fill=C("#c4a97f"))
    # flag
    rect(d, 27, 2, 28, 6, "#3a2f28"); poly(d, [(28, 2), (31, 3), (28, 5)], "#e8836f")
    return im

def icon_petrov():
    im = new(); d = D(im)
    # nave
    rect(d, 5, 17, 27, 29, "#e0cfae"); rect(d, 5, 27, 27, 29, "#c4a97f")
    poly(d, [(9, 17), (23, 17), (16, 10)], "#5f9a8a")
    poly(d, [(9, 17), (12, 17), (16, 12)], "#7fc0ab")
    # towers
    rect(d, 5, 12, 11, 29, "#e6d5b6"); rect(d, 10, 12, 11, 29, "#cbb692")
    rect(d, 21, 12, 27, 29, "#e6d5b6"); rect(d, 26, 12, 27, 29, "#cbb692")
    # spires
    poly(d, [(5, 12), (11, 12), (8, 3)], "#5f9a8a")
    poly(d, [(5, 12), (7, 12), (8, 6)], "#7fc0ab")
    poly(d, [(21, 12), (27, 12), (24, 3)], "#5f9a8a")
    poly(d, [(21, 12), (23, 12), (24, 6)], "#7fc0ab")
    # crosses
    rect(d, 8, 1, 8, 3, "#ffd24a"); rect(d, 7, 2, 9, 2, "#ffd24a")
    rect(d, 24, 1, 24, 3, "#ffd24a"); rect(d, 23, 2, 25, 2, "#ffd24a")
    # tower windows
    for x in (7, 23):
        ell(d, x, 14, x + 2, 17, "#4a4038"); rect(d, x, 15, x + 2, 20, "#4a4038")
        rect(d, x, 23, x + 2, 25, "#4a4038")
    # rose window
    ell(d, 13, 12, 19, 18, "#4a4038"); ell(d, 15, 14, 17, 16, "#d9a441")
    # portal
    ell(d, 12, 21, 20, 28, "#3a2f28"); rect(d, 12, 24, 20, 29, "#3a2f28")
    d.line([(16, 23), (16, 29)], fill=C("#5f544c"), width=1)
    return im

def icon_fekt():
    im = new(); d = D(im)
    # main hall
    rect(d, 5, 14, 27, 28, "#8fb3d1"); rect(d, 5, 27, 27, 28, "#5f86a8")
    # side wing
    rect(d, 5, 17, 10, 28, "#6f97b8")
    # roof slab
    rect(d, 3, 11, 29, 14, "#4f7fa8"); rect(d, 3, 11, 29, 12, "#7fa8cc")
    # windows
    for x in (12, 16, 20):
        for y in (17, 22):
            rect(d, x, y, x + 2, y + 2, "#e8f4fb")
    for y in (20, 24):
        rect(d, 6, y, 8, y + 1, "#e8f4fb")
    # entrance + gold sign
    rect(d, 21, 15, 26, 18, "#ffd24a"); rect(d, 22, 16, 25, 17, "#3a2f28")
    rect(d, 9, 22, 14, 28, "#3a2f28"); rect(d, 10, 23, 13, 24, "#d9a441")
    # antenna + flag
    rect(d, 15, 5, 16, 11, "#3a2f28"); poly(d, [(17, 5), (23, 7), (17, 9)], "#e8836f")
    # satellite dish
    ell(d, 25, 6, 30, 11, "#fff6e0"); rect(d, 27, 10, 28, 12, "#3a2f28")
    return im

def icon_tugendhat():
    im = new(); d = D(im)
    ell(d, 3, 25, 29, 36, "#9cc48a"); ell(d, 7, 26, 21, 32, "#b5d6a0")
    # garden tree
    ell(d, 24, 10, 31, 17, "#6fa85e"); ell(d, 25, 11, 28, 14, "#8cc47a")
    rect(d, 27, 17, 28, 24, "#8a6a4a")
    # stilts
    for x in (8, 15, 22):
        rect(d, x, 24, x + 1, 30, "#8a7a68")
    # lower living floor + glazing
    rect(d, 5, 20, 26, 25, "#f3ead6"); rect(d, 7, 21, 24, 24, "#9cc9d9")
    for x in (11, 15, 19):
        d.line([(x, 21), (x, 24)], fill=C("#3a2f28"), width=1)
    rect(d, 8, 21, 10, 21, "#d9eef5")
    # upper floor
    rect(d, 8, 16, 24, 20, "#fffaf0"); rect(d, 8, 19, 24, 20, "#d9cbb2")
    rect(d, 10, 17, 22, 18, "#c9dbe4")
    # roof slab
    rect(d, 3, 14, 29, 16, "#fff6e0"); rect(d, 3, 16, 29, 17, "#c9b89c")
    d.line([(3, 16), (29, 16)], fill=C("#7a6a58"), width=1)
    # paving
    rect(d, 5, 29, 25, 30, "#cfc4b4")
    return im

def icon_radnice():
    im = new(); d = D(im)
    # side wing
    rect(d, 5, 18, 27, 29, "#d9c19a"); rect(d, 5, 18, 27, 19, "#bfa67f")
    rect(d, 5, 15, 27, 18, "#b86a55"); rect(d, 5, 15, 27, 16, "#d98a72")
    for x in (7, 11, 22, 25):
        ell(d, x, 21, x + 2, 24, "#4a4038"); rect(d, x, 23, x + 2, 26, "#4a4038")
    # tower
    rect(d, 12, 8, 21, 29, "#e3cda6"); rect(d, 20, 8, 21, 29, "#c4a97f")
    poly(d, [(11, 8), (22, 8), (16.5, 2)], "#d9826a")
    poly(d, [(11, 8), (15, 8), (16.5, 4), (16, 3)], "#f0a48c")
    # clock
    ell(d, 12, 10, 21, 19, "#d9a441"); ell(d, 13, 11, 20, 18, "#fff6e0")
    d.line([(16, 14), (16, 12)], fill=C("#3a2f28"), width=1)
    d.line([(16, 14), (18, 15)], fill=C("#3a2f28"), width=1)
    rect(d, 16, 14, 16, 14, "#3a2f28")
    # gate
    ell(d, 13, 22, 20, 29, "#3a2f28"); rect(d, 13, 25, 20, 29, "#3a2f28")
    d.line([(15, 25), (15, 29)], fill=C("#7a6a58"), width=1)
    d.line([(17, 25), (17, 29)], fill=C("#7a6a58"), width=1)
    # the famous "dragon" (crocodile) hanging on the corner
    rect(d, 23, 20, 26, 21, "#5f9a52"); rect(d, 25, 21, 28, 22, "#5f9a52")
    rect(d, 24, 22, 26, 23, "#5f9a52"); rect(d, 26, 19, 27, 20, "#5f9a52")
    d.point((26, 20), fill=C("#ffd24a"))
    return im

def icon_joszt():
    im = new(); d = D(im)
    rect(d, 6, 27, 26, 30, "#b9ad9e"); rect(d, 9, 24, 23, 27, "#cfc4b4"); rect(d, 9, 24, 23, 24, "#e6dccd")
    # tail
    poly(d, [(6, 14), (8, 14), (7, 21), (5, 23), (5, 17)], "#5f6b4e")
    # legs
    for x in (9, 12, 17):
        rect(d, x, 20, x + 1, 25, "#6b7854")
    rect(d, 20, 20, 21, 24, "#6b7854")
    # body + chest
    ell(d, 8, 13, 21, 22, "#7c8a62"); ell(d, 10, 14, 18, 18, "#8d9b72")
    # neck + head
    poly(d, [(19, 15), (24, 7), (27, 9), (22, 18)], "#7c8a62")
    poly(d, [(22, 7), (28, 9), (27, 13), (23, 13)], "#8a9a6e")
    poly(d, [(22, 5), (24, 7), (22, 8)], "#7c8a62")
    d.point((26, 10), fill=C("#3a2f28")); d.point((27, 12), fill=C("#3a2f28"))
    # mane
    for (x, y) in [(21, 8), (20, 10), (19, 12), (18, 14)]:
        d.point((x, y), fill=C("#55614a"))
    # saddle cloth
    rect(d, 12, 12, 18, 14, "#c98a4b"); rect(d, 12, 12, 18, 12, "#e6b06a")
    # rider
    rect(d, 13, 6, 18, 12, "#7c8a62"); rect(d, 13, 6, 15, 12, "#8fa078")
    ell(d, 13, 2, 18, 7, "#93a078")
    rect(d, 13, 1, 18, 2, "#ffd24a"); rect(d, 14, 0, 14, 1, "#ffd24a"); rect(d, 17, 0, 17, 1, "#ffd24a")
    d.point((15, 4), fill=C("#3a2f28"))
    # arm + rein
    d.line([(17, 8), (21, 9), (25, 10)], fill=C("#6b7854"), width=1)
    return im

def icon_luzanky():
    im = new(); d = D(im)
    ell(d, 2, 25, 30, 36, "#a8d08a"); ell(d, 6, 26, 20, 32, "#bde0a0")
    # left tree
    rect(d, 9, 19, 12, 28, "#8a6a4a"); rect(d, 11, 19, 12, 28, "#6f5338")
    ell(d, 4, 6, 20, 22, "#6fa85e")
    ell(d, 7, 8, 14, 15, "#8cc47a"); ell(d, 8, 9, 10, 11, "#a9dc94")
    for (x, y) in [(15, 19), (17, 17), (12, 20), (16, 14)]:
        d.point((x, y), fill=C("#5a8c4c"))
    # right tree
    rect(d, 22, 21, 24, 28, "#8a6a4a")
    ell(d, 18, 10, 29, 21, "#7ab468"); ell(d, 20, 12, 24, 16, "#97cf84")
    # bench
    rect(d, 13, 26, 20, 27, "#a87c4a"); rect(d, 13, 28, 14, 30, "#7a5a38"); rect(d, 19, 28, 20, 30, "#7a5a38")
    rect(d, 13, 25, 20, 25, "#c99a62")
    # flowers
    for (x, y, c) in [(4, 28, "#e8836f"), (6, 30, "#ffd24a"), (25, 28, "#fff6e0"), (26, 30, "#e8836f"), (17, 31, "#ffd24a")]:
        d.point((x, y), fill=C(c)); d.point((x, y - 1), fill=C(c))
    return im

def icon_prehrada():
    im = new(); d = D(im)
    # hills
    ell(d, 2, 8, 14, 20, "#7ab468"); ell(d, 4, 10, 9, 14, "#97cf84")
    ell(d, 20, 5, 31, 16, "#6fa85e")
    # little castle Veveří on the right hill
    rect(d, 21, 9, 25, 14, "#e0d4be"); rect(d, 23, 6, 25, 10, "#e0d4be")
    poly(d, [(23, 6), (26, 6), (24.5, 3)], "#d9826a"); rect(d, 22, 10, 23, 12, "#4a4038")
    # water
    rect(d, 2, 20, 30, 30, "#86c5d9"); rect(d, 2, 20, 30, 21, "#9fd3e3")
    for (a, b, y) in [(4, 9, 22), (22, 28, 23), (17, 23, 26), (4, 8, 28), (24, 28, 29)]:
        d.line([(a, y), (b, y)], fill=C("#b5e0ec"), width=1)
    # dam wall
    rect(d, 4, 15, 28, 20, "#cfc4b4"); rect(d, 4, 14, 28, 15, "#f0e6d4"); rect(d, 27, 15, 28, 20, "#a89d8c")
    for x in (8, 12, 16, 20, 24):
        d.line([(x, 16), (x, 20)], fill=C("#9a8f80"), width=1)
    # sailboat in front
    poly(d, [(11, 29), (21, 29), (19, 31), (13, 31)], "#d9826a")
    d.line([(12, 29), (20, 29)], fill=C("#fff6e0"), width=1)
    d.line([(15, 16), (15, 29)], fill=C("#3a2f28"), width=1)
    poly(d, [(16, 16), (16, 27), (23, 27)], "#fff6e0")
    poly(d, [(14, 19), (14, 27), (9, 27)], "#f3ead6")
    poly(d, [(16, 16), (19, 17), (16, 18)], "#e8836f")
    return im

def icon_zelny_trh():
    im = new(); d = D(im)
    # poles
    rect(d, 4, 10, 5, 29, "#8a6a4a"); rect(d, 27, 10, 28, 29, "#6f5338")
    # striped awning
    poly(d, [(6, 4), (26, 4), (30, 10), (2, 10)], "#fff6e0")
    for x0 in (6, 12, 18, 24):
        poly(d, [(x0, 4), (x0 + 2, 4), (x0 - 1, 10), (x0 - 3, 10)], "#f4a594")
    poly(d, [(2, 10), (30, 10), (29, 13), (3, 13)], "#f4a594")
    for x0 in range(3, 29, 4):
        rect(d, x0, 13, x0 + 1, 15, "#f4a594"); rect(d, x0 + 2, 13, x0 + 3, 15, "#fff6e0")
    d.line([(2, 13), (30, 13)], fill=C("#3a2f28"), width=1)
    # stall table + front
    rect(d, 5, 22, 27, 24, "#c98a4b"); rect(d, 5, 24, 27, 29, "#a87c4a"); rect(d, 5, 24, 27, 24, "#8a6238")
    for x in (10, 16, 22):
        d.line([(x, 25), (x, 29)], fill=C("#8a6238"), width=1)
    # goods: cabbages + apples + bread
    for x in (9, 16):
        ell(d, x, 17, x + 6, 23, "#8fc27a"); ell(d, x + 1, 18, x + 3, 20, "#b5dd9c")
        d.point((x + 3, 20), fill=C("#6a9e58"))
    for (x, y, c) in [(23, 20, "#e8836f"), (25, 21, "#e8836f"), (24, 19, "#ffd24a"), (26, 20, "#d9a441")]:
        ell(d, x, y, x + 1, y + 2, c)
    ell(d, 13, 21, 17, 23, "#e6b06a")
    return im

def icon_nadrazi():
    im = new(); d = D(im)
    # main hall
    rect(d, 4, 16, 28, 29, "#ecd9b4"); rect(d, 4, 27, 28, 29, "#cfc4b4")
    # roof
    poly(d, [(3, 16), (29, 16), (25, 10), (7, 10)], "#b86a55")
    for x in (9, 13, 17, 21, 25):
        d.line([(x, 11), (x - 1, 15)], fill=C("#9a5442"), width=1)
    # central clock gable
    poly(d, [(10, 16), (22, 16), (16, 6)], "#d9826a")
    poly(d, [(10, 16), (13, 16), (16, 9)], "#f0a48c")
    ell(d, 13, 9, 19, 15, "#d9a441"); ell(d, 14, 10, 18, 14, "#fff6e0")
    d.line([(16, 12), (16, 10)], fill=C("#3a2f28"), width=1); d.line([(16, 12), (17, 12)], fill=C("#3a2f28"), width=1)
    # arched windows
    for x in (6, 10, 20, 24):
        ell(d, x, 18, x + 2, 21, "#8fb3d1"); rect(d, x, 19, x + 2, 24, "#8fb3d1")
        d.point((x, 20), fill=C("#d9eef5"))
    # portal
    ell(d, 13, 20, 19, 27, "#3a2f28"); rect(d, 13, 23, 19, 29, "#3a2f28")
    rect(d, 15, 24, 17, 25, "#d9a441")
    # little flags
    rect(d, 5, 8, 5, 12, "#3a2f28"); poly(d, [(6, 8), (8, 9), (6, 10)], "#4fa79b")
    rect(d, 27, 8, 27, 12, "#3a2f28"); poly(d, [(26, 8), (24, 9), (26, 10)], "#4fa79b")
    return im

def icon_divadlo():
    im = new(); d = D(im)
    # steps
    rect(d, 4, 27, 28, 29, "#cfc4b4"); rect(d, 6, 25, 26, 27, "#e0d6c6")
    # stage darkness behind columns
    rect(d, 8, 14, 24, 25, "#4a4038")
    # columns
    for x in (8, 13, 18, 23):
        rect(d, x, 13, x + 1, 25, "#fff6e0"); rect(d, x + 1, 13, x + 1, 25, "#cbb89c")
        rect(d, x - 1, 13, x + 2, 13, "#f3ead6"); rect(d, x - 1, 24, x + 2, 25, "#d9cdb8")
    # entablature
    rect(d, 5, 11, 27, 14, "#f3ead6"); rect(d, 5, 13, 27, 14, "#c9b89c")
    # pediment
    poly(d, [(4, 11), (28, 11), (16, 3)], "#d9826a")
    poly(d, [(4, 11), (16, 11), (16, 5)], "#ec9a82")
    d.line([(4, 11), (16, 3), (28, 11)], fill=C("#3a2f28"), width=1)
    # gold star in pediment
    ell(d, 15, 7, 17, 9, "#ffd24a"); d.point((16, 6), fill=C("#ffd24a")); d.point((16, 10), fill=C("#ffd24a"))
    d.point((13, 8), fill=C("#ffd24a")); d.point((19, 8), fill=C("#ffd24a"))
    return im

def icon_anthropos():
    im = new(); d = D(im)
    ell(d, 3, 26, 29, 36, "#a8d08a"); ell(d, 8, 27, 22, 32, "#bde0a0")
    # legs
    rect(d, 8, 23, 11, 30, "#7a6f68"); rect(d, 13, 23, 16, 30, "#8a7f76"); rect(d, 19, 23, 22, 30, "#7a6f68")
    rect(d, 8, 29, 11, 30, "#5f554f"); rect(d, 13, 29, 16, 30, "#5f554f"); rect(d, 19, 29, 22, 30, "#5f554f")
    # body
    ell(d, 7, 12, 25, 26, "#a89d94"); ell(d, 7, 20, 25, 27, "#8a7f76")
    ell(d, 10, 13, 21, 19, "#b8ada4")
    for (x, y) in [(12, 22), (15, 22), (18, 22), (21, 22)]:
        d.point((x, y), fill=C("#7a6f68"))
    # head + ear
    ell(d, 4, 15, 13, 25, "#b0a59c")
    ell(d, 12, 14, 17, 21, "#857a72"); ell(d, 13, 15, 15, 18, "#9a8f86")
    # trunk
    d.line([(6, 22), (5, 25), (3, 27), (2, 29)], fill=C("#a89d94"), width=3)
    d.point((3, 27), fill=C("#8a7f76"))
    # tusks
    d.line([(6, 23), (3, 24), (1, 24)], fill=C("#fff6e0"), width=1)
    d.line([(7, 24), (4, 26), (2, 26)], fill=C("#fff6e0"), width=1)
    # eye
    rect(d, 7, 17, 8, 18, "#3a2f28"); d.point((7, 17), fill=C("#fff6e0"))
    return im

ICONS = {
    "orloj": icon_orloj, "spilberk": icon_spilberk, "petrov": icon_petrov, "fekt": icon_fekt,
    "tugendhat": icon_tugendhat, "radnice": icon_radnice, "joszt": icon_joszt, "luzanky": icon_luzanky,
    "prehrada": icon_prehrada, "zelny_trh": icon_zelny_trh, "nadrazi": icon_nadrazi,
    "divadlo": icon_divadlo, "anthropos": icon_anthropos,
}

def main():
    make_map()
    for name, fn in ICONS.items():
        im = outline(fn())
        up(im, 2).save(os.path.join(OUT, name + ".png"))
    print("map + %d icons written to assets/map" % len(ICONS))

if __name__ == "__main__":
    main()
