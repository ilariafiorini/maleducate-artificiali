# Pino a riposo, senza simboli: per la slide «Ecco Pino!»
# uso: python3 ecco_pino.py <cartella di uscita>
import sys, os
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from common import *

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
pts, ang0 = make_spines()
img = Image.new("RGB", (W * S, H * S), BG)
d = ImageDraw.Draw(img)
d.ellipse([sc((250, 590)), sc((1000, 640))], fill=(236, 226, 212))  # ombra a terra
draw_body(d)
for (x, y), a in zip(pts, ang0):
    body, tip = spine_poly(x, y, a, 34, 8)
    d.polygon(body, fill=(92, 66, 50)); d.polygon(tip, fill=(236, 224, 200))
draw_face(d, mood=1.0)
out = finish(img).crop((180, 150, 1120, 660))
out.save(f"{OUT}/ecco_pino.png"); print("ecco_pino", out.size)
