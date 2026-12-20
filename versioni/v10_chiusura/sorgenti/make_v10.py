import copy, sys
from pptx import Presentation
from pptx.util import Inches, Pt
src, dst = sys.argv[1], sys.argv[2]
p = Presentation(src); S = list(p.slides)
def shp(s, name): return [x for x in s.shapes if x.name == name][0]
# --- 17: didascalia
s = S[16]
for n in ("etichetta 51%", "etichetta 0,03%"): shp(s, n).height = Inches(0.6)
cap_src = shp(s, "fonte")
el = copy.deepcopy(cap_src._element); s.shapes._spTree.append(el)
cap = list(s.shapes)[-1]
cap.name = "didascalia raccolta"
cap.left, cap.top, cap.width, cap.height = Inches(0.5), Inches(2.92), Inches(9.0), Inches(0.5)
r = cap.text_frame.paragraphs[0].runs[0]
r.text = "Affidarsi a raccolte generaliste, scelte perché grandi, facili da trovare e gratuite, porta con sé un sacco di problemi."
r.font.size = Pt(14)
s.notes_slide.notes_text_frame.text += " Didascalia: le raccolte come C4 si usano perché sono enormi, già pronte e gratuite, non perché sono state scelte con cura. È la maestra zero con la carriola."
# --- nuova chiusura: copia della 10 (FRASE)
base = S[9]
new = p.slides.add_slide(base.slide_layout)
for x in list(new.shapes): x._element.getparent().remove(x._element)
for el in base.shapes._spTree.iterchildren():
    if el.tag.endswith('}sp'): new.shapes._spTree.append(copy.deepcopy(el))
body = [x for x in new.shapes if x.has_text_frame and x.text_frame.text.startswith("Non sono")][0]
p1, p2 = body.text_frame.paragraphs[:2]
p1.runs[0].text = "Non può decidere solo il profitto."
r2 = p2.runs; r2[0].text = "Servono "; r2[1].text = "le istituzioni"; r2[2].text = "."
sub = [x for x in new.shapes if x.name == "sottotesi"][0]
sub.text_frame.paragraphs[0].runs[0].text = "Le criticità che abbiamo visto mostrano dove si può migliorare, e le piste di ricerca sono aperte. Vanno valorizzate e finanziate."
new.notes_slide.notes_text_frame.text = ("Riflessione finale. Questo settore non può essere affidato solo al profitto. Le criticità che abbiamo visto (fonti scelte per comodità, filtri che tolgono le minoranze, "
  "parole sbriciolate, correzioni che restano in superficie, dati riciclati) non sono un destino: indicano proprio gli spazi in cui intervenire per migliorare in senso etico, "
  "e su molti di questi ci sono piste di ricerca aperte. Ma scegliere con cura le fonti costa, e un'azienda che ragiona solo sul profitto non ha motivo di farlo: "
  "per questo serve che le istituzioni valorizzino e finanzino questo lavoro. Poi: educarle meglio tocca a noi.")
# riordino: nuova slide prima di «Educarle meglio» (ora 34)
lst = p.slides._sldIdLst; ids = list(lst); newid = ids[-1]
lst.remove(newid); ids[33].addprevious(newid)
# sezione Chiusura
P14 = "http://schemas.microsoft.com/office/powerpoint/2010/main"
for sec in p.part._element.iter("{%s}section" % P14):
    if sec.get("name") == "Chiusura":
        l = sec.find("{%s}sldIdLst" % P14); first = l[0]
        e = copy.deepcopy(first); e.set("id", newid.get("id")); first.addprevious(e)
p.save(dst); print("ok")
