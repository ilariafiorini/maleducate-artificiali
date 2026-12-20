import sys
from pptx import Presentation
p = Presentation(sys.argv[1]); S = list(p.slides)
NOTES = [
 (9, "serve al gioco di qualche slide più avanti.", "serve alla chiusura, quando l'animazione svela il gioco (maestre, maestrɜ, maestre e maestri)."),
 (25, "Riflessione finale.", "Riflessione finale. Aggancio all'AI Act, a voce (la slide è stata tolta): la legge europea obbliga a controllare i pregiudizi nei dati solo i sistemi ad alto rischio; ai modelli generalisti, come quelli dietro ChatGPT, chiede solo un riassunto pubblico dei dati usati (art. 53). Trasparenza, non correzione. Quindi:"),
 (26, "È il gioco della slide 'Vi siete accortɜ…' che si chiude:", "Qui si svela il gioco: per tutto il talk ho detto 'maestre' e mai 'maestri', perché anch'io sono stata addestrata male :-)"),
]
for n, a, b in NOTES:
    tf = S[n-1].notes_slide.notes_text_frame; assert a in tf.text, a; tf.text = tf.text.replace(a, b)
remove = [12, 14, 17, 19, 21, 24]
lst = p.slides._sldIdLst; ids = list(lst); gone = set()
for n in remove:
    e = ids[n-1]; gone.add(e.get("id")); p.part.drop_rel(e.rId); lst.remove(e)
P14 = "http://schemas.microsoft.com/office/powerpoint/2010/main"
secl = p.part._element.find(".//{%s}sectionLst" % P14)
for sec in list(secl):
    l = sec.find("{%s}sldIdLst" % P14)
    for x in list(l):
        if x.get("id") in gone: l.remove(x)
# stereotipi nella sezione dei dati
secs = {s.get("name"): s for s in secl}
es = secs["Gli esiti del filtraggio forzato"]; dati = secs["E se interveniamo sui dati?"].find("{%s}sldIdLst" % P14)
for x in list(es.find("{%s}sldIdLst" % P14)): dati.append(x)
secl.remove(es)
p.save(sys.argv[2]); print("ok", len(p.slides))
