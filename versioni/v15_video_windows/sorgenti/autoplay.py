"""Aggiunge l'avvio automatico ai video di un .pptx (Start: Automatically in PowerPoint)."""
import re, sys, zipfile, shutil, subprocess
src, dst = sys.argv[1], sys.argv[2]
TPL = ('<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
 '<p:par><p:cTn id="2" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst>'
 '<p:par><p:cTn id="3" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
 '<p:par><p:cTn id="4" presetID="1" presetClass="mediacall" presetSubtype="0" fill="hold" nodeType="afterEffect"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
 '<p:cmd type="call" cmd="playFrom(0.0)"><p:cBhvr><p:cTn id="5" dur="{DUR}" fill="hold"/><p:tgtEl><p:spTgt spid="{ID}"/></p:tgtEl></p:cBhvr></p:cmd>'
 '</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>'
 '<p:video><p:cMediaNode vol="80000"><p:cTn id="6" fill="hold" display="0"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="{ID}"/></p:tgtEl></p:cMediaNode></p:video>'
 '</p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>')
LOOP = {"maestre_schwa.mp4"}  # video che ricominciano da capo (Riproduci a ciclo continuo)
zin = zipfile.ZipFile(src); zout = zipfile.ZipFile(dst + ".tmp", "w", zipfile.ZIP_DEFLATED)
for item in zin.infolist():
    data = zin.read(item.filename)
    if re.match(r"ppt/slides/slide\d+\.xml$", item.filename) and b"a:videoFile" in data:
        s = data.decode("utf8")
        m = re.search(r'<p:cNvPr id="(\d+)" name="video ([^"]+)"', s)
        spid, fname = m.group(1), m.group(2)
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", sys.argv[3] + "/" + fname]))
        assert "<p:timing>" not in s
        tpl = TPL.replace("{ID}", spid).replace("{DUR}", str(int(dur * 1000)))
        if fname in LOOP:
            tpl = tpl.replace('<p:cTn id="6" fill="hold" display="0">', '<p:cTn id="6" repeatCount="indefinite" fill="hold" display="0">')
        s = s.replace("</p:clrMapOvr>", "</p:clrMapOvr>" + tpl, 1)
        data = s.encode("utf8"); print("autoplay", item.filename, fname, spid, dur)
    zout.writestr(item, data)
zout.close(); shutil.move(dst + ".tmp", dst)
