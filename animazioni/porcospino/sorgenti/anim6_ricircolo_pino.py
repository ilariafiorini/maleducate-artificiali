# Serie B · b) Pino impara da Pino: addestramento su dati generati (illustrativo, cf. Shumailov et al. 2024)
# Si raccorda con anim3_ricircolo.py (stessa dinamica vista come istogramma).
import sys, os, math, random
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from aculei import *

OUT = sys.argv[1]
GENS, T0, STEP = 6, 2.6, 2.1
T_END = T0 + GENS * STEP
DUR = T_END + 5.5
THR = 0.045
W0 = W_RLHF.copy(); A0 = ang0 + bend(BEND_RLHF)
RARE = [2, 3, 4, 5]

def zone_w(g):
    return (W0 / W0.max()) ** (1 + 0.4 * g) * W0.max() * (1 + 0.06 * g)
def bg_w(g):
    return 0.28 * (BGW / 0.28) ** (1 + 0.4 * g)
def F(g):
    return bg_w(g) + M @ zone_w(g)

FG = [F(g) for g in range(GENS + 1)]
DEATH = np.full(N, 99)
for g in range(1, GENS + 1):
    DEATH[(FG[g] < THR) & (DEATH == 99)] = g
ZDEATH = [next((g for g in range(1, GENS + 1) if zone_w(g)[k] < THR), 99) for k in range(NZ)]
rng2 = np.random.default_rng(21)
NOISE = rng2.standard_normal((GENS + 1, N)) * 0.07
NOISE[0] = 0
DRIFT = np.cumsum(NOISE, 0)          # gli errori si sommano di generazione in generazione
FALL_V = rng2.uniform(0.8, 1.2, N); FALL_R = rng2.uniform(-2.5, 2.5, N)
NOSE = (1062, 452)

def chips_for(g):
    w = zone_w(g - 1); alive = [k for k in range(NZ) if w[k] >= THR]
    alive.sort(key=lambda k: -w[k])
    return alive[:3]

def frame(t):
    img, d = new_canvas()
    draw_body(d)
    gf = max(0.0, (t - T0) / STEP); g = min(GENS, int(gf)); k = ease(min(1.0, (gf - g) / 0.6)) if g < GENS else 0
    Fc = FG[g] if g >= GENS else FG[g] * (1 - k) + FG[g + 1] * k
    L = STUB + K * Fc
    Dr = DRIFT[g] if g >= GENS else DRIFT[g] * (1 - k) + DRIFT[g + 1] * k
    A = A0 + Dr
    dead_now = DEATH <= gf + 1e-9
    err = np.clip(np.abs(Dr) * 3, 0, 1)
    cols = [lerpc(SPINE, (168, 82, 45), err[i] * 0.8) for i in range(N)]
    draw_follicles(d, 0.6)
    draw_spines(d, L, A, skip=dead_now, colors=cols)
    # aculei che cadono
    for i in np.where(dead_now)[0]:
        u = t - (T0 + DEATH[i] * STEP)
        if 0 <= u < 1.4:
            x, y = pts[i]
            Lb = STUB + K * FG[DEATH[i] - 1][i]
            yy = y + 0.5 * 800 * (u * FALL_V[i]) ** 2
            body, tip = spine_poly(x + 18 * u * FALL_R[i], yy, A0[i] + FALL_R[i] * u, Lb, 8)
            al = 1 - ease((u - 0.7) / 0.7)
            d.polygon(body, fill=lerpc(BG_COL, SPINE, al)); d.polygon(tip, fill=lerpc(BG_COL, tip_color(i), al))
    draw_face(d, blink=1.0 if 8.0 < t < 8.15 else 0.0, mood=1.0)
    zdead = [ZDEATH[k] <= gf + 1e-9 for k in range(NZ)]
    draw_labels(d, dead=zdead)
    # il testo generato esce dalla bocca e torna nei dati
    for gg in range(1, GENS + 1):
        ts = T0 + (gg - 1) * STEP + 0.25
        for j, kz in enumerate(chips_for(gg)):
            u = (t - ts - 0.22 * j) / 1.35
            if 0 <= u <= 1:
                e = ease(u)
                tx, ty = ZC[kz]
                cx, cy = 900, 95
                x = (1 - e) ** 2 * NOSE[0] + 2 * (1 - e) * e * cx + e * e * tx
                y = (1 - e) ** 2 * NOSE[1] + 2 * (1 - e) * e * cy + e * e * (ty - 30)
                a = ease(u / 0.15) * (1 - ease((u - 0.85) / 0.15))
                chip(d, x, y, ZONES[kz][0], size=15, fill=lerpc(BG_COL, (255, 236, 214), a),
                     outline=lerpc(BG_COL, ORANGE, a), color=lerpc(BG_COL, (160, 50, 10), a), kind="b", anchor_left=False)
    # contatori (come nell'animazione del ricircolo)
    d.rounded_rectangle([sc((40, 110)), sc((300, 176))], radius=10 * S, fill=(255, 255, 255), outline=(215, 205, 195), width=S)
    d.text(sc((60, 130)), "Generazione", font=font(14, "b"), fill=(110, 100, 94), anchor="lm")
    d.text(sc((60, 157)), f"{g}" + (" · dati umani originali" if gf < 1 else " · dati generati"), font=font(15, "b"),
           fill=ORANGE if gf >= 1 else INK, anchor="lm")
    alive = sum(1 for k in RARE if not zdead[k])
    d.rounded_rectangle([sc((980, 110)), sc((1240, 176))], radius=10 * S, fill=(255, 255, 255), outline=(215, 205, 195), width=S)
    d.text(sc((1000, 130)), "voci rare ancora presenti", font=font(14, "b"), fill=(110, 100, 94), anchor="lm")
    d.text(sc((1000, 157)), f"{alive} su {len(RARE)}", font=font(18, "b"), fill=PINK, anchor="lm")
    if t < T_END + 0.3:
        titles(d, "Pino impara da Pino",
               "il testo generato torna nei dati: ogni generazione si nutre della precedente")
    else:
        titles(d, "Gli aculei lunghi si allungano, quelli corti cadono",
               "meno varietà, e gli errori di una generazione diventano i dati della successiva")
    Wg = zone_w(g) if g >= GENS else zone_w(g) * (1 - k) + zone_w(g + 1) * k
    Wg = np.where(np.array(zdead), 0, Wg)
    bars_panel(d, probs(Wg), ghost=probs(W0) if gf >= 1 else None, dead=zdead)
    img = closing(img, "Il riccio che mangia se stesso: meno voci, più errori.",
                  ease((t - T_END - 1.2) / 0.7), y=575, w=760)
    out = finish(img)
    fade = ease(t / 0.8)
    if fade < 1:
        out = Image.blend(Image.new("RGB", (W, H), BG_COL), out, fade)
    return out

print("morte zone per generazione:", dict(zip([z[0] for z in ZONES], ZDEATH)), "aculei caduti:", int((DEATH < 99).sum()), "su", N)
render(frame, OUT, DUR, sys.argv[2:])
