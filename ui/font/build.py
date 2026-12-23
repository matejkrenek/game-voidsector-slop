# Makes ui/font.css: Share Tech Mono (SIL Open Font License 1.1, Carrois Type Design) with the Czech letters it lacks, put together from its own letters and marks.
# The licence reserves the name "Share", so the result is called Voidsector Mono. Usage: python3 build.py ShareTechMono-Regular.ttf (needs fonttools and brotli)
import base64, io, sys
from pathlib import Path
from fontTools import subset
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

font = TTFont(sys.argv[1])
glyphs, cmap = font.getGlyphSet(), font.getBestCmap()

def contours(name):
    pen = DecomposingRecordingPen(glyphs)
    glyphs[name].draw(pen)
    out = []
    for op in pen.value:
        if op[0] == 'moveTo': out.append([])
        out[-1].append(op)
    return out
def box(shapes):
    pen = BoundsPen(None)
    for shape in shapes:
        for op, args in shape: getattr(pen, op)(*args)
    return pen.bounds
# The mark is what a letter has above the one without it
def mark(whole, plain):
    top = box(contours(cmap[ord(plain)]))[3]
    return [c for c in contours(cmap[ord(whole)]) if box([c])[1] >= top * 0.97]
def add(letter, plain, shapes, x=None, y=0):
    base = contours(cmap[ord(plain)])
    a, b = box(base), box(shapes)
    dx = (a[0] + a[2] - b[0] - b[2]) / 2 if x is None else x
    pen = TTGlyphPen(None)
    for shape in base:
        for op, args in shape: getattr(pen, op)(*args)
    moved = TransformPen(pen, (1, 0, 0, 1, dx, y))
    for shape in shapes:
        for op, args in shape: getattr(moved, op)(*args)
    name, width = f'uni{ord(letter):04X}', font['hmtx'][cmap[ord(plain)]][0]
    glyph = pen.glyph()
    font['glyf'][name] = glyph
    glyph.recalcBounds(font['glyf'])
    font['hmtx'][name] = (width, glyph.xMin)
    for table in font['cmap'].tables:
        if table.isUnicode(): table.cmap[ord(letter)] = name

low, high, ring = mark('š', 's'), mark('Š', 'S'), mark('å', 'a')
stroke = contours(cmap[ord("'")])
assert low and high and ring and stroke
for letter, plain in zip('čěňř', 'cenr'): add(letter, plain, low)
for letter, plain in zip('ČĎĚŇŘŤ', 'CDENRT'): add(letter, plain, high)
over = box(mark('Å', 'A') or ring)[1] - box(contours(cmap[ord('A')]))[3] if mark('Å', 'A') else 40
add('ů', 'u', ring)
add('Ů', 'U', ring, y=box(contours(cmap[ord('U')]))[3] + over - box(ring)[1])
# ď and ť have a small stroke at their right shoulder. There is not much room in a letter of a fixed width, so the letter moves to the left
def shoulder(letter, plain, shift, small):
    base, s = contours(cmap[ord(plain)]), box(stroke)
    a, width = box(base), font['hmtx'][cmap[ord(plain)]][0]
    pen = TTGlyphPen(None)
    left = TransformPen(pen, (1, 0, 0, 1, -shift, 0))
    for shape in base:
        for op, args in shape: getattr(left, op)(*args)
    top = max(a[3], box(contours(cmap[ord('d')]))[3])
    moved = TransformPen(pen, (small, 0, 0, small, width - 12 - s[2] * small, top - s[3] * small))
    for shape in stroke:
        for op, args in shape: getattr(moved, op)(*args)
    name = f'uni{ord(letter):04X}'
    glyph = pen.glyph()
    font['glyf'][name] = glyph
    glyph.recalcBounds(font['glyf'])
    font['hmtx'][name] = (width, glyph.xMin)
    for table in font['cmap'].tables:
        if table.isUnicode(): table.cmap[ord(letter)] = name
shoulder('ď', 'd', 62, 0.75)
shoulder('ť', 't', 40, 0.75)

for record in font['name'].names:
    if record.nameID in (1, 3, 4, 16): record.string = 'Voidsector Mono'
    if record.nameID == 6: record.string = 'VoidsectorMono-Regular'
font.setGlyphOrder(font.getGlyphOrder())
options = subset.Options(flavor='woff2', name_IDs=['*'], notdef_outline=True, hinting=False)
worker = subset.Subsetter(options)
worker.populate(unicodes=[*range(0x20, 0x180), *range(0x2010, 0x2027), 0x20ac, 0x2122, 0x2212])
worker.subset(font)
font.flavor = 'woff2'
data = io.BytesIO()
font.save(data)
css = "/* Made by ui/font/build.py: Share Tech Mono with Czech letters. Copyright (c) 2012, Carrois Type Design, SIL Open Font License 1.1, https://openfontlicense.org */\n"
css += "@font-face{font-family:'Voidsector Mono';font-display:swap;src:url(data:font/woff2;base64," + base64.b64encode(data.getvalue()).decode() + ") format('woff2')}\n"
Path(__file__).parent.with_name('font.css').write_text(css)
print(len(css), 'bytes')
