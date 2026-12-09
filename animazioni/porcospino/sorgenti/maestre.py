# Illustrazioni giocose per le slide «Le due maestre» (stessa palette di Pino)
# uso: python3 maestre.py <cartella di uscita>
import sys, os, math, random
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
S = 2
FB = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
def f(sz): return ImageFont.truetype(FB, int(sz * S))
INK = (45, 38, 34); SKIN = (240, 205, 175); SKIN2 = (226, 186, 150)
PINK = (222, 92, 140); BLUE = (59, 110, 165); BERRY = (122, 31, 69); ORANGE = (217, 98, 30)
YELLOW = (250, 200, 70); GREEN = (110, 175, 120); CREAM = (250, 246, 238)
SPINE = (92, 66, 50); TIP = (236, 224, 200); PINO = (214, 186, 150)

def P(*xy): return [(x * S, y * S) for x, y in zip(xy[0::2], xy[1::2])]
def E(d, cx, cy, rx, ry, **k): d.ellipse([(cx - rx) * S, (cy - ry) * S, (cx + rx) * S, (cy + ry) * S], **k)
def L(d, pts, col, w): d.line([(x * S, y * S) for x, y in pts], fill=col, width=int(w * S), joint="curve")

def star(d, cx, cy, r, col):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.45
        pts += [cx + rr * math.cos(a), cy + rr * math.sin(a)]
    d.polygon(P(*pts), fill=col)

def heart(d, cx, cy, r, col):
    E(d, cx - r * 0.5, cy - r * 0.2, r * 0.55, r * 0.55, fill=col)
    E(d, cx + r * 0.5, cy - r * 0.2, r * 0.55, r * 0.55, fill=col)
    d.polygon(P(cx - r * 1.02, cy, cx + r * 1.02, cy, cx, cy + r * 1.1), fill=col)

def maestra(d, cx, base, dress, hair, mood="happy", arm_l=None, arm_r=None, glasses=False):
    """maestra stilizzata: vestito a campana, testa tonda, chignon"""
    # gambe
    for dx in (-22, 22):
        L(d, [(cx + dx, base - 70), (cx + dx, base - 8)], INK, 9)
        E(d, cx + dx + 6, base - 6, 16, 8, fill=INK)
    # vestito
    d.polygon(P(cx - 30, base - 250, cx + 30, base - 250, cx + 95, base - 60, cx - 95, base - 60), fill=dress)
    d.rounded_rectangle([(cx - 95) * S, (base - 80) * S, (cx + 95) * S, (base - 58) * S], radius=10 * S, fill=dress)
    # pois sul vestito
    for (px, py) in [(-40, -110), (20, -150), (50, -95), (-10, -190), (-60, -85), (0, -100)]:
        E(d, cx + px, base + py, 7, 7, fill=(255, 255, 255))
    # braccia
    for arm in (arm_l, arm_r):
        if arm: L(d, arm, SKIN2, 13)
    # collo e testa
    d.rectangle([(cx - 10) * S, (base - 270) * S, (cx + 10) * S, (base - 245) * S], fill=SKIN)
    hy = base - 320
    E(d, cx, hy - 52, 30, 26, fill=hair)              # chignon
    E(d, cx, hy, 56, 58, fill=SKIN)
    d.chord([(cx - 58) * S, (hy - 62) * S, (cx + 58) * S, (hy + 30) * S], 180, 360, fill=hair)
    E(d, cx - 52, hy + 8, 10, 14, fill=SKIN2); E(d, cx + 52, hy + 8, 10, 14, fill=SKIN2)
    # guance
    E(d, cx - 30, hy + 22, 11, 7, fill=(245, 160, 170)); E(d, cx + 30, hy + 22, 11, 7, fill=(245, 160, 170))
    # occhi
    if mood == "happy":
        for dx in (-20, 20):
            d.arc([(cx + dx - 10) * S, (hy - 2) * S, (cx + dx + 10) * S, (hy + 14) * S], 200, 340, fill=INK, width=4 * S)
        d.chord([(cx - 18) * S, (hy + 18) * S, (cx + 18) * S, (hy + 44) * S], 0, 180, fill=(170, 60, 70))
    else:
        for dx in (-20, 20):
            E(d, cx + dx, hy + 6, 6, 7, fill=INK)
        L(d, [(cx - 32, hy - 16), (cx - 10, hy - 8)], INK, 5)     # sopracciglia arrabbiate
        L(d, [(cx + 32, hy - 16), (cx + 10, hy - 8)], INK, 5)
        L(d, [(cx - 14, hy + 34), (cx + 14, hy + 30)], INK, 5)
    if glasses:
        for dx in (-20, 20):
            E(d, cx + dx, hy + 6, 15, 13, outline=INK, width=3 * S)
        L(d, [(cx - 5, hy + 5), (cx + 5, hy + 5)], INK, 3)

def pino(d, cx, cy, sc=1.0, spines="happy", mood="happy"):
    """Pino in piccolo, stesso disegno delle animazioni"""
    rx, ry = 95 * sc, 55 * sc
    E(d, cx, cy, rx, ry, fill=(120, 92, 70))
    rnd = random.Random(4)
    for i in range(46):
        a = math.pi * (0.95 + 1.05 * i / 45)
        bx, by = cx - 15 * sc + rx * 0.85 * math.cos(a), cy + ry * 0.8 * math.sin(a)
        ang = a + rnd.uniform(-0.15, 0.15)
        Ls = (30 + rnd.uniform(-4, 8)) * sc
        bent = 0
        if spines == "bent" and 14 < i < 32:
            bent = 0.9 if i % 3 else -0.6
            Ls *= 0.6 if i % 4 == 0 else 1
        nx, ny = -math.sin(ang), math.cos(ang)
        tx, ty = bx + math.cos(ang + bent) * Ls, by + math.sin(ang + bent) * Ls
        w = 5 * sc
        d.polygon(P(bx + nx * w, by + ny * w, tx, ty, bx - nx * w, by - ny * w), fill=SPINE)
        E(d, tx, ty, 2.2 * sc, 2.2 * sc, fill=TIP)
    # muso
    fx = cx + 70 * sc
    E(d, fx, cy + 5 * sc, 42 * sc, 38 * sc, fill=(226, 200, 168))
    d.polygon(P(fx + 20 * sc, cy - 15 * sc, fx + 70 * sc, cy + 8 * sc, fx + 20 * sc, cy + 30 * sc), fill=(226, 200, 168))
    E(d, fx + 70 * sc, cy + 8 * sc, 8 * sc, 7 * sc, fill=INK)
    E(d, fx + 10 * sc, cy - 5 * sc, 7 * sc, 9 * sc, fill=INK)
    E(d, fx + 12 * sc, cy - 8 * sc, 2.5 * sc, 2.5 * sc, fill=(255, 255, 255))
    if mood == "happy":
        d.arc([(fx + 25) * S, (cy + 8) * S, (fx + 50) * S, (cy + 26) * S], 20, 160, fill=INK, width=3 * S)
    else:
        E(d, fx + 38 * sc, cy + 22 * sc, 5 * sc, 5 * sc, outline=INK, width=2 * S)
        # goccia di sudore
        d.polygon(P(fx - 10, cy - 45, fx - 16, cy - 30, fx - 4, cy - 30), fill=(120, 180, 230))
        E(d, fx - 10, cy - 29, 6, 6, fill=(120, 180, 230))
    for dx in (-50, -15, 25, 55):
        E(d, cx + dx * sc, cy + ry - 2, 13 * sc, 7 * sc, fill=(150, 115, 90))

def book(d, cx, cy, col):
    d.polygon(P(cx - 60, cy - 30, cx, cy - 18, cx, cy + 30, cx - 60, cy + 18), fill=col)
    d.polygon(P(cx + 60, cy - 30, cx, cy - 18, cx, cy + 30, cx + 60, cy + 18), fill=tuple(min(255, c + 30) for c in col))
    for k in range(3):
        L(d, [(cx - 50, cy - 14 + 11 * k), (cx - 10, cy - 6 + 11 * k)], (255, 255, 255), 2)
        L(d, [(cx + 10, cy - 6 + 11 * k), (cx + 50, cy - 14 + 11 * k)], (255, 255, 255), 2)

W, H = 640, 400

def libro():
    im = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    E(d, 320, 386, 290, 14, fill=(232, 222, 208))
    maestra(d, 200, 380, BLUE, (120, 80, 50), "happy", glasses=True,
            arm_l=[(170, 135), (130, 200), (175, 230)], arm_r=[(230, 135), (300, 175), (345, 215)])
    book(d, 380, 220, YELLOW)
    # parole e cuori che escono dal libro verso Pino
    for (x, y, k) in [(420, 150, "s"), (470, 120, "h"), (520, 160, "s"), (450, 85, "h"), (560, 110, "s")]:
        (star if k == "s" else heart)(d, x, y, 14 if k == "s" else 11, PINK if k == "h" else YELLOW)
    pino(d, 470, 320, 0.9, "happy", "happy")
    return im

def verga():
    im = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    E(d, 320, 386, 290, 14, fill=(232, 222, 208))
    maestra(d, 200, 380, BERRY, (60, 45, 40), "cross",
            arm_l=[(170, 135), (130, 200), (150, 250)], arm_r=[(230, 135), (290, 110), (320, 95)])
    # la verga (bacchetta) con il righello a strisce
    d.line(P(310, 100, 470, 235), fill=(170, 120, 70), width=12 * S)
    for k in range(6):
        t = 0.15 + 0.13 * k
        x, y = 310 + 160 * t, 100 + 135 * t
        d.line(P(x - 5, y + 6, x + 5, y - 6), fill=(120, 80, 40), width=3 * S)
    # «tac!»
    star(d, 482, 245, 22, ORANGE)
    d.text((520 * S, 200 * S), "tac!", font=f(30), fill=ORANGE, anchor="mm")
    pino(d, 470, 320, 0.9, "bent", "worried")
    # nuvoletta «zitto!»
    d.rounded_rectangle([(380) * S, (35) * S, (500) * S, (80) * S], radius=20 * S, fill=(255, 255, 255), outline=BERRY, width=3 * S)
    d.polygon(P(400, 78, 385, 100, 420, 78), fill=(255, 255, 255))
    d.text((440 * S, 57 * S), "Zitto!", font=f(24), fill=BERRY, anchor="mm")
    return im

def domanda():
    im = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    E(d, 320, 386, 300, 14, fill=(232, 222, 208))
    maestra(d, 130, 380, BLUE, (120, 80, 50), "happy", glasses=True,
            arm_l=[(100, 135), (70, 200), (95, 240)], arm_r=[(160, 135), (200, 190), (180, 240)])
    maestra(d, 320, 380, BERRY, (60, 45, 40), "happy",
            arm_l=[(290, 135), (250, 190), (270, 240)], arm_r=[(350, 135), (390, 190), (370, 240)])
    # il maestro che manca: sagoma tratteggiata con punto di domanda
    cx = 510
    for k in range(0, 360, 20):
        a0, a1 = math.radians(k), math.radians(k + 10)
        d.arc([(cx - 56) * S, (2) * S, (cx + 56) * S, (118) * S], k, k + 10, fill=(190, 175, 160), width=4 * S)
    for y in range(130, 370, 18):
        w = 30 + (y - 130) * 0.27
        L(d, [(cx - w, y), (cx - w - 3, y + 8)], (190, 175, 160), 4)
        L(d, [(cx + w, y), (cx + w + 3, y + 8)], (190, 175, 160), 4)
    d.text((cx * S, 62 * S), "?", font=f(64), fill=PINK, anchor="mm")
    d.text((cx * S, 250 * S), "maestro?", font=f(22), fill=(160, 145, 135), anchor="mm")
    for (x, y) in [(225, 60), (420, 40), (40, 70)]:
        star(d, x, y, 13, YELLOW)
    return im

for name, fn in [("maestra_libro", libro), ("maestra_verga", verga), ("maestre_domanda", domanda)]:
    fn().resize((W, H), Image.LANCZOS).save(f"{OUT}/{name}.png")
    print(name)
