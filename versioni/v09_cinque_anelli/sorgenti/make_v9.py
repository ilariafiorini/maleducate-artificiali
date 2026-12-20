import copy, sys
from pptx import Presentation
from pptx.util import Inches
from lxml import etree

src, dst = sys.argv[1], sys.argv[2]
p = Presentation(src)
S = list(p.slides)
def sl(n): return S[n-1]
def shp(s, name=None, text=None):
    for sh in s.shapes:
        if name and sh.name == name: return sh
        if text and sh.has_text_frame and sh.text_frame.text.startswith(text): return sh
    raise KeyError((name, text))
def set_text(sh, new):
    """Sostituisce il testo del primo paragrafo/run mantenendo il formato."""
    tf = sh.text_frame
    para = tf.paragraphs[0]
    runs = para.runs
    runs[0].text = new
    for r in runs[1:]: r._r.getparent().remove(r._r)
    for extra in tf.paragraphs[1:]: extra._p.getparent().remove(extra._p)
def repl(sh, old, new):
    done = False
    for para in sh.text_frame.paragraphs:
        for r in para.runs:
            if old in r.text: r.text = r.text.replace(old, new); done = True
    assert done, (sh.name, old)
def delete(sh): sh._element.getparent().remove(sh._element)
def notes(s): return s.notes_slide.notes_text_frame
def notes_repl(s, old, new):
    tf = notes(s); t = tf.text; assert old in t, old
    tf.text = t.replace(old, new)
def place(sh, x=None, y=None, w=None, h=None):
    if x is not None: sh.left = Inches(x)
    if y is not None: sh.top = Inches(y)
    if w is not None: sh.width = Inches(w)
    if h is not None: sh.height = Inches(h)

# --- 6: rimando all'anello della correzione (ora il 4)
notes_repl(sl(6), "Ci torniamo nell'anello 5.", "Ci torniamo nell'anello 4, «I lavori in corso».")

# --- 15: sezione
repl(shp(sl(15), text="Tagliare"), "sei passaggi", "cinque passaggi")

# --- 16: indice a cinque anelli
s = sl(16)
set_text(shp(s, text="Sei anelli"), "Cinque anelli, nessun filtro che tenga")
for n in ["anello Stereotipi", "freccia 4"]: delete(shp(s, n))
for t in ["4"]:
    pass
# rimuovo numero, titolo e domanda dell'ex anello 4
for sh in list(s.shapes):
    if sh.has_text_frame and sh.text_frame.text in ("Stereotipi", "cosa c'è nella lingua?"): delete(sh)
nums = [sh for sh in s.shapes if sh.has_text_frame and sh.text_frame.text in ("1","2","3","4","5","6") and sh.name.startswith("Text")]
nums = [n for n in nums if n.text_frame.text != "4"] + []
for sh in list(s.shapes):
    if sh.has_text_frame and sh.text_frame.text == "4" and sh.name.startswith("Text"): delete(sh)
nums = sorted([sh for sh in s.shapes if sh.has_text_frame and sh.text_frame.text in ("1","2","3","5","6") and sh.name.startswith("Text")], key=lambda x: x.left)
ovals = sorted([sh for sh in s.shapes if sh.name.startswith("anello ")], key=lambda x: x.left)
arrows = sorted([sh for sh in s.shapes if sh.name.startswith("freccia ")], key=lambda x: x.left)
NEW = [
    ("Raccolta", "La raccolta comoda", "cosa troviamo veramente nel web?"),
    ("Pulizia", "Le parole tolte", "e con esse cosa se ne va?"),
    ("Vocabolario", "Le parole sbriciolate", "la forza dell'unione"),
    ("Correzione", "I lavori in corso", "quanto resta di chi corregge?"),
    ("Ricircolo", "Non si butta via niente", "ma è davvero così?"),
]
OLDQ = {"Raccolta": "chi scrive il web?", "Pulizia": "chi viene tolto?", "Vocabolario": "quali parole restano a pezzi?", "Correzione": "chi corregge?", "Ricircolo": "chi sparisce?"}
assert len(nums) == 5 and len(ovals) == 5 and len(arrows) == 4
for i, (old, head, q) in enumerate(NEW):
    x = 0.5 + i * 1.8
    place(ovals[i], x=x + 0.45); ovals[i].name = "anello " + head
    place(nums[i], x=x + 0.45); set_text(nums[i], str(i + 1))
    if i < 4: place(arrows[i], x=x + 1.43, w=0.74)
    h = shp(s, text=old); assert h.text_frame.text == old
    place(h, x=x + 0.02, y=2.42, w=1.76, h=0.5); set_text(h, head)
    h.text_frame.vertical_anchor = 3  # middle
    qq = shp(s, text=OLDQ[old]); place(qq, x=x + 0.02, y=2.97, w=1.76, h=0.72); set_text(qq, q)
notes(s).text = ("Mappa della sezione, cinque anelli: 1 La raccolta comoda (cosa troviamo veramente nel web), 2 Le parole tolte (e con esse cosa se ne va), "
    "3 Le parole sbriciolate (la forza dell'unione), 4 I lavori in corso (quanto resta di chi corregge), 5 Non si butta via niente (ma è davvero così). "
    "Dopo i cinque anelli vediamo gli esiti: pronomi, stereotipi, ambiguità. "
    "Fonti: Dodge 2021 (raccolta e pulizia), Hossain 2023, Ovalle 2024, Petrov 2023 e Ahia 2023 (vocabolario), Hofmann, Santurkar e Sharma (feedback umano), Shumailov (ricircolo); per gli esiti Hossain 2023, Bai 2025, Kotek 2023 e Wan 2023.")

# --- 17: raccolta senza Guilbeault
s = sl(17)
set_text(shp(s, text="1 · Raccolta"), "1 · La raccolta comoda: cosa troviamo veramente nel web?")
delete(shp(s, "stat 6,5 anni")); delete(shp(s, "etichetta 6,5 anni"))
place(shp(s, "stat 51%"), x=0.5, w=4.3); place(shp(s, "etichetta 51%"), x=0.5, w=4.3)
place(shp(s, "stat 0,03%"), x=5.2, w=4.3); place(shp(s, "etichetta 0,03%"), x=5.2, w=4.3)
set_text(shp(s, "fonte"), "Fonte: Dodge et al. 2021, EMNLP (corpus C4).")
notes(s).text = ("C4: Common Crawl di aprile 2019, 365 milioni di documenti, usato per T5. Il sito più rappresentato è patents.google.com, pieno di testo tradotto automaticamente. "
    "La raccolta è «comoda»: si prende quello che si trova online, non quello che rappresenta il mondo. Chi scrive di più pesa di più. È la materia prima da cui imparano i modelli.")

# --- 18, 20: titoli
set_text(shp(sl(18), text="2 · Pulizia"), "2 · Le parole tolte: e con esse cosa se ne va?")
set_text(shp(sl(20), text="3 · Vocabolario"), "3 · Le parole sbriciolate: la forza dell'unione")

# --- 22: stereotipi senza curriculum
s = sl(22)
set_text(shp(s, text="4 · Stereotipi"), "Stereotipi: non li dice, ma li usa")
delete(shp(s, "stat 1,6 anni")); delete(shp(s, "etichetta 1,6 anni"))
place(shp(s, "stat 5 su 7"), x=5.4, w=4.1); place(shp(s, "etichetta 5 su 7"), x=5.4, w=4.1)
set_text(shp(s, "fonte"), "Fonte: Bai et al. 2025, PNAS.")
t = notes(s).text
a = t.index("Guilbeault et al. 2025:"); b = t.index("Contesto storico")
notes(s).text = t[:a] + t[b:]

# --- 24: lavori in corso, libro sostituito
s = sl(24)
set_text(shp(s, text="5 · Correzione"), "4 · I lavori in corso: quanto resta di chi corregge?")
set_text(shp(s, "gruppo libro"), "Il libro sostituito")
notes_repl(s, "Come libro suggerito:", "Come libro sostituito:")

# --- 25: ricircolo
set_text(shp(sl(25), text="6 · Ricircolo"), "5 · Non si butta via niente: ma è davvero così?")

# --- 34: fonti senza Guilbeault
s = sl(34)
for sh in s.shapes:
    if sh.has_text_frame and "Guilbeault" in sh.text_frame.text:
        for para in sh.text_frame.paragraphs:
            if "Guilbeault" in para.text:
                # il breakLine di pptxgenjs: rimuovo il paragrafo (o i run) che contengono Guilbeault
                para._p.getparent().remove(para._p) if len(sh.text_frame.paragraphs) > 1 else None
        for r in list(sh.text_frame.paragraphs[0].runs):
            pass
# controllo
assert not any("Guilbeault" in (sh.text_frame.text if sh.has_text_frame else "") for sh in s.shapes), "Guilbeault ancora nelle fonti"

# --- nuova slide di sezione (copia della 27)
base = sl(27)
new = p.slides.add_slide(base.slide_layout)
for sh in list(new.shapes): delete(sh)
for el in base.shapes._spTree.iterchildren():
    if el.tag.endswith('}sp') or el.tag.endswith('}pic') or el.tag.endswith('}grpSp'):
        new.shapes._spTree.append(copy.deepcopy(el))
ns = list(new.shapes)
set_text([x for x in ns if x.text_frame.text.startswith("Perché")][0], "Gli esiti del filtraggio forzato")
set_text([x for x in ns if x.text_frame.text.startswith("Altri")][0], "Abbiamo raccolto, tolto, sbriciolato, corretto e riciclato. Ecco cosa arriva nelle risposte.")
new.notes_slide.notes_text_frame.text = ("Transizione. Dopo i cinque anelli, gli esiti: tre esempi di quello che il filtraggio forzato lascia passare nel testo generato. "
    "I pronomi sbagliati anche quando sono dichiarati, gli stereotipi che il modello non dice ma usa, lo stereotipo che vince quando il testo è ambiguo. "
    "Da qui si arriva a «Perché oggi non si corregge».")

# --- riordino: ... 20, 24, 25, 26, NUOVA, 21, 22, 23, 27 ...
lst = p.slides._sldIdLst
ids = list(lst)
newid = ids[-1]
order = list(range(0, 20)) + [23, 24, 25] + ["new"] + [20, 21, 22] + list(range(26, 34))
neworder = [newid if o == "new" else ids[o] for o in order]
for e in ids: lst.remove(e)
for e in neworder: lst.append(e)

# --- sezioni
P14 = "http://schemas.microsoft.com/office/powerpoint/2010/main"
root = p.part._element
secl = root.find(".//{%s}sectionLst" % P14)
newsid = newid.get("id")
sid = lambda n: ids[n-1].get("id")
for sec in secl:
    if sec.get("name") == "E se interveniamo sui dati?":
        sl_ = sec.find("{%s}sldIdLst" % P14)
        for e in list(sl_):
            if e.get("id") in (sid(21), sid(22), sid(23)): sl_.remove(e)
        newsec = etree.SubElement(secl, "{%s}section" % P14)
        secl.remove(newsec); sec.addnext(newsec)
        newsec.set("name", "Gli esiti del filtraggio forzato")
        newsec.set("id", "{5e1f0a3c-7b2d-4c6e-9a8f-1d2c3b4a5f60}")
        l2 = etree.SubElement(newsec, "{%s}sldIdLst" % P14)
        for i_ in (newsid, sid(21), sid(22), sid(23)):
            etree.SubElement(l2, "{%s}sldId" % P14).set("id", i_)
        break
p.save(dst)
print("ok")
