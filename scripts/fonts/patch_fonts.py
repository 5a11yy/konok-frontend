import sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
import pathops

src, wght, out, family = sys.argv[1], float(sys.argv[2]), sys.argv[3], sys.argv[4]
f = TTFont(src)
f = instancer.instantiateVariableFont(f, {"wght": wght})
cmap = f.getBestCmap()
gs = f.getGlyphSet()
G = lambda cp: cmap[cp]

def path_of(name):
    rec = DecomposingRecordingPen(gs); gs[name].draw(rec)
    p = pathops.Path(); pen = p.getPen(); rec.replay(pen); return p

def rect(x0, y0, x1, y1):
    p = pathops.Path(); pen = p.getPen()
    pen.moveTo((x0, y0)); pen.lineTo((x1, y0)); pen.lineTo((x1, y1)); pen.lineTo((x0, y1)); pen.closePath(); return p

def op(a, b, kind):
    return pathops.op(a, b, kind)

def bounds(p): return p.bounds  # (xMin, yMin, xMax, yMax)

def translate(p, dx, dy=0):
    q = pathops.Path(); p.draw(_T(q.getPen(), dx, dy)); return q

class _T:
    def __init__(s, pen, dx, dy): s.p, s.dx, s.dy = pen, dx, dy
    def _t(s, pts): return [(x + s.dx, y + s.dy) for x, y in pts]
    def moveTo(s, pt): s.p.moveTo(*s._t([pt]))
    def lineTo(s, pt): s.p.lineTo(*s._t([pt]))
    def curveTo(s, *pts): s.p.curveTo(*s._t(pts))
    def qCurveTo(s, *pts): s.p.qCurveTo(*s._t(pts))
    def closePath(s): s.p.closePath()
    def endPath(s): s.p.endPath()

hmtx = f["hmtx"].metrics
BIG = 5000

def with_tail(base_cp, donor_cp):
    """ң / Ң: буква н/Н + правый нижний угол ц/Ц (кусок нижней перекладины под правым стеблем + хвостик)."""
    base, donor = path_of(G(base_cp)), path_of(G(donor_cp))
    db = bounds(donor)
    h = bounds(base)[3]
    cx = (db[0] + db[2]) / 2
    bar_top = bounds(op(donor, rect(cx - 5, -BIG, cx + 5, h), pathops.PathOp.INTERSECTION))[3]
    rs = bounds(op(donor, rect(cx, h * 0.55, BIG, h * 0.8), pathops.PathOp.INTERSECTION))   # правый стебель ц
    piece = op(donor, rect(rs[0], -BIG, BIG, bar_top), pathops.PathOp.INTERSECTION)
    bs = bounds(op(base, rect((bounds(base)[0] + bounds(base)[2]) / 2, h * 0.55, BIG, h * 0.8), pathops.PathOp.INTERSECTION))  # правый стебель н
    dx = bs[2] - rs[2]
    res = op(base, translate(piece, dx), pathops.PathOp.UNION)
    adv = hmtx[G(base_cp)][0] + max(0, round(bounds(piece)[2] - rs[2]))
    return res, adv

def straight_u(v_cp, stem_cp):
    """ү: v + прямая ножка шириной со стебель р (берём из нижней части р, ниже нависания чаши)."""
    v, stem_src = path_of(G(v_cp)), path_of(G(stem_cp))
    sb = bounds(op(stem_src, rect(-BIG, -BIG, BIG, -40), pathops.PathOp.INTERSECTION))
    vb = bounds(op(v, rect(-BIG, 0, BIG, 15), pathops.PathOp.INTERSECTION))
    w = sb[2] - sb[0]
    cx = (vb[0] + vb[2]) / 2
    stem = rect(cx - w / 2, sb[1], cx + w / 2, 60)
    res = op(v, stem, pathops.PathOp.UNION)
    return res, hmtx[G(v_cp)][0]

new = {}
if 0x4A3 not in cmap: new[0x4A3] = with_tail(0x43D, 0x446)   # ң
if 0x4A2 not in cmap: new[0x4A2] = with_tail(0x41D, 0x426)   # Ң
if 0x4AF not in cmap: new[0x4AF] = straight_u(0x76, 0x440)   # ү
glyf = f["glyf"]
order = list(f.getGlyphOrder())
for cp, (path, adv) in new.items():
    name = "uni%04X" % cp
    tp = TTGlyphPen(None); path.draw(Cu2QuPen(tp, max_err=1.0, reverse_direction=False))
    g = tp.glyph(); glyf[name] = g
    if name not in order: order.append(name)
    g.recalcBounds(glyf)
    hmtx[name] = (adv, g.xMin if hasattr(g, 'xMin') else 0)
f.setGlyphOrder(order)
glyf.glyphOrder = order
print(len(order), len(glyf.glyphs))
# алиасы: Ү = Y, Ө = Ɵ, ө = ɵ
alias = {cp: G(src) for cp, src in {0x4AE: 0x59, 0x4E8: 0x19F, 0x4E9: 0x275}.items() if cp not in cmap}
for t in f["cmap"].tables:
    if t.isUnicode():
        for cp in new: t.cmap[cp] = "uni%04X" % cp
        for cp, g in alias.items(): t.cmap[cp] = g
f["maxp"].numGlyphs = len(order)
# переименовываем семейство (OFL: модифицированная версия под другим именем)
for rec in f["name"].names:
    if rec.nameID in (1, 4, 16):
        rec.string = family if rec.nameID != 4 else family + " " + str(int(wght))
    if rec.nameID == 6:
        rec.string = family.replace(" ", "") + "-" + str(int(wght))
f.flavor = "woff2"
f.save(out)
print("saved", out, {hex(k): v[1] for k, v in new.items()})
