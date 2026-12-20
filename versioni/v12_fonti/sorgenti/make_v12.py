import sys
from pptx import Presentation
src, dst = sys.argv[1], sys.argv[2]
p = Presentation(src); S = list(p.slides)
DIG = (" Digressione a voce (30 secondi circa): la mappa dei significati ha una controparte geometrica. Ogni parola è un punto, e la distanza tra i punti misura quanto i concetti "
  "sono vicini. Le differenze tra punti sono direzioni: re meno uomo più donna porta vicino a regina (Mikolov, Yih & Zweig 2013). Ma la stessa geometria impara anche gli stereotipi: "
  "uomo sta a informatico come donna sta a casalinga (Bolukbasi et al. 2016). Dove i testi sono pochi, la mappa ha buchi e zone diradate, e il contesto scivola verso gli aculei più grossi: "
  "è quello che succede a Pina.")
tf = S[7].notes_slide.notes_text_frame; tf.text = tf.text + DIG
L = ["Bai et al. (2025), PNAS", "Bolukbasi et al. (2016), NeurIPS", "Dodge et al. (2021), EMNLP", "Hofmann et al. (2024), Nature",
     "Hossain, Dev & Singh (2023), ACL", "Kotek, Dockum & Sun (2023), ACM CI", "Mikolov, Yih & Zweig (2013), NAACL-HLT", "Ovalle et al. (2023), ACM FAccT"]
R = ["Santurkar et al. (2023), ICML", "Savoldi et al. (2024), EACL", "Sharma et al. (2024), ICLR", "UNESCO & IRCAI (2024)", "Wan et al. (2023), Findings of EMNLP",
     "Reg. (UE) 2024/1689 (AI Act), consolidato 2026", "Contesto: Searle (1980); Bender & Koller (2020), ACL",
     "Approfondimenti a voce: Ovalle et al. (2024), Findings of NAACL; Shumailov et al. (2024), Nature; Taori et al. (2023), Stanford Alpaca"]
fon = S[29]
cols = [sh for sh in fon.shapes if sh.has_text_frame and not sh.is_placeholder]
cols.sort(key=lambda s: s.left)
for sh, items in zip(cols, (L, R)):
    tf = sh.text_frame
    paras = tf.paragraphs
    tmpl = paras[0]
    import copy
    for para in paras[1:]: para._p.getparent().remove(para._p)
    base = copy.deepcopy(tmpl._p)
    tmpl.runs[0].text = items[0]
    for it in items[1:]:
        np_ = copy.deepcopy(base); tf._txBody.append(np_)
        tf.paragraphs[-1].runs[0].text = it
lst = p.slides._sldIdLst; ids = list(lst)
P14 = "http://schemas.microsoft.com/office/powerpoint/2010/main"
gone = set()
for n in (4, 9):
    e = ids[n-1]; gone.add(e.get("id")); p.part.drop_rel(e.rId); lst.remove(e)
for e in p.part._element.iter("{%s}sldId" % P14):
    pass
for l in p.part._element.iter("{%s}sldIdLst" % P14):
    for e in list(l):
        if e.get("id") in gone: l.remove(e)
p.save(dst); print("ok", len(p.slides))
