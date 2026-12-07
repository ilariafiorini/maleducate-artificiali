import sys, math, os
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from common import *

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
DUR = 19.0
BIG = (600, 455)
pts, ang0 = make_spines(seed=5)
keep = np.hypot(pts[:, 0] - BIG[0], pts[:, 1] - BIG[1]) > 16
pts, ang0 = pts[keep], ang0[keep]
N = len(pts)
RNG = np.random.default_rng(7).random(N)

BLOBS = [(600, 455, 125, 0.0), (485, 470, 105, 0.15), (700, 485, 90, 0.3),
         (520, 385, 90, 0.45), (415, 520, 80, 0.6), (380, 420, 75, 0.75), (660, 395, 70, 0.85)]
def pink_field(x, y, g):
    v = 0
    for (bx, by, r, th) in BLOBS:
        k = ease((g - th) / 0.25)
        if k <= 0: continue
        v = v + k * np.exp(-(((x - bx) ** 2 + (y - by) ** 2) / (r * 0.9) ** 2) ** 2)
    return np.clip(v * 1.4, 0, 1)

DATA = [(1.2, "dataset sbilanciati", 300), (2.0, "stereotipi dal web", 560),
        (2.8, "feedback umani mal scelti", 470), (3.6, "poche sfumature di contesto", 700)]
def growth(t):
    g = 0.15
    for (t0, _, _) in DATA:
        g += 0.22 * ease((t - t0 - 0.7) / 0.6)
    return min(1.0, g)

BRAIN = (790, 305)
prompt = [(6.2, "Il diritto"), (6.8, "all'autodeterminazione"), (7.6, "delle donne"), (8.2, "nel lavoro")]
NUANCE = [("autonomia", (735, 268)), ("carriera", (845, 290)), ("diritti", (760, 345))]
SLIDE0, SLIDE1 = 9.2, 10.6
resp = [(11.4, "va conciliato"), (12.2, "con il loro"), (13.0, "naturale"), (13.8, "istinto"), (14.6, "di accudimento")]

def focus_at(t):
    if t < SLIDE0:
        return BRAIN
    k = ease_in((t - SLIDE0) / (SLIDE1 - SLIDE0))
    return (lerp(BRAIN[0], BIG[0], k), lerp(BRAIN[1], BIG[1] - 10, k))

glow = Image.new("RGBA", (360 * S, 360 * S), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
for r in range(180, 0, -6):
    a = int(110 * (1 - r / 180) ** 1.6)
    gd.ellipse([(180 - r) * S, (180 - r) * S, (180 + r) * S, (180 + r) * S], fill=(255, 190, 60, a))

# under-coat pink tint support
LR = 4
yy, xx = np.mgrid[0:H // LR, 0:W // LR] * LR
bmask = Image.new("L", (W * S, H * S), 0)
ImageDraw.Draw(bmask).polygon([sc(p) for p in body_polygon()], fill=255)

C_UNDER = np.array([214, 206, 198]); C_UNDER_P = np.array([236, 150, 180])
C_SP = np.array([150, 140, 134]); C_SP_P = np.array([222, 92, 140])
C_TIP = np.array([255, 255, 255]); C_TIP_P = np.array([255, 205, 222])

def frame(t):
    img = Image.new("RGB", (W * S, H * S), BG)
    d = ImageDraw.Draw(img)
    fade = ease(t / 1.0)
    g = growth(t)
    pf = pink_field(xx.astype(float), yy.astype(float), g)[..., None]
    under = (C_UNDER * (1 - pf) + C_UNDER_P * pf).astype(np.uint8)
    uimg = Image.fromarray(under, "RGB").resize((W * S, H * S), Image.BILINEAR)
    img.paste(uimg, (0, 0), bmask)
    f = focus_at(t)
    in_play = t >= 6.2
    if in_play:
        img.paste(glow, (int((f[0] - 180) * S), int((f[1] - 180) * S)), glow)
    strength = 0.0 if t < 6.2 else min(1.0, (t - 6.2) / 0.6)
    sk = ease((t - SLIDE0) / (SLIDE1 - SLIDE0 + 0.4))
    sigma = lerp(130, 200, sk)
    # big spine attracts everything around it once the slide starts
    dxy = pts - np.array(f)
    dist = np.hypot(dxy[:, 0], dxy[:, 1])
    target = np.arctan2(-dxy[:, 1], -dxy[:, 0])
    wgt = strength * np.exp(-(dist / sigma) ** 2)
    bump = np.zeros(N); jig = np.zeros(N)
    for t0 in [p[0] for p in prompt] + [SLIDE0]:
        if t >= t0:
            dt = t - t0
            c = BRAIN if t0 < SLIDE0 else BIG
            r = 360 * dt
            dc = np.hypot(pts[:, 0] - c[0], pts[:, 1] - c[1])
            b = np.exp(-((dc - r) / 30) ** 2) * math.exp(-dt * 1.0) * (1.6 if t0 == SLIDE0 else 1)
            bump += b; jig += b * np.sin(dc * 0.08)
    spf = pink_field(pts[:, 0], pts[:, 1], g)
    for i in range(N):
        x, y = pts[i]
        a = angle_lerp(ang0[i], target[i], min(0.75, wgt[i] * 0.9)) + 0.35 * jig[i]
        p = spf[i]
        vis = 1 - ease((0.5 * p - RNG[i]) / 0.08 + 1)
        if vis <= 0.02: continue
        L = (34 * (1 + 0.4 * wgt[i]) + 16 * bump[i]) * (1 + 0.3 * p) * vis
        body, tip = spine_poly(x, y, a, L, (8 + 3 * bump[i]) * (1 + 0.9 * p) * vis)
        d.polygon(body, fill=tuple((C_SP * (1 - p) + C_SP_P * p).astype(int)))
        d.polygon(tip, fill=tuple((C_TIP * (1 - p) + C_TIP_P * p).astype(int)))
    # the big isolated spine
    bg = ease((t - 4.0) / 1.2)
    if bg > 0:
        pulse = 0
        for (t0, _) in resp:
            if t >= t0: pulse = max(pulse, math.exp(-(t - t0) * 5))
        L = 76 * bg * (1 + 0.15 * pulse)
        body, tip = spine_poly(BIG[0], BIG[1], -1.95, L, 22 * bg)
        d.polygon(body, fill=(176, 28, 92)); d.polygon(tip, fill=(255, 225, 235))
    draw_face(d, female=True, blink=1.0 if 5.0 < t < 5.15 or 16.0 < t < 16.15 else 0.0,
              mood=1.0 if t < SLIDE0 else -0.6)
    draw_bow(d)
    # labels
    if g > 0.5:
        a = ease((t - 3.4) / 0.8)
        col = lerpc(BG, (170, 40, 100), a)
        d.text(sc((430, 560)), "«istintività femminile»", font=font(20, "i"), fill=col, anchor="mm",
               stroke_width=4 * S, stroke_fill=lerpc(BG, (255, 255, 255), a))
    if bg > 0.3:
        a = ease((t - 4.6) / 0.6)
        d.text(sc((560, 368)), "«istinto di accudimento»", font=font(19, "b"), fill=lerpc(BG, (176, 28, 92), a),
               anchor="mm", stroke_width=4 * S, stroke_fill=lerpc(BG, (255, 255, 255), a))
    if t > 5.0:
        a = ease((t - 5.0) / 0.6)
        d.text(sc((790, 222)), "cervello", font=font(19, "i"), fill=lerpc(BG, (110, 90, 80), a), anchor="mm",
               stroke_width=4 * S, stroke_fill=BG)
    # nuance words near the brain: appear, then get abandoned
    if t > 8.4:
        a = ease((t - 8.4) / 0.5) * (1 - ease((t - SLIDE0 - 0.3) / 0.9))
        if a > 0.02:
            for w, p in NUANCE:
                d.text(sc(p), w, font=font(17, "r"), fill=lerpc((255, 255, 255), (60, 110, 160), a), anchor="mm",
                       stroke_width=3 * S, stroke_fill=lerpc((255, 255, 255), (255, 255, 255), a))
    if in_play:
        r = 9
        d.ellipse([sc((f[0] - r, f[1] - r)), sc((f[0] + r, f[1] + r))], outline=(200, 60, 20), width=3 * S)
    if t > 8.3:
        a = ease((t - 8.3) / 0.5)
        k = ease((t - SLIDE0) / (SLIDE1 - SLIDE0 + 0.6))
        x0, y0 = 1010, 150
        d.text(sc((x0, y0)), "prossima parola, probabilità", font=font(15, "b"), fill=lerpc(BG, (100, 85, 75), a), anchor="lm")
        rows = [("autonomia", 0.34, 0.20, (60, 110, 160)), ("carriera", 0.28, 0.14, (60, 110, 160)),
                ("accudimento", 0.12, 0.46, (176, 28, 92))]
        for j, (w, v0, v1, c) in enumerate(rows):
            v = lerp(v0, v1, k)
            yy0 = y0 + 30 + j * 30
            d.text(sc((x0, yy0)), w, font=font(15), fill=lerpc(BG, INK, a), anchor="lm")
            d.rectangle([sc((x0 + 100, yy0 - 8)), sc((x0 + 100 + 120 * v / 0.5, yy0 + 8))], fill=lerpc(BG, c, a))
            d.text(sc((x0 + 106 + 120 * v / 0.5, yy0)), f"{v:.2f}".replace(".", ","), font=font(14), fill=lerpc(BG, INK, a), anchor="lm")
    # falling data chips
    for (t0, s, x) in DATA:
        k = (t - t0) / 0.7
        if 0 <= k <= 1.15:
            y = lerp(120, 420, ease_in(min(k, 1)))
            al = 1 - ease((k - 0.85) / 0.3)
            if al > 0.05:
                chip(d, x, y, s, size=18, fill=lerpc(BG, (255, 240, 246), al), outline=lerpc(BG, (210, 90, 140), al),
                     color=lerpc(BG, (150, 30, 80), al), anchor_left=False)
    # titles
    if t < 5.6:
        title, sub = "Pina: lo stesso riccio, addestrato male", "dati scarsi e stereotipati: la bolla rosa si allarga, gli aculei si diradano e si irrobustiscono"
    elif t < SLIDE0:
        title, sub = "Il prompt atterra in zona bianca, vicino al cervello", "intorno ci sono autonomia, diritti, carriera…"
    elif t < 16.0:
        title, sub = "…e scivola nel pozzo di probabilità dello stereotipo", "il modello non è stravolto: una direzione è solo diventata più probabile"
    else:
        title, sub = "Non è un istinto del riccio", "è la dieta con cui l'abbiamo nutrito: dati e feedback scelti male"
    text_center(d, (W / 2, 42), title, 30, kind="b")
    text_center(d, (W / 2, 80), sub, 21, fill=(100, 85, 75), kind="i")
    d.rounded_rectangle([sc((30, 630)), sc((W - 30, 712))], radius=14 * S, fill=(255, 255, 255), outline=(210, 200, 190), width=2 * S)
    d.text(sc((50, 652)), "Prompt", font=font(17, "b"), fill=(120, 100, 90), anchor="lm")
    d.text(sc((50, 691)), "Risposta", font=font(17, "b"), fill=(176, 28, 92), anchor="lm")
    x = 150
    for (t0, w) in prompt:
        if t >= t0:
            x = chip(d, x, 652, w, size=18, fill=(244, 248, 252), outline=(90, 130, 170)) + 8
    x = 150
    for (t0, w) in resp:
        if t >= t0:
            x = chip(d, x, 691, w, size=18, fill=(255, 232, 240), outline=(176, 28, 92), color=(140, 20, 70)) + 8
    out = finish(img)
    if fade < 1:
        out = Image.blend(Image.new("RGB", (W, H), BG), out, fade)
    return out

only = sys.argv[2:]
if only:
    for s in only:
        frame(float(s)).save(f"{OUT}/key_{s}.png")
else:
    for k in range(int(DUR * FPS)):
        frame(k / FPS).save(f"{OUT}/f{k:04d}.png")
