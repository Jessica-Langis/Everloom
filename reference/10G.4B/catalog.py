"""10G.4B visual catalog (owner-facing, separate from the application). python3 reference/10G.4B/catalog.py"""
import json, shutil
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path.cwd(); PKG = ROOT / 'reference/10G.4B'; OUT = PKG / 'catalog'
shutil.rmtree(OUT, ignore_errors=True); OUT.mkdir()
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; f = lambda s: ImageFont.truetype(FONT, s)
R = json.loads((PKG / 'registry.json').read_text())['materials']
LIGHT, DARK, BG = (238, 232, 218), (34, 36, 38), (24, 24, 24)

def two_tone(im, box):
    """Asset on light (left half) and dark (right half) so edge halos show on both."""
    w, h = box; im = im.copy(); im.thumbnail((w, h), Image.LANCZOS)
    t = Image.new('RGBA', (w, h), LIGHT + (255,)); d = Image.new('RGBA', (w // 2, h), DARK + (255,)); t.paste(d, (w // 2, 0))
    t.alpha_composite(im, ((w - im.width) // 2, (h - im.height) // 2)); return t.convert('RGB')

def load(m, k='original'): return Image.open(PKG / m['variants'][k])

def pages(items, name, title, cols=6, cell=(280, 200), per=36):
    n = 0
    for p in range(0, len(items), per):
        chunk = items[p:p + per]; rows = (len(chunk) + cols - 1) // cols
        S = Image.new('RGB', (cols * (cell[0] + 10) + 10, 46 + rows * (cell[1] + 62)), BG); d = ImageDraw.Draw(S)
        d.text((10, 8), '%s  (%d-%d of %d)   light | dark backgrounds; red = needs owner review' % (title, p + 1, p + len(chunk), len(items)), font=f(20), fill=(255, 255, 255))
        for i, m in enumerate(chunk):
            x, y = 10 + (i % cols) * (cell[0] + 10), 46 + (i // cols) * (cell[1] + 62)
            S.paste(two_tone(load(m), cell), (x, y + 38)); flag = m['preparation_status'] == 'needs-review'
            d.text((x, y), m['id'][4:], font=f(13), fill=(255, 110, 100) if flag else (255, 215, 60))
            d.text((x, y + 17), '%s  %dx%d  %s%s' % (m['type'].replace('_', ' ')[:16], *m['size'], m['repeatability'] if m['type'] == 'surface_texture' else '', '  REVIEW' if flag else ''), font=f(12), fill=(210, 210, 210))
        n += 1; fn = '%s-%d.jpg' % (name, n); S.save(OUT / fn, quality=84); yield fn

index = []
FAMS = ['atmosphere', 'vegetation', 'water', 'trees', 'terrain', 'masonry', 'architecture']
for fam in FAMS:
    items = [m for m in R if m['family'] == fam]
    files = list(pages(items, fam, fam.capitalize()))
    index.append((fam, len(items), files))

# tile demonstration: plain 3x3 of the opaque core (left, seams visible) vs 3x3 of the quilted tile (right)
tiles = [m for m in R if 'tile' in m['variants']]; PW, PH = 430, 250; per_page = 10; tile_files = []
def rep3(src):
    big = Image.new('RGB', (src.width * 3, src.height * 3))
    for a_ in range(3):
        for b_ in range(3): big.paste(src, (a_ * src.width, b_ * src.height))
    k = max(PW / big.width, PH / big.height); big = big.resize((max(PW, int(big.width * k)), max(PH, int(big.height * k))), Image.LANCZOS)
    return big.crop((0, 0, PW, PH)), k * 1.0
for pg in range(0, len(tiles), per_page):
    chunk = tiles[pg:pg + per_page]; S = Image.new('RGB', (2 * (2 * PW + 30) + 10, 44 + ((len(chunk) + 1) // 2) * (PH + 44)), BG); d = ImageDraw.Draw(S)
    d.text((10, 8), 'Repeatability: plain 3x3 of the extracted core (left, seams show) vs 3x3 of the quilted tile (right). Same pixels, minimum-error seam, no stretching.', font=f(16), fill=(255, 255, 255))
    for i, m in enumerate(chunk):
        x, y = 10 + (i % 2) * (2 * PW + 30), 44 + (i // 2) * (PH + 44); x0, y0, w, h = m['seam']['core_rect']; ox, oy = m['source']['rect_xywh'][:2]
        core = load(m).convert('RGB').crop((x0 - ox, y0 - oy, x0 - ox + w, y0 - oy + h)); tile = load(m, 'tile').convert('RGB')
        S.paste(rep3(core)[0], (x, y + 36)); S.paste(rep3(tile)[0], (x + PW + 10, y + 36))
        d.text((x, y), '%s  core %dx%d err %.2f' % (m['id'][4:], w, h, m['seam']['wrap_error_before']), font=f(13), fill=(255, 215, 60)); d.text((x + PW + 10, y + 18), 'tile %dx%d err %.2f' % (*m['seam']['tile_size'], m['seam']['wrap_error_after']), font=f(13), fill=(150, 230, 150))
    fn = 'tiles-%d.jpg' % (pg // per_page + 1); S.save(OUT / fn, quality=82); tile_files.append(fn)

# patches: original alpha vs feathered blend alpha, placed on the current Grove plate (read only) to show edge behaviour
plate = Image.open(ROOT / 'art/acrylic/hollow.webp').convert('RGB'); pm = [m for m in R if 'blend_alpha' in m['variants'] and m['type'] == 'irregular_patch'][:12]
S = Image.new('RGB', (1500, 60 + 4 * 340), BG); d = ImageDraw.Draw(S); d.text((10, 8), 'Irregular patches on the current Grove plate: native outline (left) vs feathered blend alpha (right). Illustration only; nothing is applied.', font=f(17), fill=(255, 255, 255))
for i, m in enumerate(pm):
    col, row = i % 3, i // 3; x, y = 10 + col * 495, 40 + row * 340
    bgc = plate.crop((200 + 120 * i, 300 + 40 * row, 200 + 120 * i + 480, 300 + 40 * row + 300)).convert('RGBA')
    im = load(m); fm = Image.open(PKG / m['variants']['blend_alpha']).convert('L'); im2 = im.copy(); im2.putalpha(fm)
    s = min(220 / im.width, 220 / im.height, 1.0); sz = (max(1, int(im.width * s)), max(1, int(im.height * s)))
    a = bgc.copy(); b = bgc.copy(); a.alpha_composite(im.resize(sz, Image.LANCZOS), (120 - sz[0] // 4, 40)); b.alpha_composite(im2.resize(sz, Image.LANCZOS), (120 - sz[0] // 4, 40))
    half = Image.new('RGB', (480, 300)); half.paste(a.convert('RGB').crop((0, 0, 240, 300)), (0, 0)); half.paste(b.convert('RGB').crop((240, 0, 480, 300)), (240, 0))
    # side by side: left uses native alpha, right uses feathered, both at same position (shifted into each half)
    A = bgc.copy(); A.alpha_composite(im.resize(sz, Image.LANCZOS), (10, 40)); B = bgc.copy(); B.alpha_composite(im2.resize(sz, Image.LANCZOS), (10, 40))
    pair = Image.new('RGB', (480, 300)); pair.paste(A.convert('RGB').crop((0, 0, 240, 300)), (0, 0)); pair.paste(B.convert('RGB').crop((0, 0, 240, 300)), (240, 0))
    S.paste(pair, (x, y + 24)); d.text((x, y), m['id'][4:], font=f(13), fill=(255, 215, 60))
S.crop((0, 0, 1500, 40 + 4 * 340)).save(OUT / 'patches.jpg', quality=82)

# review queue
rv = [m for m in R if m['preparation_status'] == 'needs-review']
S = Image.new('RGB', (1800, 50 + len(rv) * 150), BG); d = ImageDraw.Draw(S); d.text((10, 8), 'Needs manual owner review (%d of %d). Reasons are measured, not judged.' % (len(rv), len(R)), font=f(20), fill=(255, 110, 100))
for i, m in enumerate(rv):
    y = 50 + i * 150; S.paste(two_tone(load(m), (380, 140)), (10, y)); d.text((410, y), m['id'][4:], font=f(18), fill=(255, 215, 60))
    for k, q in enumerate(m['quality_concerns']): d.text((410, y + 30 + k * 22), '- ' + q, font=f(15), fill=(230, 230, 230))
S.save(OUT / 'review.jpg', quality=80)

# source sheets overview (originals unchanged, downscaled copies for browsing only)
sheets = json.loads((PKG / 'inventory/sources.json').read_text())
fam_html = ''.join('<h2>%s (%d)</h2>%s' % (fam.capitalize(), n, ''.join('<img src="%s">' % fn for fn in files)) for fam, n, files in index)
tile_html = ''.join('<img src="%s">' % t for t in tile_files)
(OUT / 'index.html').write_text("""<!doctype html><meta charset=utf-8><title>Everloom acrylic material library (10G.4B catalog)</title><style>body{background:#181818;color:#eee;font:15px sans-serif;max-width:1500px;margin:20px auto}a{color:#ffd73c}img{max-width:100%;margin:8px 0}</style>
<h1>Everloom acrylic material library: owner catalog</h1><p>""" + '%d materials from %d owner sheets. Preparation only: nothing here is applied to any scene.' % (len(R), len(sheets)) + """ <a href="../registry.json">registry.json</a> &middot; <a href="../README.md">library README</a> &middot; <a href="../grove/README.md">Grove correspondence</a></p>"""
  + fam_html + '<h2>Repeatability</h2>' + tile_html + '<h2>Irregular patches</h2><img src="patches.jpg"><h2>Needs review</h2><img src="review.jpg">')
print('catalog', [p.name for p in sorted(OUT.iterdir())])
