import sys
from pptx import Presentation
p = Presentation(sys.argv[1]); S = list(p.slides)
def nrepl(s, a, b):
    tf = s.notes_slide.notes_text_frame; assert a in tf.text, a; tf.text = tf.text.replace(a, b)
nrepl(S[13], "gli esiti: pronomi, stereotipi, ambiguità.", "gli esiti: stereotipi e ambiguità.")
nrepl(S[13], "per gli esiti Hossain 2023, Bai 2025,", "per gli esiti Bai 2025,")
nrepl(S[18], "tre esempi di quello che il filtraggio forzato lascia passare nel testo generato. I pronomi sbagliati anche quando sono dichiarati, gli stereotipi",
      "due esempi di quello che il filtraggio forzato lascia passare nel testo generato: gli stereotipi")
nrepl(S[18], "Da qui si arriva a «Perché oggi non si corregge».", "Da qui si passa alle potenzialità.")
lst = p.slides._sldIdLst; e = list(lst)[19]; gid = e.get("id")
p.part.drop_rel(e.rId); lst.remove(e)
P14 = "http://schemas.microsoft.com/office/powerpoint/2010/main"
for l in p.part._element.iter("{%s}sldIdLst" % P14):
    for x in list(l):
        if x.get("id") == gid: l.remove(x)
p.save(sys.argv[2]); print("ok", len(p.slides))
