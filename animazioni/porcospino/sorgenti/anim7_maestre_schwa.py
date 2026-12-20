# Chiusura: «maestre» → X rossa sulla «e» finale → la parola sale su un tabellone a palette
# (come le partenze dei treni) e si alternano «maestrɜ» e «maestre e maestri», senza che l'una cancelli l'altra.
# striscia 1920x420 su fondo scuro, da mettere sotto il titolo della slide finale
# uso: python3 anim7_maestre_schwa.py <cartella fotogrammi> [secondi...]   poi ffmpeg -r 25 -i f%04d.png ...
import sys, os, math, random
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
W, H, S, FPS, DUR = 1920, 420, 2, 25, 40.0
BG = (45, 38, 34); WHITE = (255, 255, 255); SKIN = (231, 201, 166)
PINK = (222, 92, 140); RED = (225, 55, 55); YELLOW = (250, 200, 70)
TILE = (72, 61, 55); TILE2 = (62, 52, 47); SEAM = (35, 29, 26)
FB = "/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf"
FI = "/usr/share/fonts/truetype/crosextra/Carlito-Italic.ttf"
fb = ImageFont.truetype(FB, 72 * S); fi = ImageFont.truetype(FI, 54 * S); ft = ImageFont.truetype(FB, 62 * S)

def ease(t): t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)
def lerp(a, b, t): return a + (b - a) * t
def wl(s, f=fb): return f.getlength(s) / S

X0, Y1, Y2, Y3 = 40, 70, 200, 320
PRE, SUF = "Servono ", " che scelgano i libri,"
A, B = "maestrɜ", "maestre e maestri"
N = len(B)
TW, TH, GAP = 44, 84, 4            # palette
XW = X0 + wl(PRE)
BOARD = N * (TW + GAP) - GAP
XSUF = XW + BOARD + 14              # posizione finale del resto della riga

def word(s): return list(s.ljust(N))

# tessere pre-disegnate per ogni carattere
_cache = {}
def tile_img(ch, col):
    k = (ch, col)
    if k not in _cache:
        im = Image.new("RGBA", (TW * S, TH * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        d.rounded_rectangle([0, 0, TW * S - 1, TH * S - 1], radius=7 * S, fill=TILE if ch != " " else TILE2)
        if ch != " ":
            d.text((TW * S / 2, TH * S / 2 + 2 * S), ch, font=ft, fill=col, anchor="mm")
        d.line([(0, TH * S / 2), (TW * S, TH * S / 2)], fill=SEAM, width=2 * S)
        _cache[k] = im
    return _cache[k]

def draw_tile(img, x, y, old, new, p, col):
    """p in [0,1]: la metà alta della vecchia cade giù, poi si apre la metà bassa della nuova"""
    to, tn = tile_img(old, col), tile_img(new, col)
    h2 = TH * S // 2; X, Y = int(x * S), int(y * S)
    if p <= 0:
        img.alpha_composite(to, (X, Y)); return
    if p >= 1:
        img.alpha_composite(tn, (X, Y)); return
    img.alpha_composite(tn.crop((0, 0, TW * S, h2)), (X, Y))          # in alto: già la nuova
    img.alpha_composite(to.crop((0, h2, TW * S, TH * S)), (X, Y + h2)) # in basso: ancora la vecchia
    if p < 0.5:   # la palette alta della vecchia si piega verso il basso
        k = 1 - p / 0.5; hh = max(1, int(h2 * k))
        flap = to.crop((0, 0, TW * S, h2)).resize((TW * S, hh))
        img.alpha_composite(flap, (X, Y + h2 - hh))
    else:         # la palette bassa della nuova si apre
        k = (p - 0.5) / 0.5; hh = max(1, int(h2 * k))
        flap = tn.crop((0, h2, TW * S, TH * S)).resize((TW * S, hh))
        img.alpha_composite(flap, (X, Y + h2))

# sequenza dei cambi del tabellone
T_BOARD, T_FIRST, PERIOD = 2.5, 3.1, 3.4
changes = [(T_FIRST, word("maestre"), word(A))]
t, cur = T_FIRST + PERIOD, A
while t < DUR - 1.0:
    nxt = B if cur == A else A
    changes.append((t, word(cur), word(nxt))); cur = nxt; t += PERIOD
ALPHA = "abcdeimnorstuvzɜ"
rnd = random.Random(11)
# per ogni cambio e ogni palette: caratteri intermedi (gira un paio di volte prima di fermarsi)
plans = []
for (t0, w0, w1) in changes:
    pl = []
    for i in range(N):
        if w0[i] == w1[i]: pl.append(None); continue
        mids = [rnd.choice(ALPHA) for _ in range(rnd.randint(1, 3))]
        pl.append([w0[i]] + mids + [w1[i]])
    plans.append(pl)
FLIP, STAG = 0.11, 0.035

def board_state(t, i):
    """(vecchio, nuovo, progresso) della palette i al tempo t"""
    state = (word("maestre")[i], word("maestre")[i], 0)
    for (t0, w0, w1), pl in zip(changes, plans):
        if t < t0: break
        seq = pl[i]
        if seq is None: state = (w1[i], w1[i], 0); continue
        k = (t - t0 - i * STAG) / FLIP
        if k < 0: state = (seq[0], seq[0], 0); break
        j = int(k)
        if j >= len(seq) - 1: state = (seq[-1], seq[-1], 0); continue
        state = (seq[j], seq[j + 1], k - j); break
    return state

def landed(t):
    """ultimo cambio concluso e da quanto"""
    last = None
    for (t0, w0, w1), pl in zip(changes, plans):
        end = t0 + N * STAG + 4 * FLIP
        if t >= end: last = ("".join(w1).strip(), t - end)
    return last

def star(d, cx, cy, r, col, rot=0):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + rot + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.45
        pts.append(((cx + rr * math.cos(a)) * S, (cy + rr * math.sin(a)) * S))
    d.polygon(pts, fill=col)

def heart(d, cx, cy, r, col):
    d.ellipse([(cx - r * 1.05) * S, (cy - r * 0.75) * S, cx * S, (cy + r * 0.3) * S], fill=col)
    d.ellipse([cx * S, (cy - r * 0.75) * S, (cx + r * 1.05) * S, (cy + r * 0.3) * S], fill=col)
    d.polygon([((cx - r) * S, (cy - r * 0.1) * S), ((cx + r) * S, (cy - r * 0.1) * S), (cx * S, (cy + r * 1.1) * S)], fill=col)

def stroke(d, a, b, k, w=11):
    if k <= 0: return
    x = lerp(a[0], b[0], k); y = lerp(a[1], b[1], k)
    d.line([(a[0] * S, a[1] * S), (x * S, y * S)], fill=RED, width=w * S)
    for p in (a, (x, y)):
        d.ellipse([(p[0] - w / 2) * S, (p[1] - w / 2) * S, (p[0] + w / 2) * S, (p[1] + w / 2) * S], fill=RED)

SPARK = [(rnd.uniform(0, 1), rnd.uniform(-88, -62), rnd.uniform(7, 12), rnd.random() * 6, k % 3) for k in range(10)]

def frame(t):
    img = Image.new("RGBA", (W * S, H * S), BG + (255,)); d = ImageDraw.Draw(img)
    d.text((X0 * S, Y1 * S), "Il riccio mangia quello che gli diamo.", font=fi, fill=SKIN, anchor="lm")
    d.text((X0 * S, Y3 * S), "non solo pennarelli rossi.", font=fb, fill=WHITE, anchor="lm")
    d.text((X0 * S, Y2 * S), PRE, font=fb, fill=WHITE, anchor="lm")
    kb = ease((t - T_BOARD) / 0.5)          # comparsa del tabellone
    xs = lerp(XW + wl("maestre"), XSUF, kb)
    if kb < 1:   # la parola scritta, con la X rossa sulla «e»
        a = 1 - kb
        col = tuple(int(lerp(BG[i], WHITE[i], a)) for i in range(3))
        d.text((XW * S, Y2 * S), "maestre", font=fb, fill=col, anchor="lm")
        xe = XW + wl("maestr"); ce = (xe + wl("e") / 2, Y2 + 4); r = 26
        if t > 1.2:
            stroke(d, (ce[0] - r, ce[1] - r), (ce[0] + r, ce[1] + r), ease((t - 1.2) / 0.35) if a > 0.5 else 0)
            stroke(d, (ce[0] + r, ce[1] - r), (ce[0] - r, ce[1] + r), ease((t - 1.6) / 0.35) if a > 0.5 else 0)
    if kb > 0:
        board = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
        for i in range(N):
            o, n, p = board_state(t, i)
            draw_tile(board, XW + i * (TW + GAP), Y2 - TH / 2, o, n, p, PINK)
        if kb < 1:
            al = board.getchannel("A").point(lambda v: int(v * kb)); board.putalpha(al)
        img.alpha_composite(board)
    d = ImageDraw.Draw(img)
    d.text((xs * S, Y2 * S), SUF, font=fb, fill=WHITE, anchor="lm")
    # stelline e cuori quando il tabellone si ferma
    lz = landed(t)
    if lz:
        txt, dt = lz
        kk = ease(dt / 0.4) * (1 - ease((dt - 1.6) / 0.6))
        wlen = len(txt) * (TW + GAP)
        for (fx, dy, r, rot, kind) in SPARK:
            if kk <= 0: break
            cx, cy = XW + fx * wlen, Y2 - TH / 2 + 10 + dy * 0.55 * kk
            if kind == 1 and txt == B: heart(d, cx, cy, r * 0.8 * kk, PINK)
            else: star(d, cx, cy, r * kk, YELLOW if kind != 2 else SKIN, rot + t)
    return img.convert("RGB").resize((W, H), Image.LANCZOS)

only = sys.argv[2:]
if only:
    for s in only: frame(float(s)).save(f"{OUT}/key_{s}.png")
else:
    for k in range(int(DUR * FPS)): frame(k / FPS).save(f"{OUT}/f{k:04d}.png")
