"""10G.4A follow-up: owner visual decision board. Built only from existing exports and committed art; nothing is regenerated.
Run from the repository root: python3 reference/10G.4A/board.py   (writes reference/10G.4A/board/)"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path.cwd(); PKG = ROOT / 'reference/10G.4A'; OUT = PKG / 'board'; OUT.mkdir(exist_ok=True)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f = lambda s: ImageFont.truetype(FONT, s)
BG, TXT, KEY, WARN = (24, 24, 24), (255, 255, 255), (255, 215, 60), (255, 130, 110)
img = lambda p: Image.open(ROOT / p).convert('RGB')

def page(W, H, title):
    S = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(S); d.text((20, 14), title, font=f(30), fill=TXT); return S, d

def put(S, d, im, x, y, w, lines, h=None):
    """Paste im scaled to width w (or height h) at x,y with caption lines above it. Returns bottom y."""
    if h: w = int(im.width * h / im.height)
    else: h = int(im.height * w / im.width)
    wrapped = []
    for i, (t, c) in enumerate(lines):
        fo = f(18 if i else 21); cur = ''
        for wd in t.split():
            if cur and d.textlength(cur + ' ' + wd, font=fo) > w: wrapped.append((cur, c, fo)); cur = wd
            else: cur = (cur + ' ' + wd).strip()
        wrapped.append((cur, c, fo))
    for i, (t, c, fo) in enumerate(wrapped): d.text((x, y + i * 24), t, font=fo, fill=c)
    y2 = y + 24 * len(wrapped) + 4; S.paste(im.resize((w, h), Image.LANCZOS), (x, y2)); return y2 + h

# ---- 1. panorama and kingdom plates
S, d = page(1800, 2000, 'Board 1 of 4: current panorama and Kingdom plates (registered asset identities)')
pan, kg = img('art/acrylic/panorama.webp'), img('art/acrylic/kingdom.webp')
y = put(S, d, pan, 20, 70, 1760, [
  ('PANORAMA  plate key "panorama"   art/acrylic/panorama.webp   %dx%d' % pan.size, KEY),
  ('Serves views: tapestry (Western Realm), east (Eastern Tapestry), overview (Whole Tapestry). Original: art/Painterly Coastal Castle Valley.png. Raw: art/acrylic/panorama.png', TXT)])
y = put(S, d, kg, 20, y + 30, 1100, [
  ('KINGDOM  plate key "kingdom"   art/acrylic/kingdom.webp   %dx%d' % kg.size, KEY),
  ('Serves view: kingdom (Forgotten Kingdom). Original: art/medieval/Golden Valley Kingdom Panorama.png. Raw: art/acrylic/kingdom.png', TXT),
  ('PRIMARY acrylic benchmark per owner = the owner-provided Kingdom scene screenshot. That screenshot is not in the repository,', WARN),
  ('so this plate and the day render in Board 4 are the closest repo identities. Please confirm they match your screenshot.', WARN)])
S.crop((0, 0, 1800, y + 20)).save(OUT / '01_plates_panorama_kingdom.jpg', quality=88)

# ---- 2. homestead perspectives: layer, destination, identity, on-screen render and the cottage region
VIEWS = [  # id, layer, name, plate identity, cut-out (registered, not necessarily drawn), cut-out box on the plate
 ('tapestry', 1, 'Western Realm', 'plate panorama (art/acrylic/panorama.webp); cottage = painted plate pixels + roofCuts tiles', 'hsPanorama art/homestead/panorama.webp 158x109 (NOT drawn at runtime)', ('art/acrylic/panorama.webp', (614, 450, 772, 559), 'art/homestead/panorama.webp')),
 ('coast', 2, 'Coast = Layer 2 Homestead', 'plate fold (gallery/fold.png); cottage = painted plate pixels + roofCuts tiles', 'hsCoast art/homestead/coast.webp 682x364 (NOT drawn at runtime)', ('gallery/fold.png', (770, 444, 1452, 808), 'art/homestead/coast.webp')),
 ('homestead', 3, 'Forgotten Homestead = Layer 3 (yard)', 'plate yard (art/homestead/acrylic/yard.webp); cottage = hsHomestead cut-out DRAWN at runtime', 'hsHomestead art/homestead/acrylic/cottage.webp 994x576 (drawn)', ('art/homestead/acrylic/yard.webp', (422, 51, 1416, 627), 'art/homestead/acrylic/cottage.webp')),
]
S, d = page(1960, 1640, 'Board 2 of 4: every Homestead perspective. Only Layer 3 draws a replacement cottage at runtime')
x = 20
for vid, layer, name, plate, cut, (pp, box, cp) in VIEWS:
    shot = img('reference/10G.4A/destinations/%s/clean/scene_day.jpg' % vid)
    y = put(S, d, shot, x, 70, 620, [('LAYER %d  %s  (view "%s")' % (layer, name, vid), KEY), (plate, TXT)])
    crop = img(pp).crop(box)
    y = put(S, d, crop, x, y + 20, 620, [('Cottage region of the plate as painted (box %s)' % (box,), KEY)])
    cutim = Image.open(ROOT / cp).convert('RGBA'); bg = Image.new('RGBA', cutim.size, (196, 196, 196, 255)); bg.alpha_composite(cutim)
    put(S, d, bg.convert('RGB'), x, y + 20, 620, [('Registered cut-out: ' + cut, KEY)])
    x += 640
d.text((20, 1600), 'Layer 1 also shows the cottage in east/overview at smaller scale (same panorama plate). Layer numbers follow the registry "level" in engine/destinations.mjs.', font=f(18), fill=TXT)
S.save(OUT / '02_homestead_perspectives.jpg', quality=88)

# ---- 3. four cottage designs at comparable scale (same display height); decision labels A-D
DES = [('A', 'Layer 3 yard cut-out', 'hsHomestead  art/homestead/acrylic/cottage.webp  994x576', 'art/homestead/acrylic/cottage.webp', 'steep gable, two blue-paned windows, ivy, central door, ONE chimney. Drawn at runtime.'),
       ('B', 'Layer 2 coast', 'hsCoast  art/homestead/coast.webp  682x364', 'art/homestead/coast.webp', 'one chimney, door centre, one window left. Registered, not drawn; the on-screen Layer 2 cottage is the fold.png plate pixels.'),
       ('C', 'Layer 1 tapestry cloth', 'hsTapestry  art/homestead/tapestry.webp  196x135', 'art/homestead/tapestry.webp', 'second small chimney on the left. Registered to study/art/coast.png, not drawn.'),
       ('D', 'Layer 1 panorama', 'hsPanorama  art/homestead/panorama.webp  158x109', 'art/homestead/panorama.webp', 'second small chimney on the left. Registered, not drawn; the on-screen cottage is the panorama plate pixels.')]
H = 520; tiles = []
for L, n, ident, p, note in DES:
    im = Image.open(ROOT / p).convert('RGBA'); bg = Image.new('RGBA', im.size, (196, 196, 196, 255)); bg.alpha_composite(im)
    tiles.append((L, n, ident, note, bg.convert('RGB').resize((int(im.width * H / im.height), H), Image.LANCZOS)))
W = sum(t[4].width for t in tiles) + 20 * (len(tiles) + 1)
S, d = page(max(W, 2000), H + 330, 'Board 3 of 4: the four cottage designs at the same display height (resampled; native sizes in captions)')
x = 20
for L, n, ident, note, t in tiles:
    d.text((x, 70), '%s  %s' % (L, n), font=f(26), fill=KEY); d.text((x, 104), ident, font=f(16), fill=TXT)
    S.paste(t, (x, 134)); words = note.split(); lines, cur = [], ''
    for w in words:
        if d.textlength(cur + ' ' + w, font=f(16)) > max(t.width, 420): lines.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
    lines.append(cur)
    for i, l in enumerate(lines): d.text((x, 134 + H + 8 + 20 * i), l, font=f(16), fill=TXT)
    x += t.width + 20
d.text((20, H + 240), 'OWNER DECISION D1 (not made by this package): which design is the canonical Fold cottage? The ids and cut-outs stay as they are until you choose.', font=f(22), fill=WARN)
d.text((20, H + 276), 'Layer 3 is your non-benchmark; Layer 2 is your preferred secondary benchmark. B is the registered Layer 2 cut-out, but the on-screen Layer 2 cottage is plate pixels (Board 2).', font=f(18), fill=TXT)
S.crop((0, 0, S.width, H + 320)).save(OUT / '03_cottage_designs.jpg', quality=88)

# ---- 4. all ten daytime views
V = [('tapestry', 'Western Realm', 1, 'panorama'), ('east', 'Eastern Tapestry', 1, 'panorama'), ('overview', 'Whole Tapestry', 1, 'panorama'),
     ('coast', 'Coast (Layer 2 Homestead)', 2, 'fold + gallery seasonal plates'), ('kingdom', 'Forgotten Kingdom', 2, 'kingdom'),
     ('homestead', 'Forgotten Homestead (Layer 3)', 3, 'yard'), ('grove', 'Ancient Grove', 3, 'hollow'), ('tournament', 'Tournament Grounds', 3, 'tournament'),
     ('ancientSpring', 'Ancient Spring', 4, 'ancientSpring'), ('sunkenSanctuary', 'Sunken Sanctuary', 4, 'sunkenSanctuary (art/depths/sunkenSanctuary.webp, never repainted)')]
PW = 700; S, d = page(2 * PW + 60, 70 + 5 * 440, 'Board 4 of 4: current daytime renders of all ten views (seed-0 world, 12:00, unframed, 1920x1080 exports)')
for i, (vid, name, lvl, plate) in enumerate(V):
    x, y = 20 + (i % 2) * (PW + 20), 70 + (i // 2) * 440
    d.text((x, y), 'L%d  %s  [%s]' % (lvl, name, vid), font=f(21), fill=KEY); d.text((x, y + 26), 'plate: ' + plate, font=f(16), fill=TXT)
    S.paste(img('reference/10G.4A/destinations/%s/clean/scene_day.jpg' % vid).resize((PW, 394), Image.LANCZOS), (x, y + 46))
S.save(OUT / '04_all_views_day.jpg', quality=88)
print('ok', [p.name for p in sorted(OUT.glob('*.jpg'))])
