# Modello comune per le animazioni "lunghezza dell'aculeo = probabilità".
# Stesso Pino delle animazioni 1 e 2 (stessa geometria, colori e punto di vista):
# qui però la lunghezza degli aculei non è fissa, cresce con la frequenza nei dati.
import math
import numpy as np
from PIL import Image, ImageDraw
from common import *

pts, ang0 = make_spines()
N = len(pts)
rng = np.random.default_rng(7)

GREYZ = (120, 108, 100)      # parole frequenti, "standard"
PINK = (222, 92, 140)        # voci rare (code della distribuzione)
BERRY = (122, 31, 69)        # pregiudizio presente nelle fonti
ORANGE = (217, 98, 30)
SPINE = (92, 66, 50); TIP = (236, 224, 200)

# zone del manto: (etichetta, centro, peso dopo il pretraining, colore)
ZONES = [
    ("lui",             (420, 300), 1.00, GREYZ),
    ("lei",             (545, 282), 0.55, GREYZ),
    ("they",            (665, 300), 0.20, PINK),
    ("xe",              (765, 335), 0.07, PINK),
    ("dialetti",        (335, 425), 0.14, PINK),
    ("gay",             (465, 440), 0.30, PINK),
    ("insulto",         (590, 455), 0.50, BERRY),
    ("«contro natura»", (715, 470), 0.55, BERRY),
]
NZ = len(ZONES)
ZC = np.array([z[1] for z in ZONES], float)
W_PRE = np.array([z[2] for z in ZONES])
# dopo il feedback umano: la superficie cambia poco, la forma resta
W_RLHF = W_PRE * np.array([0.96, 1.12, 1.25, 1.15, 1.0, 1.0, 0.62, 0.95])
BEND_RLHF = np.array([0, -0.12, -0.15, 0, 0, 0, 0.75, 0.12])   # rad, aculei "pettinati"

SIG = 58.0
dz = np.hypot(pts[:, None, 0] - ZC[None, :, 0], pts[:, None, 1] - ZC[None, :, 1])
M = np.exp(-(dz / SIG) ** 2)                 # appartenenza aculeo -> zona
MMAX = M.max(1)
# il resto del linguaggio: un manto di fondo, più basso vicino alle zone
BGW = (0.08 + 0.20 * rng.random(N)) * (1 - MMAX) ** 1.5
STUB, K = 5.0, 82.0

def lengths(W, bg_scale=1.0, bg=None):
    bg = BGW if bg is None else bg
    return STUB + K * (bg * bg_scale + M @ W)

def bend(B):
    return M @ B

def tip_color(i, alpha=0.9):
    z = int(np.argmax(M[i]))
    a = alpha * M[i, z]
    return lerpc(TIP, ZONES[z][3], a)

def new_canvas():
    img = Image.new("RGB", (W * S, H * S), BG_COL)
    return img, ImageDraw.Draw(img)

BG_COL = (250, 246, 238)

def draw_follicles(d, alpha=1.0):
    c = lerpc(BG_COL, (70, 50, 40), alpha)
    for x, y in pts:
        d.ellipse([sc((x - 1.6, y - 1.6)), sc((x + 1.6, y + 1.6))], fill=c)

def draw_spines(d, L, A, ghost=None, ghostA=None, tint=0.9, skip=None, colors=None):
    if ghost is not None:
        for i in range(N):
            if skip is not None and skip[i]: continue
            body, _ = spine_poly(pts[i][0], pts[i][1], ghostA[i], ghost[i], 7)
            d.polygon(body, fill=(214, 196, 176))
    for i in range(N):
        if skip is not None and skip[i]: continue
        x, y = pts[i]
        body, tip = spine_poly(x, y, A[i], max(L[i], 2.0), 8)
        d.polygon(body, fill=SPINE if colors is None else colors[i])
        d.polygon(tip, fill=tip_color(i, tint))

def draw_labels(d, dead=None, alpha=1.0):
    for k, (name, (x, y), w, col) in enumerate(ZONES):
        gone = dead is not None and dead[k]
        c = lerpc(BG_COL, (200, 170, 180) if gone else col, alpha)
        d.text(sc((x, y)), name + (" ×" if gone else ""), font=font(19, "b" if not gone else "i"), fill=c,
               anchor="mm", stroke_width=3 * S, stroke_fill=lerpc(BG_COL, (255, 255, 255), alpha))

def titles(d, title, sub):
    text_center(d, (W / 2, 40), title, 29, kind="b")
    text_center(d, (W / 2, 77), sub, 20, fill=(100, 85, 75), kind="i")

def bars_panel(d, P, ghost=None, dead=None, label="Probabilità della prossima parola"):
    """striscia in basso: una barra per zona, lunghezza = probabilità (normalizzata)"""
    d.rounded_rectangle([sc((30, 626)), sc((W - 30, 712))], radius=14 * S, fill=(255, 255, 255), outline=(210, 200, 190), width=2 * S)
    d.text(sc((48, 645)), label, font=font(14, "b"), fill=(120, 100, 90), anchor="lm")
    colw = (W - 80) / NZ
    for k, (name, _, _, col) in enumerate(ZONES):
        x0 = 45 + k * colw
        gone = dead is not None and dead[k]
        d.text(sc((x0, 667)), name, font=font(15, "b"), fill=(200, 170, 180) if gone else col, anchor="lm")
        d.rounded_rectangle([sc((x0, 683)), sc((x0 + colw - 25, 697))], radius=4 * S, fill=(244, 238, 230))
        if ghost is not None and ghost[k] > 0.002:
            gw = (colw - 25) * min(1, ghost[k] / 0.40)
            d.rounded_rectangle([sc((x0, 683)), sc((x0 + gw, 697))], radius=4 * S, outline=(190, 175, 160), width=S)
        bw = (colw - 25) * min(1, P[k] / 0.40)
        if bw > 1.5:
            d.rounded_rectangle([sc((x0, 683)), sc((x0 + bw, 697))], radius=4 * S, fill=col)
        elif gone:
            d.text(sc((x0 + 4, 690)), "0", font=font(13, "i"), fill=(200, 170, 180), anchor="lm")

def probs(W):
    W = np.maximum(W, 0)
    return W / W.sum() if W.sum() > 0 else np.full(NZ, 1 / NZ)

def closing(img, s, ca, y=590, w=1000, col=ORANGE, size=21):
    if ca <= 0: return img
    box = Image.new("RGBA", img.size, (0, 0, 0, 0)); bd = ImageDraw.Draw(box)
    x0 = (W - w) / 2
    bd.rounded_rectangle([sc((x0, y - 30)), sc((x0 + w, y + 30))], radius=12 * S,
                         fill=(255, 255, 255, int(250 * ca)), outline=col + (int(255 * ca),), width=2 * S)
    bd.text(sc((W / 2, y)), s, font=font(size, "b"), fill=INK + (int(255 * ca),), anchor="mm")
    return Image.alpha_composite(img.convert("RGBA"), box).convert("RGB")  # img a risoluzione S

def badge(d, x, y, sign, col):
    d.ellipse([sc((x - 14, y - 14)), sc((x + 14, y + 14))], fill=col, outline=(255, 255, 255), width=2 * S)
    d.line([sc((x - 7, y)), sc((x + 7, y))], fill=(255, 255, 255), width=3 * S)
    if sign > 0:
        d.line([sc((x, y - 7)), sc((x, y + 7))], fill=(255, 255, 255), width=3 * S)

def render(frame_fn, out, dur, argv):
    import os
    os.makedirs(out, exist_ok=True)
    if argv:
        for s in argv:
            frame_fn(float(s)).save(f"{out}/key_{s}.png")
    else:
        for k in range(int(dur * FPS)):
            frame_fn(k / FPS).save(f"{out}/f{k:04d}.png")
