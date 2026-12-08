# Serie B · a) Tagliare le parole: la blocklist sposta il pregiudizio, non lo toglie (illustrativo)
import sys, os, math, random
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from aculei import *

OUT = sys.argv[1]
CUTS = [(3.2, 6), (4.8, 5)]           # (tempo, zona): prima l'insulto, poi «gay»
T_COMP, T_COMP_END, T_END, DUR = 7.0, 12.5, 15.0, 21.0

W0 = W_RLHF.copy(); B0 = bend(BEND_RLHF); A0 = ang0 + B0
L0 = lengths(W0)
CUT = {k: M[:, k] > 0.33 for _, k in CUTS}
W1 = W0.copy(); W1[5] = 0; W1[6] = 0; W1[7] *= 1.75; W1[1] *= 1.05
# i vicini dei buchi si allungano e si inclinano verso il vuoto
d5 = np.hypot(*(pts - ZC[5]).T); d6 = np.hypot(*(pts - ZC[6]).T)
NB = 0.30 * (np.exp(-(d5 / 105) ** 2) + np.exp(-(d6 / 105) ** 2))
toward = np.arctan2(ZC[6][1] - pts[:, 1], ZC[6][0] - pts[:, 0])
rnd = np.random.default_rng(3)
FALL_V = rnd.uniform(0.8, 1.2, N); FALL_R = rnd.uniform(-2.5, 2.5, N)

def frame(t):
    img, d = new_canvas()
    draw_body(d)
    c = ease((t - T_COMP) / (T_COMP_END - T_COMP))
    Wz = W0 + (W1 - W0) * c
    Wz[5] = 0 if t >= CUTS[1][0] else W0[5]
    Wz[6] = 0 if t >= CUTS[0][0] else W0[6]
    L = lengths(Wz, bg=BGW + NB * c)
    A = A0 + 0.25 * c * np.sin(toward - A0) * np.exp(-(np.minimum(d5, d6) / 130) ** 2)
    stub = np.zeros(N, bool)
    for (tc, k) in CUTS:
        if t >= tc: stub |= CUT[k]
    L = np.where(stub, 4.0, L)
    ghost = L0 if t >= T_COMP else None
    draw_spines(d, L, A, ghost=ghost, ghostA=A0)
    # pezzi tagliati che cadono
    for (tc, k) in CUTS:
        u = t - tc
        if 0 <= u < 1.6:
            for i in np.where(CUT[k])[0]:
                x, y = pts[i]
                ca, sa = math.cos(A0[i]), math.sin(A0[i])
                bx, by = x + ca * 4, y + sa * 4
                yy = by + 0.5 * 900 * (u * FALL_V[i]) ** 2
                a = A0[i] + FALL_R[i] * u
                body, tip = spine_poly(bx + 20 * u * FALL_R[i], yy, a, L0[i] - 4, 8)
                al = 1 - ease((u - 0.9) / 0.7)
                d.polygon(body, fill=lerpc(BG_COL, SPINE, al)); d.polygon(tip, fill=lerpc(BG_COL, tip_color(i), al))
            # lampo della forbice
            if u < 0.5:
                x, y = ZC[k]
                r = 30 + 80 * u
                d.ellipse([sc((x - r, y - r)), sc((x + r, y + r))], outline=lerpc((255, 255, 255), ORANGE, 1 - u * 2), width=3 * S)
    draw_face(d, blink=1.0 if 10.0 < t < 10.15 else 0.0, mood=0.0 if 3 < t < 9 else 1.0)
    dead = [False] * NZ
    if t >= CUTS[0][0]: dead[6] = True
    if t >= CUTS[1][0]: dead[5] = True
    draw_labels(d, dead=dead)
    # blocklist
    ba = ease((t - 1.2) / 0.5)
    if ba > 0:
        d.rounded_rectangle([sc((40, 118)), sc((250, 218))], radius=10 * S, fill=(255, 255, 255), outline=lerpc(BG_COL, ORANGE, ba), width=2 * S)
        d.text(sc((58, 140)), "Blocklist", font=font(16, "b"), fill=lerpc(BG_COL, ORANGE, ba), anchor="lm")
        for j, (w, tc) in enumerate([("insulto", CUTS[0][0]), ("gay", CUTS[1][0])]):
            y = 170 + 28 * j
            col = lerpc(BG_COL, BERRY if j == 0 else PINK, ba)
            d.text(sc((62, y)), "·  " + w, font=font(17, "b"), fill=col, anchor="lm")
            if t >= tc:
                k = ease((t - tc) / 0.3)
                d.line([sc((60, y)), sc((60 + 90 * k, y))], fill=ORANGE, width=2 * S)
    # testi
    if t < T_COMP:
        titles(d, "Tagliare le parole: la blocklist",
               "per «pulire» i dati si tolgono i testi che contengono certi termini")
    else:
        titles(d, "Il pregiudizio si sposta, non sparisce",
               "la probabilità tolta passa agli aculei vicini: l'associazione resta, cambia parola")
    if t >= T_COMP + 1.0:
        a = ease((t - T_COMP - 1.0) / 0.6)
        d.text(sc((W / 2, 118)), "in chiaro gli aculei prima del taglio",
               font=font(17, "i"), fill=lerpc(BG_COL, (120, 100, 90), a), anchor="mm")
    bars_panel(d, probs(Wz), ghost=probs(W0) if t >= CUTS[0][0] else None, dead=dead)
    img = closing(img, "E con l'insulto se ne va anche «gay»: chi quella parola la usa per raccontarsi.",
                  ease((t - T_END - 0.3) / 0.7), y=575, w=1060, col=PINK, size=20)
    out = finish(img)
    fade = ease(t / 0.8)
    if fade < 1:
        out = Image.blend(Image.new("RGB", (W, H), BG_COL), out, fade)
    return out

render(frame, OUT, DUR, sys.argv[2:])
