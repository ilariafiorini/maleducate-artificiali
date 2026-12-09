# Chiusura: «maestre» → la «e» finale cancellata con una X rossa → «maestrɜ» → «maestre e maestri»
# striscia 1920x420 su fondo scuro, da mettere sotto il titolo della slide finale
# uso: python3 anim7_maestre_schwa.py <cartella fotogrammi>   poi ffmpeg -r 25 -i f%04d.png ...
import sys, os, math, random
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
W, H, S, FPS, DUR = 1920, 420, 2, 25, 10.0
BG = (45, 38, 34); WHITE = (255, 255, 255); SKIN = (231, 201, 166)
PINK = (222, 92, 140); RED = (225, 55, 55); YELLOW = (250, 200, 70)
FB = "/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf"
FI = "/usr/share/fonts/truetype/crosextra/Carlito-Italic.ttf"
fb = ImageFont.truetype(FB, 72 * S); fi = ImageFont.truetype(FI, 54 * S)
fbig = lambda k: ImageFont.truetype(FB, max(1, int(72 * S * k)))

def ease(t): t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)
def back(t):  # piccolo rimbalzo
    t = max(0.0, min(1.0, t)); c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2
def lerp(a, b, t): return a + (b - a) * t
def wl(s, f=fb): return f.getlength(s) / S

X0, Y1, Y2, Y3 = 40, 70, 200, 320
PRE, SUF = "Servono ", " che scelgano i libri,"
W1, W2 = wl("maestre"), wl("maestre e maestri")
WS = wl("maestr") + wl("ɜ")

def star(d, cx, cy, r, col, rot=0):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + rot + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.45
        pts.append(((cx + rr * math.cos(a)) * S, (cy + rr * math.sin(a)) * S))
    d.polygon(pts, fill=col)

def heart(d, cx, cy, r, col):
    d.ellipse([(cx - r * 1.05) * S, (cy - r * 0.75) * S, (cx - r * 0.0) * S, (cy + r * 0.3) * S], fill=col)
    d.ellipse([(cx + r * 0.0) * S, (cy - r * 0.75) * S, (cx + r * 1.05) * S, (cy + r * 0.3) * S], fill=col)
    d.polygon([((cx - r * 1.0) * S, (cy - r * 0.1) * S), ((cx + r * 1.0) * S, (cy - r * 0.1) * S), (cx * S, (cy + r * 1.1) * S)], fill=col)

def stroke(d, a, b, k, w=11):
    if k <= 0: return
    x = lerp(a[0], b[0], k); y = lerp(a[1], b[1], k)
    d.line([(a[0] * S, a[1] * S), (x * S, y * S)], fill=RED, width=w * S)
    for p in (a, (x, y)):
        d.ellipse([(p[0] - w / 2) * S, (p[1] - w / 2) * S, (p[0] + w / 2) * S, (p[1] + w / 2) * S], fill=RED)

rnd = random.Random(7)
SPARK = [(rnd.uniform(-60, 60), rnd.uniform(-88, -60), rnd.uniform(7, 12), rnd.random() * 6) for _ in range(5)]
CONF = [(rnd.uniform(-20, 1.0), rnd.uniform(-88, -62), rnd.uniform(7, 12), rnd.random() * 6, k % 3) for k in range(11)]

def frame(t):
    img = Image.new("RGB", (W * S, H * S), BG); d = ImageDraw.Draw(img)
    d.text((X0 * S, Y1 * S), "Il riccio mangia quello che gli diamo.", font=fi, fill=SKIN, anchor="lm")
    d.text((X0 * S, Y3 * S), "non solo pennarelli rossi.", font=fb, fill=WHITE, anchor="lm")
    xw = X0 + wl(PRE)
    d.text((X0 * S, Y2 * S), PRE, font=fb, fill=WHITE, anchor="lm")
    # larghezza della parola che cambia, per far scorrere il resto della riga
    k1 = ease((t - 2.2) / 0.4); k2 = ease((t - 4.95) / 0.4)
    ww = lerp(lerp(W1, WS, k1), W2, k2)
    xe = xw + wl("maestr")
    if t < 5.35:
        col = WHITE if t < 2.2 else PINK
        d.text((xw * S, Y2 * S), "maestr", font=fb, fill=col, anchor="lm")
        ce = (xe + wl("e") / 2, Y2 + 4)
        if t < 2.6:  # la «e» finale, poi la X rossa
            a = 1 - ease((t - 2.2) / 0.4)
            ec = tuple(int(lerp(BG[i], WHITE[i], a)) for i in range(3))
            d.text((xe * S, Y2 * S), "e", font=fb, fill=ec, anchor="lm")
            r = 26
            if t < 2.4:
                stroke(d, (ce[0] - r, ce[1] - r), (ce[0] + r, ce[1] + r), ease((t - 1.2) / 0.35))
                stroke(d, (ce[0] + r, ce[1] - r), (ce[0] - r, ce[1] + r), ease((t - 1.6) / 0.35))
        if t >= 2.2:  # arriva lo schwa
            sc = back((t - 2.2) / 0.5)
            fs = fbig(max(0.05, sc))
            d.text(((xe + wl("ɜ") / 2) * S, (Y2 + 2) * S), "ɜ", font=fs, fill=PINK, anchor="mm")
            for (dx, dy, r, rot) in SPARK:
                kk = ease((t - 2.3) / 0.5) * (1 - ease((t - 3.6) / 0.6))
                if kk > 0: star(d, xe + 15 + dx, Y2 + dy * (0.6 + 0.4 * kk), r * kk, YELLOW, rot + t)
        # il pennarello rosso ondulato su «maestrɜ»
        if 4.4 <= t < 5.35:
            k = ease((t - 4.4) / 0.6)
            pts = [((xw - 8 + (WS + 16) * i / 40) * S, (Y2 + 4 + 8 * math.sin(i * 0.9)) * S) for i in range(int(40 * k) + 1)]
            if len(pts) > 1: d.line(pts, fill=RED, width=10 * S, joint="curve")
    else:  # «maestre e maestri»
        sc = back((t - 5.35) / 0.55)
        if sc > 0.02:
            f = fbig(sc)
            d.text(((xw + W2 / 2) * S, (Y2 + 2) * S), "maestre e maestri", font=f, fill=PINK, anchor="mm")
        for (fx, dy, r, rot, kind) in CONF:
            kk = ease((t - 5.45) / 0.5)
            tw = 0.75 + 0.25 * math.sin(t * 3 + rot)
            if kk <= 0: continue
            cx = xw + (fx + 20) / 21 * W2 if fx > 0 else xw + W2 * (fx + 20) / 20
            cy = Y2 + dy * kk
            if kind == 0: star(d, cx, cy, r * kk * tw, YELLOW, rot)
            elif kind == 1: heart(d, cx, cy, r * 0.8 * kk * tw, PINK)
            else: star(d, cx, cy, r * 0.7 * kk * tw, SKIN, rot)
    d.text(((xw + ww) * S, Y2 * S), SUF, font=fb, fill=WHITE, anchor="lm")
    return img.resize((W, H), Image.LANCZOS)

only = sys.argv[2:]
if only:
    for s in only: frame(float(s)).save(f"{OUT}/key_{s}.png")
else:
    for k in range(int(DUR * FPS)): frame(k / FPS).save(f"{OUT}/f{k:04d}.png")
