# Dinamica 3 · "Il riccio che mangia se stesso": model collapse (Shumailov et al. 2024), illustrativo
import sys, os, math
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import W, H, S, FPS, font, BG, INK, ease, lerp, lerpc, sc

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
K = 34                       # "voci": categorie della distribuzione
ranks = np.arange(1, K + 1)
# distribuzione a campana asimmetrica: centro "standard", code rare ai lati
x = np.linspace(-2.6, 2.6, K)
p0 = np.exp(-x**2 / 1.3) + 0.018
p0 /= p0.sum()
rng = np.random.default_rng(11)
GENS = 9
# illustrativo: a ogni generazione la distribuzione si "affila" (le parole probabili
# diventano piu probabili) e le voci sotto soglia non vengono piu campionate
P = []
for g in range(GENS + 1):
    p = p0 ** (1 + 0.22 * g) * (1 + 0.025 * g * rng.standard_normal(K).clip(-1, 1) * (g > 0))
    p /= p.sum()
    if g > 0: p[p < 0.0042] = 0
    p /= p.sum()
    P.append(p)
P = np.array(P)
TAIL = np.abs(x) > 1.35       # code: voci rare
LABELS = {0: "xe", 3: "dialetti", 7: "they", K-1: "neopronomi", K-4: "lingue minori", K-8: "voci queer"}

T0 = 2.4; STEP = 1.25; DUR = T0 + GENS * STEP + 4.2
PINK = (222, 92, 140); GREY = (150, 140, 134); BLUE = (59, 110, 165); ORANGE = (217, 98, 30)
X0, X1, YB, HMAX = 150, 1130, 530, 330
bw = (X1 - X0) / K

def frame(t):
    im = Image.new("RGB", (W * S, H * S), BG); d = ImageDraw.Draw(im)
    def text(xy, s, f, fill=INK, anchor="mm"):
        d.text(sc(xy), s, font=f, fill=fill, anchor=anchor)
    text((640, 40), "Il riccio che mangia se stesso", font(26, "b"))
    text((640, 72), "ogni generazione impara dal testo scritto dalla precedente", font(15, "i"), (110, 100, 94))
    # generazione corrente (interpolata)
    gf = max(0.0, (t - T0) / STEP); g = min(GENS, int(gf)); k = ease(gf - g) if g < GENS else 0
    pc = P[g] if g >= GENS else P[g] * (1 - k) + P[g + 1] * k
    scale = HMAX / pc.max()
    d.line([sc((X0 - 10, YB)), sc((X1 + 10, YB))], fill=(200, 190, 180), width=2 * S)
    for i in range(K):
        h = pc[i] * scale
        col = PINK if TAIL[i] else GREY
        if h > 0.4:
            d.rounded_rectangle([sc((X0 + i * bw + 3, YB - h)), sc((X0 + (i + 1) * bw - 3, YB))], radius=3 * S, fill=col)
        else:
            # voce sparita: segnaposto tratteggiato
            cx = X0 + (i + 0.5) * bw
            for yy in range(int(YB - 26), int(YB - 2), 6):
                d.line([sc((cx, yy)), sc((cx, yy + 3))], fill=(200, 160, 175) if TAIL[i] else (190, 180, 172), width=S)
    # etichette delle code
    a = 1 - ease((t - T0 - 1.2) / 3.0)
    for i, lab in LABELS.items():
        cx = X0 + (i + 0.5) * bw
        alive = pc[i] * scale > 0.4
        col = PINK if alive else (205, 175, 185)
        text((cx, YB + 22 + (i % 2) * 20), lab + ("" if alive else " ×"), font(13, "b" if alive else "r"), col)
    text((X0 + (K / 2) * bw, YB + 66), "testo «standard», frequente", font(14, "i"), (110, 100, 94))
    # contatore
    d.rounded_rectangle([sc((40, 110)), sc((300, 176))], radius=10 * S, fill=(255, 255, 255), outline=(215, 205, 195), width=S)
    text((60, 130), "Generazione", font(14, "b"), (110, 100, 94), "lm")
    text((60, 157), f"{min(GENS, int(gf))}" + (" · dati umani originali" if gf < 1 else " · dati sintetici"), font(15, "b"), ORANGE if gf >= 1 else INK, "lm")
    alive_tail = int(((pc * scale > 0.4) & TAIL).sum()); tot_tail = int(TAIL.sum())
    d.rounded_rectangle([sc((980, 110)), sc((1240, 176))], radius=10 * S, fill=(255, 255, 255), outline=(215, 205, 195), width=S)
    text((1000, 130), "voci rare ancora presenti", font(14, "b"), (110, 100, 94), "lm")
    text((1000, 157), f"{alive_tail} su {tot_tail}", font(18, "b"), PINK, "lm")
    # chiusa
    ca = ease((t - (T0 + GENS * STEP + 0.4)) / 0.8)
    if ca > 0:
        box = Image.new("RGBA", im.size, (0, 0, 0, 0)); bd = ImageDraw.Draw(box)
        bd.rounded_rectangle([sc((190, 640)), sc((1090, 700))], radius=12 * S, fill=(255, 255, 255, int(255 * ca)), outline=PINK + (int(255 * ca),), width=2 * S)
        bd.text(sc((640, 670)), "Le code spariscono per prime. E nelle code ci sono le minoranze.", font=font(20, "b"), fill=INK + (int(255 * ca),), anchor="mm")
        im = Image.alpha_composite(im.convert("RGBA"), box).convert("RGB")
    return im.resize((W, H), Image.LANCZOS)

n = int(DUR * FPS)
for f in range(n):
    frame(f / FPS).save(f"{OUT}/f{f:04d}.png")
print("frames", n, "tail alive per gen", [int(((P[g] * (330 / P[0].max()) > 0.4) & TAIL).sum()) for g in range(GENS + 1)])
