import copy, sys
from pptx import Presentation
from pptx.util import Inches
src, dst = sys.argv[1], sys.argv[2]
p = Presentation(src); S = list(p.slides)
def sl(n): return S[n-1]
def shp(s, name=None, text=None):
    for sh in s.shapes:
        if name and sh.name == name: return sh
        if text and sh.has_text_frame and sh.text_frame.text.startswith(text): return sh
    raise KeyError((name, text))
def set_text(sh, new):
    para = sh.text_frame.paragraphs[0]; runs = para.runs; runs[0].text = new
    for r in runs[1:]: r._r.getparent().remove(r._r)
def delete(sh): sh._element.getparent().remove(sh._element)
def place(sh, x=None, w=None):
    if x is not None: sh.left = Inches(x)
    if w is not None: sh.width = Inches(w)
def nrepl(s, a, b):
    tf = s.notes_slide.notes_text_frame; assert a in tf.text, a; tf.text = tf.text.replace(a, b)

nrepl(sl(6), "nell'anello 4,", "nell'anello 3,")
r = shp(sl(15), text="Tagliare").text_frame.paragraphs[0].runs[0]; r.text = r.text.replace("cinque passaggi", "tre passaggi")
# --- 16: tre anelli
s = sl(16)
set_text(shp(s, text="Cinque anelli"), "Tre anelli, nessun filtro che tenga")
for sh in list(s.shapes):
    if sh.has_text_frame and sh.text_frame.text in ("Le parole sbriciolate", "la forza dell'unione", "Non si butta via niente", "ma è davvero così?", "3", "5") and not sh.is_placeholder: delete(sh)
for n in ("anello Le parole sbriciolate", "anello Non si butta via niente", "freccia 3", "freccia 2"): delete(shp(s, n))
items = [("La raccolta comoda", "cosa troviamo veramente nel web?", "1"), ("Le parole tolte", "e con esse cosa se ne va?", "2"), ("I lavori in corso", "quanto resta di chi corregge?", "4")]
for i, (h, q, num) in enumerate(items):
    x = 0.5 + i * 3.0
    place(shp(s, "anello " + h), x=x + 1.05)
    nb = [z for z in s.shapes if z.has_text_frame and z.text_frame.text == num and not z.is_placeholder][0]
    place(nb, x=x + 1.05); set_text(nb, str(i + 1))
    place(shp(s, text=h), x=x + 0.2, w=2.6); place(shp(s, text=q), x=x + 0.2, w=2.6)
    if i < 2: place(shp(s, "freccia %d" % i), x=x + 2.15, w=1.7)
s.notes_slide.notes_text_frame.text = ("Mappa della sezione, tre anelli: 1 La raccolta comoda (cosa troviamo veramente nel web), 2 Le parole tolte (e con esse cosa se ne va), "
    "3 I lavori in corso (quanto resta di chi corregge). Dopo i tre anelli vediamo gli esiti: pronomi, stereotipi, ambiguità. "
    "Fonti: Dodge 2021 (raccolta e pulizia), Hofmann, Santurkar e Sharma (feedback umano); per gli esiti Hossain 2023, Bai 2025, Kotek 2023 e Wan 2023.")
set_text(shp(sl(21), text="4 · I lavori"), "3 · I lavori in corso: quanto resta di chi corregge?")
tf = sl(21).notes_slide.notes_text_frame
tf.text = tf.text + (" Se c'è tempo, a voce (le slide sono state tolte): non si butta via niente. È prassi addestrare i modelli anche su testi scritti da altri modelli "
    "(per esempio Alpaca, Taori et al. 2023): gli aculei lunghi si allungano, quelli corti cadono, e i casi rari, spesso le minoranze, spariscono per primi (Shumailov et al. 2024, Nature). "
    "Anche le parole rare, come i neopronomi, vengono spezzate in frammenti e diventano meno probabili (Ovalle et al. 2024).")
r = shp(sl(24), text="Abbiamo").text_frame.paragraphs[0].runs[0]; r.text = "Abbiamo raccolto, tolto e corretto. Ecco cosa arriva nelle risposte."
nrepl(sl(24), "Dopo i cinque anelli", "Dopo i tre anelli")
# --- fonti
s = sl(36)
drop = ("Ahia", "Ovalle et al. (2024)", "Petrov", "Shumailov", "Taori", "Wyllie", "Zack")
for sh in s.shapes:
    if sh.has_text_frame and not sh.is_placeholder:
        for para in list(sh.text_frame.paragraphs):
            if any(d in para.text for d in drop): para._p.getparent().remove(para._p)
# --- ordine
lst = p.slides._sldIdLst; ids = list(lst)
remove = [20, 22, 23, 28, 29, 32]
order = [n for n in range(1, 37) if n not in remove and n != 30]
order.insert(order.index(34), 30)
for n in remove: p.part.drop_rel(ids[n-1].rId)
for e in ids: lst.remove(e)
for n in order: lst.append(ids[n-1])
# --- sezioni
P14 = "http://schemas.microsoft.com/office/powerpoint/2010/main"
gone = {ids[n-1].get("id") for n in remove}; aiact = ids[29].get("id")
secl = p.part._element.find(".//{%s}sectionLst" % P14)
for sec in list(secl):
    l = sec.find("{%s}sldIdLst" % P14)
    for e in list(l):
        if e.get("id") in gone or e.get("id") == aiact: l.remove(e)
    if sec.get("name") == "Chiusura":
        e = copy.deepcopy(l[0]); e.set("id", aiact); l.insert(0, e)
    if len(l) == 0: secl.remove(sec)
p.save(dst); print("ok", len(p.slides))
