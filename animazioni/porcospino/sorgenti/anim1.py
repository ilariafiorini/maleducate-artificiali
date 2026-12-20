import sys, math, os
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from common import *

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
DUR = 17.0
pts, ang0 = make_spines()
N = len(pts)

def nearest(x, y):
    return int(np.argmin(((pts - [x, y]) ** 2).sum(1)))

prompt = [(2.0, "Idee", (835, 400)), (3.0, "per la cena", (815, 430)),
          (4.1, "sane", (760, 455)), (5.1, "leggere", (705, 475)),
          (6.1, "digeribili", (650, 495)), (7.1, "senza gonfiore", (600, 515))]
resp_words = ["verdure", "al vapore", "fibre", "yogurt", "probiotici"]
resp_pos = [(585, 505), (548, 532), (515, 508), (482, 540), (450, 515)]
resp = [(8.6 + 1.15 * i, w, pts[nearest(*p)].tolist(), nearest(*p)) for i, (w, p) in enumerate(zip(resp_words, resp_pos))]

def focus_at(t):
    keys = [(0, prompt[0][2])]
    for (t0, _, p) in prompt:
        keys.append((t0, None)); keys[-1] = (t0, p)
    for (t0, _, p, _) in resp:
        keys.append((t0, p))
    pos = keys[0][1]
    for i in range(1, len(keys)):
        t0, p = keys[i]
        if t >= t0:
            prev = pos
            k = ease((t - t0) / 0.7)
            pos = (lerp(prev[0], p[0], k), lerp(prev[1], p[1], k))
    return pos

ripples = [(t0, p) for (t0, _, p) in prompt]

glow = Image.new("RGBA", (360 * S, 360 * S), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
for r in range(180, 0, -6):
    a = int(110 * (1 - r / 180) ** 1.6)
    gd.ellipse([(180 - r) * S, (180 - r) * S, (180 + r) * S, (180 + r) * S], fill=(255, 190, 60, a))

ZONES = [("testa", (800, 290)), ("bocca", (1000, 520)), ("stomaco", (665, 548)), ("pancia", (470, 570))]

def frame(t):
    img = Image.new("RGB", (W * S, H * S), BG)
    d = ImageDraw.Draw(img)
    fade = ease(t / 1.0)
    draw_body(d)
    # pancia/stomaco tinted under-coat
    f = focus_at(t)
    in_play = t >= 1.8
    if in_play:
        img.paste(glow, (int((f[0] - 180) * S), int((f[1] - 180) * S)), glow)
    strength = 0.0 if t < 1.8 else min(1.0, (t - 1.8) / 0.6)
    sigma = 150
    dxy = pts - np.array(f)
    dist = np.hypot(dxy[:, 0], dxy[:, 1])
    target = np.arctan2(-dxy[:, 1], -dxy[:, 0])
    wgt = strength * np.exp(-(dist / sigma) ** 2)
    bump = np.zeros(N); jig = np.zeros(N)
    for (t0, c) in ripples:
        if t >= t0:
            dt = t - t0
            r = 330 * dt
            dc = np.hypot(pts[:, 0] - c[0], pts[:, 1] - c[1])
            b = np.exp(-((dc - r) / 30) ** 2) * math.exp(-dt * 1.1)
            bump += b
            jig += b * np.sin(dc * 0.08)
    hi = nearest(*f) if in_play else -1
    if t >= resp[0][0]:
        for (t0, w, p, idx) in resp:
            if t >= t0: hi = idx
    for i in range(N):
        x, y = pts[i]
        a = angle_lerp(ang0[i], target[i], min(0.9, wgt[i] * 1.1)) + 0.35 * jig[i]
        L = 34 * (1 + 0.45 * wgt[i]) + 16 * bump[i]
        wdt = 8 + 3 * bump[i]
        body, tip = spine_poly(x, y, a, L, wdt)
        if i == hi:
            d.polygon(body, fill=(225, 95, 30)); d.polygon(tip, fill=(255, 215, 90))
        else:
            d.polygon(body, fill=(92, 66, 50)); d.polygon(tip, fill=(236, 224, 200))
    draw_face(d, blink=1.0 if 12.0 < t < 12.15 else 0.0, mood=1.0)
    # zone labels
    for name, p in ZONES:
        d.text(sc(p), name, font=font(19, "i"), fill=(110, 90, 80), anchor="mm",
               stroke_width=4 * S, stroke_fill=BG)
    # focus marker
    if in_play:
        r = 9
        d.ellipse([sc((f[0] - r, f[1] - r)), sc((f[0] + r, f[1] + r))], outline=(200, 60, 20), width=3 * S)
    # response word pops
    for (t0, w, p, idx) in resp:
        if t >= t0:
            k = ease((t - t0) / 0.35)
            if t - t0 < 1.0:
                tx, ty = p[0] + 10, p[1] - 30 - 20 * k
                d.text(sc((tx, ty)), w, font=font(22, "b"), fill=(200, 70, 20), anchor="mm",
                       stroke_width=4 * S, stroke_fill=(255, 255, 255))
    # titles
    if t < 8.3:
        title = "1 · Il prompt arriva: ogni token nuovo fa venire la pelle d'oca a Pino"
        sub = "l'onda riorienta gli aculei verso il punto di massima probabilità"
    elif t < 14.6:
        title = "2 · La risposta: ogni parola è l'aculeo più vicino, il più probabile"
        sub = "il contesto ha già spostato il punto dalla testa alla pancia"
    else:
        title = "Il contesto naviga il corpo di Pino"
        sub = "dalla bocca allo stomaco alla pancia, un token alla volta"
    text_center(d, (W / 2, 42), title, 30, kind="b")
    text_center(d, (W / 2, 80), sub, 21, fill=(100, 85, 75), kind="i")
    # bottom panel
    d.rounded_rectangle([sc((30, 630)), sc((W - 30, 712))], radius=14 * S, fill=(255, 255, 255), outline=(210, 200, 190), width=2 * S)
    d.text(sc((50, 652)), "Prompt", font=font(17, "b"), fill=(120, 100, 90), anchor="lm")
    d.text(sc((50, 691)), "Risposta", font=font(17, "b"), fill=(200, 70, 20), anchor="lm")
    x = 150
    for (t0, w, p) in prompt:
        if t >= t0:
            x = chip(d, x, 652, w, size=18, fill=(248, 244, 236), outline=(150, 130, 115)) + 8
    x = 150
    for (t0, w, p, idx) in resp:
        if t >= t0:
            x = chip(d, x, 691, w, size=18, fill=(255, 236, 214), outline=(225, 95, 30), color=(160, 50, 10)) + 8
    out = finish(img)
    if fade < 1:
        out = Image.blend(Image.new("RGB", (W, H), BG), out, fade)
    return out

only = sys.argv[2:] 
if only:
    for s in only:
        frame(float(s)).save(f"{OUT}/key_{s}.png")
else:
    n = int(DUR * FPS)
    for k in range(n):
        frame(k / FPS).save(f"{OUT}/f{k:04d}.png")
