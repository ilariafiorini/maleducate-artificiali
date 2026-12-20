# Illustrazioni giocose per le slide delle maestre e dell'introduzione (stessa palette di Pino)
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
    E(d, cx + 50, hy - 34, 22, 20, fill=hair)         # chignon di lato (sta dentro il disegno)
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
    elif mood == "serious":
        for dx in (-20, 20):
            E(d, cx + dx, hy + 6, 6, 7, fill=INK)
        L(d, [(cx - 30, hy - 14), (cx - 10, hy - 14)], INK, 4)    # sopracciglia dritte, non arrabbiate
        L(d, [(cx + 30, hy - 14), (cx + 10, hy - 14)], INK, 4)
        L(d, [(cx - 12, hy + 32), (cx + 12, hy + 32)], INK, 5)
    else:  # "dots": occhi a puntino e sorriso
        for dx in (-20, 20):
            E(d, cx + dx, hy + 6, 6, 7, fill=INK)
        d.arc([(cx - 16) * S, (hy + 18) * S, (cx + 16) * S, (hy + 38) * S], 20, 160, fill=INK, width=4 * S)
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
BOOKS = [PINK, BLUE, YELLOW, GREEN, ORANGE, BERRY, (150, 120, 200)]

def floor(d, w=290):
    E(d, 320, 386, w, 14, fill=(232, 222, 208))

def bubble(d, x0, y0, x1, y1, text, col, tail_x=None, size=22):
    """nuvoletta con la punta in basso, verso tail_x"""
    tx = tail_x if tail_x is not None else x0 + 30
    d.polygon(P(tx - 12, y1 - 4, tx + 12, y1 - 4, tx - 6 if tx > (x0 + x1) / 2 else tx + 6, y1 + 22), fill=(255, 255, 255), outline=col)
    d.rounded_rectangle([x0 * S, y0 * S, x1 * S, y1 * S], radius=20 * S, fill=(255, 255, 255), outline=col, width=3 * S)
    d.polygon(P(tx - 10, y1 - 3, tx + 10, y1 - 3, tx, y1 + 3), fill=(255, 255, 255))
    d.text(((x0 + x1) / 2 * S, (y0 + y1) / 2 * S), text, font=f(size), fill=col, anchor="mm")

def closed_book(d, x, y, w, h, col):
    d.rounded_rectangle([x * S, y * S, (x + w) * S, (y + h) * S], radius=3 * S, fill=col)
    d.rectangle([(x + 3) * S, (y + h * 0.25) * S, (x + w - 3) * S, (y + h * 0.32) * S], fill=(255, 255, 255))

def pile(d, cx, base, n, seed=1):
    rnd = random.Random(seed); y = base
    for k in range(n):
        w = rnd.randint(70, 95); hh = rnd.randint(16, 22); off = rnd.randint(-8, 8)
        d.rounded_rectangle([(cx - w / 2 + off) * S, (y - hh) * S, (cx + w / 2 + off) * S, y * S], radius=3 * S, fill=BOOKS[(k + seed) % len(BOOKS)])
        L(d, [(cx - w / 2 + off + 6, y - hh / 2), (cx + w / 2 + off - 6, y - hh / 2)], (255, 255, 255), 2)
        y -= hh
    return y

def newspaper(d, cx, cy, w=60, h=44, tilt=0):
    pts = [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]
    c, s_ = math.cos(tilt), math.sin(tilt)
    rot = lambda x, y: (cx + x * c - y * s_, cy + x * s_ + y * c)
    d.polygon(P(*sum([rot(x, y) for x, y in pts], ())), fill=(245, 242, 232), outline=(150, 140, 130))
    for k in range(4):
        a, b = rot(-w / 2 + 6, -h / 2 + 8 + k * 9), rot(w / 2 - 6, -h / 2 + 8 + k * 9)
        L(d, [a, b], (170, 160, 150) if k else INK, 4 if k == 0 else 2)

def bulb(d, cx, cy):
    for k in range(8):
        a = k * math.pi / 4
        L(d, [(cx + 26 * math.cos(a), cy + 26 * math.sin(a)), (cx + 36 * math.cos(a), cy + 36 * math.sin(a))], YELLOW, 4)
    E(d, cx, cy, 18, 18, fill=YELLOW)
    d.rectangle([(cx - 8) * S, (cy + 16) * S, (cx + 8) * S, (cy + 26) * S], fill=(160, 150, 140))

def bibliotecaria():
    im = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); floor(d)
    # libreria
    d.rounded_rectangle([340 * S, 50 * S, 600 * S, 375 * S], radius=8 * S, fill=(196, 150, 110))
    rnd = random.Random(7)
    for r, y in enumerate((60, 165, 270)):
        d.rectangle([350 * S, (y + 92) * S, 590 * S, (y + 100) * S], fill=(150, 105, 75))
        x = 356
        while x < 570:
            w = rnd.randint(14, 24); hh = rnd.randint(62, 88)
            if not (r == 0 and 450 < x < 490):            # lo spazio per il libro nuovo
                d.rounded_rectangle([x * S, (y + 92 - hh) * S, (x + w) * S, (y + 92) * S], radius=2 * S, fill=BOOKS[rnd.randrange(len(BOOKS))])
            x += w + 3
    maestra(d, 200, 380, GREEN, (120, 80, 50), "happy", glasses=True,
            arm_l=[(170, 135), (130, 200), (165, 240)], arm_r=[(230, 135), (330, 120), (440, 112)])
    closed_book(d, 440, 80, 22, 78, PINK)
    star(d, 470, 40, 14, YELLOW); heart(d, 520, 30, 10, PINK); star(d, 300, 60, 10, YELLOW)
    return im

def libri():
    im = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); floor(d)
    top = pile(d, 70, 380, 9, seed=2)
    maestra(d, 220, 380, BLUE, (120, 80, 50), "happy", glasses=True,
            arm_l=[(190, 135), (120, 170), (90, top + 5)], arm_r=[(250, 135), (310, 185), (345, 215)])
    book(d, 380, 220, YELLOW)
    for (x, y, k) in [(430, 150, "s"), (480, 120, "h"), (530, 160, "s"), (455, 85, "h"), (570, 110, "s")]:
        (star if k == "s" else heart)(d, x, y, 14 if k == "s" else 11, PINK if k == "h" else YELLOW)
    pino(d, 490, 320, 0.9, "happy", "happy")
    return im

def consiglio():
    im = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); floor(d)
    maestra(d, 180, 380, ORANGE, (90, 60, 45), "happy",
            arm_l=[(150, 135), (110, 200), (145, 240)], arm_r=[(210, 135), (290, 190), (360, 215)])
    closed_book(d, 352, 190, 58, 44, GREEN)
    bubble(d, 270, 40, 440, 95, "Prova questo!", ORANGE, tail_x=300)
    pino(d, 490, 320, 0.9, "happy", "happy")
    bulb(d, 560, 190)
    return im

def pennarello():
    im = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); floor(d)
    # foglio sul cavalletto con una frase cancellata
    L(d, [(330, 230), (310, 375)], (150, 105, 75), 6); L(d, [(450, 230), (470, 375)], (150, 105, 75), 6)
    d.rounded_rectangle([300 * S, 95 * S, 480 * S, 235 * S], radius=6 * S, fill=(255, 255, 255), outline=(200, 190, 180), width=2 * S)
    for k, w in enumerate((140, 120, 150, 100)):
        L(d, [(318, 120 + k * 28), (318 + w, 120 + k * 28)], (170, 160, 150), 5)
    L(d, [(312, 172), (472, 150)], (220, 50, 50), 7)   # riga rossa sulla terza frase
    maestra(d, 190, 380, BERRY, (60, 45, 40), "serious",
            arm_l=[(160, 135), (120, 200), (150, 245)], arm_r=[(220, 135), (270, 160), (300, 150)])
    d.line(P(296, 156, 330, 130), fill=(220, 50, 50), width=14 * S)      # pennarello rosso
    d.line(P(326, 133, 336, 125), fill=(255, 255, 255), width=14 * S)
    bubble(d, 330, 15, 600, 70, "Questo non si dice!", BERRY, tail_x=350, size=21)
    pino(d, 545, 330, 0.7, "happy", "worried")
    return im

def zero():
    im = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); floor(d, 300)
    pino(d, 545, 335, 0.75, "happy", "worried")
    # carriola
    E(d, 380, 345, 30, 30, fill=INK); E(d, 380, 345, 12, 12, fill=(160, 150, 140))
    d.polygon(P(220, 220, 440, 205, 400, 320, 250, 320), fill=(90, 150, 200))
    L(d, [(250, 318), (240, 370)], INK, 8)
    L(d, [(225, 240), (150, 250)], INK, 9)
    # mucchio di libri e giornali alla rinfusa
    rnd = random.Random(11)
    for k in range(16):
        x, y = rnd.uniform(240, 420), rnd.uniform(150, 215)
        if k % 2: newspaper(d, x, y, tilt=rnd.uniform(-0.6, 0.6))
        else:
            w, hh = rnd.randint(40, 60), rnd.randint(14, 20)
            d.rounded_rectangle([(x - w / 2) * S, (y - hh / 2) * S, (x + w / 2) * S, (y + hh / 2) * S], radius=3 * S, fill=BOOKS[k % len(BOOKS)])
    # quelli che volano su Pino
    for (x, y, t) in [(470, 160, 0.4), (520, 225, -0.5), (600, 250, 0.7), (565, 150, -0.2)]:
        newspaper(d, x, y, 50, 36, t)
    for (x, y, c) in [(500, 110, PINK), (590, 195, GREEN), (455, 240, YELLOW)]:
        d.rounded_rectangle([(x - 22) * S, (y - 8) * S, (x + 22) * S, (y + 8) * S], radius=3 * S, fill=c)
    maestra(d, 120, 380, YELLOW, (90, 70, 55), "happy",
            arm_l=[(90, 135), (70, 195), (95, 240)], arm_r=[(150, 135), (195, 195), (152, 250)])
    d.text((300 * S, 40 * S), "di tutto, di più!", font=f(26), fill=ORANGE, anchor="mm")
    return im

def domanda():
    im = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); floor(d, 300)
    maestra(d, 130, 380, BLUE, (120, 80, 50), "happy", glasses=True,
            arm_l=[(100, 135), (70, 200), (95, 240)], arm_r=[(160, 135), (200, 190), (180, 240)])
    maestra(d, 320, 380, BERRY, (60, 45, 40), "happy",
            arm_l=[(290, 135), (250, 190), (270, 240)], arm_r=[(350, 135), (390, 190), (370, 240)])
    cx = 510
    for k in range(0, 360, 20):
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

def computer(dopo):
    CW, CH = 420, 380
    im = Image.new("RGBA", (CW * S, CH * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    E(d, 210, 368, 170, 10, fill=(232, 222, 208))
    d.rounded_rectangle([60 * S, 30 * S, 360 * S, 250 * S], radius=26 * S, fill=(214, 204, 190))
    d.rounded_rectangle([85 * S, 52 * S, 335 * S, 228 * S], radius=16 * S, fill=(40, 60, 70) if not dopo else (230, 244, 236))
    d.polygon(P(180, 250, 240, 250, 255, 300, 165, 300), fill=(190, 178, 162))
    d.rounded_rectangle([70 * S, 305 * S, 350 * S, 355 * S], radius=10 * S, fill=(200, 190, 176))
    for r in range(2):
        for c in range(10):
            d.rounded_rectangle([(86 + c * 26) * S, (312 + r * 20) * S, (106 + c * 26) * S, (328 + r * 20) * S], radius=3 * S, fill=(245, 240, 232))
    if not dopo:
        d.text((105 * S, 80 * S), "C:\\> dir", font=f(22), fill=(130, 230, 150), anchor="lm")
        d.text((105 * S, 115 * S), "C:\\> copy a b", font=f(22), fill=(130, 230, 150), anchor="lm")
        d.text((105 * S, 150 * S), "C:\\> _", font=f(22), fill=(130, 230, 150), anchor="lm")
    else:
        for dx in (-45, 45):
            d.arc([(210 + dx - 18) * S, 100 * S, (210 + dx + 18) * S, 130 * S], 200, 340, fill=INK, width=6 * S)
        d.chord([180 * S, 145 * S, 240 * S, 195 * S], 0, 180, fill=(170, 60, 70))
        E(d, 140, 160, 16, 10, fill=(245, 160, 170)); E(d, 280, 160, 16, 10, fill=(245, 160, 170))
        star(d, 30, 50, 16, YELLOW); star(d, 395, 90, 13, YELLOW); heart(d, 385, 30, 12, PINK); star(d, 25, 200, 10, PINK)
    return im, (CW, CH)

def grigio(im):
    g = im.convert("LA").convert("RGBA")
    a = g.getchannel("A").point(lambda v: int(v * 0.45)); g.putalpha(a)
    return g

for name, fn in [("maestra_bibliotecaria", bibliotecaria), ("maestra_libri", libri), ("maestra_consiglio", consiglio),
                 ("maestra_pennarello", pennarello), ("maestra_zero", zero), ("maestre_domanda", domanda)]:
    im = fn().resize((W, H), Image.LANCZOS)
    im.save(f"{OUT}/{name}.png")
    if name in ("maestra_bibliotecaria", "maestra_libri", "maestra_consiglio"):
        grigio(im).save(f"{OUT}/{name}_grigia.png")
    print(name)
for name, dopo in [("computer_prima", False), ("computer_dopo", True)]:
    im, sz = computer(dopo)
    im.resize(sz, Image.LANCZOS).save(f"{OUT}/{name}.png"); print(name)
