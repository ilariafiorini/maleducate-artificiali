import sys, zipfile, re, shutil
from pptx import Presentation
src, mid, dst, viddir = sys.argv[1:5]
p = Presentation(src)
MAP = {"media-6-1.mp4": ("last-6.png", 331000), "media-7-1.mp4": ("last-7.png", 317000), "media-8-1.mp4": ("last-8.png", 319000), "media-33-1.mp4": ("last-33.png", 480000)}
durs = {}
for i, s in enumerate(p.slides, 1):
    for sh in list(s.shapes):
        if sh.shape_type == 16:
            rid = [r for r in s.part.rels.values() if r.reltype.endswith("/video")][0]
            name = rid.target_ref.split("/")[-1]
            png, dur = MAP[name]
            pic = s.shapes.add_picture(viddir + "/" + png, sh.left, sh.top, sh.width, sh.height)
            pic.name = "ultimo fotogramma " + name
            sh._element.addprevious(pic._element)
            durs[s.part.partname.split("/")[-1]] = dur
p.save(mid)
zin = zipfile.ZipFile(mid); zout = zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED)
for item in zin.infolist():
    data = zin.read(item.filename)
    base = item.filename.split("/")[-1]
    if item.filename.startswith("ppt/media/") and base in MAP:
        data = open(viddir + "/" + base, "rb").read()
    if item.filename.startswith("ppt/slides/slide") and base in durs:
        t = data.decode("utf-8")
        t2 = re.sub(r'(<p:cmd type="call" cmd="playFrom\(0\.0\)"><p:cBhvr><p:cTn id="\d+" dur=")\d+(")', r"\g<1>%d\2" % durs[base], t)
        assert t2 != t, base; data = t2.encode("utf-8")
    zout.writestr(item, data, compress_type=zipfile.ZIP_STORED if item.filename.endswith(".mp4") else zipfile.ZIP_DEFLATED)
zout.close(); print("ok", durs)
