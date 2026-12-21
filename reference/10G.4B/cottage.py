"""10G.4B: reference of the painted Layer 2 cottage (gallery/fold.png), measured from the plate as painted. Read only. Does not choose a canonical cottage."""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ROOT = Path.cwd(); OUT = ROOT / 'reference/10G.4B/cottage'; OUT.mkdir(exist_ok=True)
f = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
BOX = (770, 444, 1452, 808)       # art/homestead/layers.mjs homesteadLayers.coast.box on gallery/fold.png
plate = Image.open(ROOT / 'gallery/fold.png').convert('RGB'); crop = plate.crop(BOX); crop.save(OUT / 'layer2_painted_cottage_native.png', optimize=True)
# features: crop-2x rectangles converted to native fold.png px (x/2 + 770, y/2 + 444)
F2 = [('1 roof', (160, 108, 880, 375), 'single long gable roof, terracotta tiles; the near slope faces the viewer, ridge along the top, eave along the bottom; moss and ivy on the upper-left part'),
      ('2 chimney', (808, 25, 924, 160), 'one chimney only: red brick stack on a stone base, at the right gable end of the ridge'),
      ('3 roof hole (large)', (655, 200, 750, 300), 'open rafters in the right-centre roof slope'),
      ('4 roof hole (small)', (225, 248, 290, 320), 'smaller open gap near the upper-left edge of the roof'),
      ('5 window (front, left)', (268, 405, 345, 472), 'only window visible on the long wall: timber frame, four leaded panes'),
      ('6 gable window', (918, 235, 942, 282), 'narrow slit window high in the right gable wall'),
      ('7 gable wall', (850, 130, 1090, 400), 'rubble stone end wall with a pitched roof edge; plain, no door visible'),
      ('8 front wall + ivy', (170, 375, 800, 470), 'low rubble stone wall under the eave, ivy climbing the middle section; lower part hidden by meadow grass'),
      ('9 door', None, 'NOT VISIBLE: the long front wall is hidden by grass below the eave and the gable wall shows no door. Cut-outs A to D all show a door; the painted plate does not.')]
def nat(r): return [r[0] // 2 + BOX[0], r[1] // 2 + BOX[1], r[2] // 2 + BOX[0], r[3] // 2 + BOX[1]]
big = crop.resize((crop.width * 2, crop.height * 2), Image.LANCZOS); d = ImageDraw.Draw(big)
for lab, r, _ in F2:
    if r: d.rectangle(r, outline=(255, 235, 60), width=3); d.rectangle([r[0], r[1] - 22, r[0] + 9 * len(lab) + 8, r[1]], fill=(0, 0, 0)); d.text((r[0] + 4, r[1] - 20), lab, font=f(15), fill=(255, 235, 60))
S = Image.new('RGB', (big.width, big.height + 40 + 26 * len(F2)), (24, 24, 24)); S.paste(big, (0, 0)); d = ImageDraw.Draw(S)
for i, (lab, r, txt) in enumerate(F2): d.text((10, big.height + 10 + i * 26), '%s: %s' % (lab, txt), font=f(14), fill=(255, 255, 255) if r else (255, 130, 110))
S.save(OUT / 'layer2_painted_cottage_annotated.jpg', quality=88)
roof, chim, wall = nat(F2[0][1]), nat(F2[1][1]), nat(F2[6][1])
meas = dict(source='gallery/fold.png', box_native=BOX, note='Measured by eye on the painted plate, native pixels of gallery/fold.png (1672x941). Roughly +/-6 px.',
  features=[dict(name=l, native_rect=None if r is None else nat(r), observation=t) for l, r, t in F2],
  proportions=dict(roof_width_px=roof[2] - roof[0], roof_height_px=roof[3] - roof[1], chimney_width_px=chim[2] - chim[0], chimney_height_px=chim[3] - chim[1],
    chimney_to_roof_width=round((chim[2] - chim[0]) / (roof[2] - roof[0]), 2), gable_wall_width_px=wall[2] - wall[0], gable_wall_height_px=wall[3] - wall[1], chimney_count=1, window_count_visible=2, door_visible=False),
  viewpoint='three-quarter view: the long wall faces the viewer (low, mostly hidden by grass); the gable end with the chimney is at the right',
  differs_from_cutouts='Cut-outs hsHomestead, hsCoast, hsTapestry, hsPanorama are front elevations with a central door and two windows; none shows the plate cottage long damaged roof, single visible front window and hidden door.')
(OUT / 'layer2_painted_cottage.json').write_text(json.dumps(meas, indent=1) + '\n'); print(meas['proportions'])
