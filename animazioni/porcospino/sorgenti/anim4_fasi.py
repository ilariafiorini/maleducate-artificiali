# Serie A · Come cresce il manto di Pino: nudo, pretraining, feedback umano (illustrativo)
import sys, os, math, random
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from aculei import *

OUT = sys.argv[1]
T_PRE, T_PRE_END, T_RLHF, T_RLHF_END, DUR = 5.0, 15.5, 18.5, 26.0, 31.0

# "gocce" di testo che cadono sul manto: tante dove la parola è frequente nei dati
rnd = random.Random(5)
DROPS = []
for k, (name, c, w, col) in enumerate(ZONES):
    n = max(1, round(w * 12))
    for j in range(n):
        t0 = T_PRE + 0.6 + (T_PRE_END - T_PRE - 2.4) * (j + rnd.random() * 0.8) / n
        DROPS.append((t0, k, c[0] + rnd.uniform(-35, 35), c[1] + rnd.uniform(-20, 20)))
FALL = 0.9
DROPS.sort()
NDROP = np.array([sum(1 for d in DROPS if d[1] == k) for k in range(NZ)])

def zone_weights(t):
    """peso di ogni zona: cresce di un passo a ogni goccia atterrata"""
    W = np.zeros(NZ)
    for (t0, k, x, y) in DROPS:
        W[k] += ease((t - t0 - FALL) / 0.6)
    return W_PRE * W / NDROP

FEED = [  # (tempo, zona, segno): le persone annotatrici premiano o scartano
    (T_RLHF + 0.5, 6, -1), (T_RLHF + 1.5, 1, +1), (T_RLHF + 2.5, 2, +1),
    (T_RLHF + 3.5, 6, -1), (T_RLHF + 4.5, 7, -1), (T_RLHF + 5.3, 3, +1)]

def frame(t):
    img, d = new_canvas()
    draw_body(d)
    rl = ease((t - T_RLHF - 0.5) / (T_RLHF_END - T_RLHF - 1.0))
    if t < T_PRE:
        Wz = np.zeros(NZ); bgs = 0.0
    else:
        Wz = zone_weights(t)
        bgs = ease((t - T_PRE - 0.5) / (T_PRE_END - T_PRE - 1.0))
    if t >= T_RLHF:
        Wz = W_PRE + (W_RLHF - W_PRE) * rl
    L = lengths(Wz, bgs)
    A = ang0 + bend(BEND_RLHF) * rl
    ghost = lengths(W_PRE, 1.0) if t >= T_RLHF else None
    if t < T_PRE + 0.4:
        draw_follicles(d, 1.0)
    draw_spines(d, L, A, ghost=ghost, ghostA=ang0)
    draw_face(d, blink=1.0 if 9.0 < t < 9.15 or 22.0 < t < 22.15 else 0.0, mood=1.0)
    draw_labels(d, alpha=ease((t - 1.5) / 0.8))
    # gocce di testo
    for (t0, k, x, y) in DROPS:
        if t0 <= t < t0 + FALL + 0.35:
            u = min(1.0, (t - t0) / FALL)
            yy = lerp(105, y, u * u)
            a = 1 - ease((t - t0 - FALL) / 0.35)
            col = lerpc(BG_COL, ZONES[k][3], a)
            d.text(sc((x, yy)), ZONES[k][0], font=font(16, "b"), fill=col, anchor="mm",
                   stroke_width=2 * S, stroke_fill=lerpc(BG_COL, (255, 255, 255), a))
    # feedback umano
    for (t0, k, sg) in FEED:
        if t0 <= t < t0 + 2.2:
            a = ease((t - t0) / 0.25) * (1 - ease((t - t0 - 1.8) / 0.4))
            x, y = ZC[k]
            if a > 0.05:
                badge(d, x + 48, y - 26 - 10 * ease((t - t0) / 0.4), sg, lerpc(BG_COL, (59, 110, 165) if sg > 0 else BERRY, a))
    # testi
    if t < T_PRE:
        titles(d, "1 · Prima dell'addestramento: Pino è nudo",
               "nessuna parola è più probabile di un'altra: la distribuzione è piatta")
    elif t < T_RLHF:
        titles(d, "2 · Pretraining: i testi del web fanno crescere gli aculei",
               "più una parola è frequente nei dati, più il suo aculeo è lungo")
    else:
        titles(d, "3 · Feedback umano: qualche aculeo si piega",
               "le persone che annotano premiano o scartano risposte: cambia la superficie")
    if T_PRE_END - 0.5 < t < T_RLHF:
        a = ease((t - T_PRE_END + 0.5) / 0.6)
        d.text(sc((W / 2, 118)), "lunghezza = probabilità · e i dati non sono equilibrati: è il bias delle fonti",
               font=font(18, "b"), fill=lerpc(BG_COL, BERRY, a), anchor="mm")
    if t >= T_RLHF + 2.0:
        a = ease((t - T_RLHF - 2.0) / 0.6)
        d.text(sc((W / 2, 118)), "in chiaro gli aculei di prima: la forma resta quella cresciuta con i dati",
               font=font(17, "i"), fill=lerpc(BG_COL, (120, 100, 90), a), anchor="mm")
    P = probs(Wz + 0.15 * (1 - bgs))
    bars_panel(d, P, ghost=probs(W_PRE) if t >= T_RLHF else None)
    img = closing(img, "Il feedback pettina gli aculei. Il riccio resta quello cresciuto con i dati.",
                  ease((t - T_RLHF_END - 0.3) / 0.7), y=575, w=980)
    out = finish(img)
    fade = ease(t / 0.8)
    if fade < 1:
        out = Image.blend(Image.new("RGB", (W, H), BG_COL), out, fade)
    return out

render(frame, OUT, DUR, sys.argv[2:])
