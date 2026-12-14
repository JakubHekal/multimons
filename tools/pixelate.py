# MULTIMONS — cut the teacher out of their photo (GrabCut background removal),
# pixelate the head, and draw a full pixel-art body beneath it (44x68 RGBA avatar).
# Usage: python tools/pixelate.py
# Requires opencv-python (cv2), Pillow, numpy. Photos live in materials/images/.
# Replace a photo and rerun to regenerate that trainer's avatar.
import os
import cv2
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..")
SRC = os.path.join(ROOT, "materials", "images")
OUT = os.path.join(ROOT, "assets", "trainers")
os.makedirs(OUT, exist_ok=True)

# trainer id -> (photo filename, jacket color hex, style)
PHOTOS = {
    "aleksandrenko": ("borys_aleksandrenko.jpg", "#4f86b8", "jacket"),
    "smisek":        ("radovan_smisek.jpg",      "#3f9489", "jacket"),
    "plesinger":     ("filip_plesinger.jpg",     "#b87a3c", "jacket"),
    "filipenska":    ("marina_filipenska.jpg",   "#8b6bb1", "coat"),
}

W, H = 48, 76
HEAD_H = 40      # pixel height of the photo-derived head
HEAD_TOP = 2
INK = (58, 47, 40, 255)
CASC = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")


def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def shade(rgb, f):
    return tuple(max(0, min(255, int(c * f))) for c in rgb)


def face_box(bgr):
    h, w = bgr.shape[:2]
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    faces = CASC.detectMultiScale(gray, 1.1, 5, minSize=(int(w * 0.08), int(w * 0.08)))
    if len(faces) == 0:
        side = int(min(w, h) * 0.55)
        return (w - side) // 2, int(h * 0.12), side, side
    # largest face
    x, y, fw, fh = max(faces, key=lambda f: f[2] * f[3])
    return int(x), int(y), int(fw), int(fh)


def cutout(im_bgr):
    """Return (rgba crop of head+neck, skin rgb). Mask via GrabCut seeded from the face box."""
    h, w = im_bgr.shape[:2]
    fx, fy, fw, fh = face_box(im_bgr)
    # GrabCut seeded from an ellipse around the head+shoulders (rect mode fails when the
    # person fills the frame). Try a wide and a narrow seed; keep the tighter clean result.
    best = None
    for grow_x, grow_y in ((0.62, 1.55), (0.50, 1.35), (0.75, 1.70)):
        mask = np.full((h, w), cv2.GC_BGD, np.uint8)
        cv2.ellipse(mask, (int(fx + fw / 2), int(fy + fh * 0.52)),
                    (int(fw * grow_x), int(fh * grow_y)), 0, 0, 360, cv2.GC_PR_FGD, -1)
        mask[int(fy + fh * 0.28):int(fy + fh * 0.68), int(fx + fw * 0.28):int(fx + fw * 0.72)] = cv2.GC_FGD
        bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
        m = mask.copy()
        try:
            cv2.grabCut(im_bgr, m, None, bgd, fgd, 5, cv2.GC_INIT_WITH_MASK)
        except cv2.error:
            continue
        f = np.where((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
        f = cv2.morphologyEx(f, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        frac = float((f > 0).mean())
        # good cutout: keeps a person-sized region and does not swallow the frame
        if 0.15 <= frac <= 0.72:
            if best is None or abs(frac - 0.40) < abs(best[1] - 0.40):
                best = (f, frac)
    if best is None:
        # fallback: ellipse mask (no segmentation)
        f = np.zeros((h, w), np.uint8)
        cv2.ellipse(f, (int(fx + fw / 2), int(fy + fh * 0.52)),
                    (int(fw * 0.62), int(fh * 1.30)), 0, 0, 360, 255, -1)
        best = (f, float((f > 0).mean()))
    fg = best[0]

    # keep only the component containing the face center
    n, labels = cv2.connectedComponents(fg, connectivity=8)
    cx, cy = fx + fw // 2, fy + fh // 2
    lab = labels[cy, cx]
    if lab != 0:
        fg = np.where(labels == lab, 255, 0).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))

    # crop head: top of mask (hair) down to just below the chin (keep some neck)
    ys, xs = np.where(fg > 0)
    if len(ys) == 0:
        y0, y1, x0, x1 = fy, fy + fh, fx, fx + fw
    else:
        y0 = int(ys.min())
        y1 = int(min(ys.max() + 1, fy + fh * 1.12))  # chin + short neck
        x0, x1 = int(xs.min()), int(xs.max()) + 1
    rgb = cv2.cvtColor(im_bgr, cv2.COLOR_BGR2RGB)
    a = fg[y0:y1, x0:x1]
    crop = np.dstack([rgb[y0:y1, x0:x1], a])

    # skin tone: median of lower-central face patch (cheeks/chin, avoids eyes/hair)
    sy0, sy1 = int(fy + fh * 0.55), int(fy + fh * 0.85)
    sx0, sx1 = int(fx + fw * 0.30), int(fx + fw * 0.70)
    patch = rgb[max(0, sy0):sy1, max(0, sx0):sx1].reshape(-1, 3).astype(float)
    lum = patch.mean(1)
    patch = patch[(lum > 70) & (lum < 235)]
    skin = tuple(int(v) for v in np.median(patch, axis=0)) if len(patch) else (224, 172, 130)
    return crop, skin


def pixelize_head(crop, target_h):
    """Downscale RGBA cutout to pixel-art head: binary alpha, 12-color quantized RGB."""
    h, w = crop.shape[:2]
    target_w = max(8, int(round(w * target_h / h)))
    pil = Image.fromarray(crop, "RGBA").resize((target_w, target_h), Image.LANCZOS)
    arr = np.array(pil).astype(np.uint8)
    opaque = arr[:, :, 3] >= 120
    rgb = arr[:, :, :3]
    if opaque.sum() == 0:
        return np.zeros((target_h, target_w, 4), np.uint8)
    q = Image.fromarray(rgb[opaque].reshape(-1, 1, 3), "RGB").quantize(colors=12, method=Image.MEDIANCUT, dither=Image.Dither.NONE)
    pal = np.array(q.getpalette()[:36], np.uint8).reshape(-1, 3)
    idx = np.array(q).reshape(-1)
    out = np.zeros((target_h, target_w, 4), np.uint8)
    out[:, :, :3] = rgb
    out[opaque, :3] = pal[idx]
    out[:, :, 3] = np.where(opaque, 255, 0)
    return out


def draw_body(accent_hex, skin, style):
    """Chunky pixel-art body: coat/jacket, shirt, arms, hands, legs, shoes (RGBA, transparent)."""
    img = np.zeros((H, W, 4), np.uint8)
    acc = hex_rgb(accent_hex)
    dark = shade(acc, 0.72)
    lite = shade(acc, 1.18)
    coat = (245, 239, 226) if style == "coat" else acc
    coat_d = shade(coat, 0.80)
    coat_l = shade(coat, 1.10)
    shirt = (250, 246, 238)
    pants = (63, 54, 72)
    pants_d = shade(pants, 0.78)
    shoe = (45, 37, 42)
    skin_d = shade(skin, 0.86)

    def rect(x0, y0, x1, y1, col):
        x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1)
        img[y0:y1, x0:x1, :3] = col
        img[y0:y1, x0:x1, 3] = 255

    cx = W // 2
    neck_y = HEAD_TOP + HEAD_H - 7          # head bottom overlaps shoulders
    top = neck_y + 8                        # shoulder line
    hem = 68 if style == "coat" else 64
    pants = (63, 54, 72)
    pants_d = shade(pants, 0.78)
    # legs + shoes
    rect(14, hem, cx - 1, 72, pants)
    rect(cx + 1, hem, 34, 72, pants)
    rect(cx - 1, hem, cx + 1, 72, pants_d)
    rect(12, 71, cx, 74, shoe)
    rect(cx, 71, 36, 74, shoe)
    rect(12, 74, 36, 75, shade(shoe, 0.7))
    # torso: jacket or flared lab coat
    for y in range(top, hem):
        if style == "coat":
            half = 13 + int((y - top) * 0.10)
        else:
            half = 13 if y < top + 5 else (12 if y < hem - 4 else 14)
        rect(cx - half, y, cx + half, y + 1, coat)
        rect(cx + half - 2, y, cx + half, y + 1, coat_d)       # right shade
        if y < top + 10:
            rect(cx - half, y, cx - half + 2, y + 1, coat_l)   # left highlight
    if style == "coat":
        # open white coat over accent dress
        rect(cx - 3, top, cx + 3, hem, acc)
        rect(cx - 3, top, cx - 2, hem, dark)
        rect(cx + 2, top, cx + 3, hem, shade(acc, 0.85))
    else:
        # shirt strip + tie + lapels
        rect(cx - 2, top, cx + 2, top + 11, shirt)
        rect(cx - 1, top + 2, cx + 1, top + 9, acc)
        rect(cx - 1, top + 2, cx, top + 9, dark)
        rect(cx - 3, top, cx - 2, top + 7, coat_d)
        rect(cx + 2, top, cx + 3, top + 7, coat_d)
        for by in (top + 8, top + 13):
            rect(cx - 1, by, cx + 1, by + 2, dark)
    # arms + hands
    for side in (-1, 1):
        ax0 = cx + side * 17 - 2 if side < 0 else cx + 17 - 2
        ax0 = 5 if side < 0 else W - 11
        rect(ax0, top + 2, ax0 + 6, top + 19, coat)
        outer = ax0 if side < 0 else ax0 + 5
        rect(outer, top + 2, outer + 1, top + 19, coat_d)
        rect(ax0, top + 19, ax0 + 6, top + 24, skin)
        rect(ax0, top + 22, ax0 + 6, top + 24, skin_d)
    return img


def outline(img):
    """Add 1px ink outline around the opaque silhouette."""
    a = img[:, :, 3] > 0
    pad = np.zeros((H + 2, W + 2), bool)
    pad[1:-1, 1:-1] = a
    dil = pad[1:-1, 1:-1] | pad[:-2, 1:-1] | pad[2:, 1:-1] | pad[1:-1, :-2] | pad[1:-1, 2:]
    edge = dil & ~a
    img[edge] = INK
    return img


def build(tid, fname, accent_hex, style):
    p = os.path.join(SRC, fname)
    if not os.path.exists(p):
        print("MISSING photo:", fname)
        return
    im_bgr = cv2.imread(p)
    # work at ~480px max dim for speed and stable GrabCut
    h, w = im_bgr.shape[:2]
    scale = min(1.0, 480.0 / max(h, w))
    if scale < 1.0:
        im_bgr = cv2.resize(im_bgr, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
    crop, skin = cutout(im_bgr)

    head = pixelize_head(crop, HEAD_H)
    hh, hw = head.shape[:2]
    max_w = W - 12
    if hw > max_w:  # guard against very wide crops
        off = (hw - max_w) // 2
        head = head[:, off:off + max_w]
        hw = max_w

    img = draw_body(accent_hex, skin, style)
    # neck
    cx = W // 2
    ny0, ny1 = HEAD_TOP + HEAD_H - 9, HEAD_TOP + HEAD_H + 2
    img[ny0:ny1, cx - 3:cx + 3, :3] = skin
    img[ny0:ny1, cx - 3:cx + 3, 3] = 255
    img[ny0:ny1, cx + 1:cx + 3, :3] = shade(skin, 0.86)

    # composite head centered on top, overlapping shoulders
    hx0 = (W - hw) // 2
    hy0 = HEAD_TOP
    a = head[:, :, 3] > 0
    region = img[hy0:hy0 + hh, hx0:hx0 + hw]
    region[a] = head[a]

    img = outline(img)
    out_path = os.path.join(OUT, tid + ".png")
    Image.fromarray(img, "RGBA").save(out_path)
    print("ok", tid, "head", hw, "x", hh, "skin", skin)


for tid, (fname, accent, style) in PHOTOS.items():
    build(tid, fname, accent, style)
print("trainer avatars ->", os.path.relpath(OUT, ROOT))
