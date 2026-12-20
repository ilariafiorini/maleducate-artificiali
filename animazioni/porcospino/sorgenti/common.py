import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1280, 720
S = 2  # supersampling
FPS = 25
FONT = "/usr/share/fonts/opentype/inter/Inter-Regular.otf"
FONTB = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
FONTI = "/usr/share/fonts/opentype/inter/Inter-Italic.otf"
_fc = {}
def font(size, kind="r"):
    k = (size, kind)
    if k not in _fc:
        path = {"r": FONT, "b": FONTB, "i": FONTI}[kind]
        _fc[k] = ImageFont.truetype(path, int(size * S))
    return _fc[k]

BG = (250, 246, 238)
INK = (45, 38, 34)

# ---------- geometry of the hedgehog ----------
CX, CY, RX, RY = 590, 420, 330, 185   # body ellipse
def in_body(x, y, m=0.0):
    return ((x - CX) / (RX - m)) ** 2 + ((y - CY) / (RY - m)) ** 2 <= 1
def in_face(x, y):
    # face mask on the right: no spines here
    return ((x - 905) / 120) ** 2 + ((y - 445) / 110) ** 2 <= 1

def make_spines(seed=3, spacing=21):
    rnd = random.Random(seed)
    pts = []
    y = CY - RY
    row = 0
    while y < CY + RY:
        x = CX - RX + (spacing / 2 if row % 2 else 0)
        while x < CX + RX:
            px = x + rnd.uniform(-4, 4); py = y + rnd.uniform(-4, 4)
            if in_body(px, py, 8) and not in_face(px, py) and py < CY + RY - 30:
                pts.append([px, py])
            x += spacing
        y += spacing * 0.87
        row += 1
    pts = np.array(pts)
    # base direction: fan outward from a point under the head, biased backwards
    ox, oy = 860, 560
    d = pts - np.array([ox, oy])
    ang = np.arctan2(d[:, 1], d[:, 0])
    ang = ang * 0.75 + math.pi * 0.25 * np.sign(ang + 1e-9) * 0  # keep fan
    ang = ang + np.array([rnd.uniform(-0.12, 0.12) for _ in pts])
    order = np.argsort(pts[:, 1])
    return pts[order], ang[order]

def body_polygon():
    out = []
    for i in range(240):
        a = 2 * math.pi * i / 240
        out.append((CX + RX * math.cos(a), CY + RY * math.sin(a)))
    return out

def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)
def ease_in(t):
    t = max(0.0, min(1.0, t)); return t ** 3
def lerp(a, b, t): return a + (b - a) * t
def lerpc(c1, c2, t): return tuple(int(lerp(a, b, t)) for a, b in zip(c1, c2))

def sc(p): return (p[0] * S, p[1] * S)

def draw_body(d, skin=(214, 186, 150), under=(120, 92, 70)):
    poly = [sc(p) for p in body_polygon()]
    d.polygon(poly, fill=under)

def draw_face(d, female=False, blink=0.0, mood=0.0):
    # snout and face
    skin = (226, 200, 168)
    d.ellipse([sc((800, 345)), sc((975, 525))], fill=skin)
    d.polygon([sc((930, 372)), sc((1045, 432)), sc((1066, 452)), sc((1045, 472)), sc((935, 515))], fill=skin)
    # nose
    d.ellipse([sc((1040, 438)), sc((1072, 466))], fill=(40, 30, 30))
    d.ellipse([sc((1048, 443)), sc((1056, 450))], fill=(140, 120, 120))
    # mouth (ironic smile)
    pts = [(985, 482), (1000, 490 + 4 * mood), (1020, 480)]
    d.line([sc(p) for p in pts], fill=(90, 60, 50), width=3 * S, joint="curve")
    # eye
    ex, ey = 935, 410
    h = 26 * (1 - blink) + 2
    d.ellipse([sc((ex - 15, ey - h / 2)), sc((ex + 15, ey + h / 2))], fill=(30, 25, 25))
    if blink < 0.5:
        d.ellipse([sc((ex + 1, ey - 8)), sc((ex + 8, ey - 1))], fill=(255, 255, 255))
    if female:
        for k in range(3):
            a = -2.3 + k * 0.35
            x0, y0 = ex + 15 * math.cos(a), ey + 13 * math.sin(a)
            d.line([sc((x0, y0)), sc((x0 + 12 * math.cos(a), y0 + 12 * math.sin(a)))],
                   fill=(30, 25, 25), width=3 * S)
        # cheek
        d.ellipse([sc((955, 445)), sc((985, 465))], fill=(240, 160, 170))
    # ear
    d.ellipse([sc((850, 335)), sc((880, 368))], fill=(190, 150, 120))
    # feet
    for fx in (470, 560, 760, 850):
        d.ellipse([sc((fx - 22, 585)), sc((fx + 22, 612))], fill=(150, 115, 90))

def draw_bow(d):
    # little bow on the head
    c = (880, 318)
    pink = (232, 90, 140)
    d.polygon([sc(c), sc((850, 295)), sc((852, 340))], fill=pink)
    d.polygon([sc(c), sc((910, 295)), sc((908, 340))], fill=pink)
    d.ellipse([sc((872, 310)), sc((888, 326))], fill=(200, 60, 110))

def spine_poly(x, y, a, L, w):
    ca, sa = math.cos(a), math.sin(a)
    nx, ny = -sa, ca
    b1 = (x + nx * w / 2, y + ny * w / 2)
    b2 = (x - nx * w / 2, y - ny * w / 2)
    tip = (x + ca * L, y + sa * L)
    k = 0.62
    m1 = (b1[0] + (tip[0] - b1[0]) * k, b1[1] + (tip[1] - b1[1]) * k)
    m2 = (b2[0] + (tip[0] - b2[0]) * k, b2[1] + (tip[1] - b2[1]) * k)
    return [sc(b1), sc(tip), sc(b2)], [sc(m1), sc(tip), sc(m2)]

def angle_lerp(a, b, t):
    d = (b - a + math.pi) % (2 * math.pi) - math.pi
    return a + d * t

def text_center(d, xy, s, size, fill=INK, kind="r", anchor="mm"):
    d.text(sc(xy), s, font=font(size, kind), fill=fill, anchor=anchor)

def chip(d, x, y, s, size=20, fill=(255, 255, 255), outline=(60, 60, 60), color=INK, kind="r", alpha=1.0, anchor_left=True):
    f = font(size, kind)
    bb = d.textbbox((0, 0), s, font=f)
    tw = (bb[2] - bb[0]) / S
    pad = 9
    x0 = x if anchor_left else x - tw / 2 - pad
    rect = [sc((x0, y - size * 0.75)), sc((x0 + tw + 2 * pad, y + size * 0.75))]
    d.rounded_rectangle(rect, radius=10 * S, fill=fill, outline=outline, width=2 * S)
    d.text(sc((x0 + pad, y)), s, font=f, fill=color, anchor="lm")
    return x0 + tw + 2 * pad

def chip_width(d, s, size=20, kind="r"):
    bb = d.textbbox((0, 0), s, font=font(size, kind))
    return (bb[2] - bb[0]) / S + 18

def finish(img):
    return img.resize((W, H), Image.LANCZOS)
