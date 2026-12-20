"""10F.5B. Extract the Homestead household, crew, prop and vegetation cells from the owner's
alpha sheets into one transparent atlas (art/homestead/household.webp) and its cell table.

Run: python3 art/homestead/sprites.py <extracted-sheets-dir> <out-dir>
Cell format matches engine/animation.mjs: [x, y, w, h, pivot, k]. A standing adult man is 64
people units, so k = units per source pixel. Faint matte haze (alpha < 40) is removed."""
import sys, json, hashlib
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from segment import split_band, split_at, tight

SRC = Path(sys.argv[1]); OUT = Path(sys.argv[2])
SHEETS = {
 'chars':   SRC / 'c/Medieval Village Character Animation Sheet-1.png',
 'life':    SRC / 'c/Medieval Village Life Sprite Sheet-3.png',
 'workers': SRC / 'c/Medieval Homestead Workers Sprite Sheet-2.png',
 'cottage': SRC / 'a/Medieval Cottage Homestead Asset Sheet-2.png',
}
IMG = {k: np.asarray(Image.open(p).convert('RGBA')).copy() for k, p in SHEETS.items()}
for k, a in IMG.items():          # remove the matte haze, keep a soft edge
    al = a[..., 3].astype(float)
    a[..., 3] = np.clip((al - 40) * 255 / 110, 0, 255).astype('uint8')
ALPHA = {k: a[..., 3] for k, a in IMG.items()}

def band(sheet, y0, y1, x0=0, gap=2, **kw): return split_band(ALPHA[sheet], y0, y1, x0, gap=gap, **kw)
def cut(sheet, y0, y1, edges, x0=0): return split_at(ALPHA[sheet], y0, y1, edges)

# ---- selections: name -> (sheet, [boxes], class) --------------------------------------------
sel = {}
def take(name, sheet, boxes, kind, note=''): sel[name] = dict(sheet=sheet, boxes=[list(map(int, b)) for b in boxes], kind=kind, note=note)

ch = {n: band('chars', a, b) for n, a, b in [('woman',0,162),('man',165,345),('boy',348,485),('girl',490,650),('oldwoman',652,822),('oldman',825,1015)]}
take('hhWomanWalk','chars',ch['woman'][0:6],'walk'); take('hhWomanBasket','chars',ch['woman'][6:12],'walk')
take('hhManWalk','chars',ch['man'][0:6],'walk');     take('hhManFirewood','chars',ch['man'][6:12],'walk')
take('hhBoyRun','chars',ch['boy'][0:6],'walk');      take('hhBoyDog','chars',ch['boy'][6:11],'stance','dog baked in')
take('hhGirlRun','chars',ch['girl'][0:6],'walk');    take('hhGirlLavender','chars',ch['girl'][6:11],'stance','basket and lavender baked in')
take('hhSweepWalk','chars',ch['oldwoman'][0:6],'walk'); take('hhSweep','chars',ch['oldwoman'][6:11],'stance','swept litter baked in')
take('hhElderWalk','chars',ch['oldman'][0:5],'walk'); take('hhElderSit','chars',ch['oldman'][5:11],'stance','bench baked in')

lf = {n: band('life', a, b) for n, a, b in [('man',0,155),('woman',158,310),('elders',445,585),('field',716,862),('chick',866,1010)]}
take('hhHammerBench','life',lf['man'][9:13],'stance','bench baked in')
take('hhHarvest','life',lf['woman'][9:14],'stance','basket and plants baked in')
take('hhElderTalk','life',lf['elders'][8:12],'stance','two elders and bench baked in')
take('hhDig','life',lf['field'][0:4],'stance','turned soil baked in')
take('hhWaterCan','life',lf['field'][8:12],'stance','watered plants baked in')
take('hhFeedHens','life',lf['chick'][1:6],'stance','hens baked in')
take('hhLaundry','life',cut('life',592,712,[1042,1168,1300,1428])[-5:],'stance','line and posts baked in')

wk = ALPHA['workers']
take('hsLadderUp','workers',[tight(wk,(155,5,292,230)),tight(wk,(322,5,455,230))],'stance','ladder baked in')
mas = cut('workers',240,420,[150,325,510,690,865,1046,1212,1390])
take('hsMason','workers',mas[1:9],'stance','wall courses baked in; frame rises with work')
car = cut('workers',425,625,[150,320,505,705,893,1082,1262,1380])
take('hsBeamWalk','workers',car[1:3],'walk')
take('hsPlane','workers',[car[3],car[5]],'stance','sawhorse baked in')
take('hsSaw','workers',[car[4]],'stance','sawhorse baked in')
take('hsHammer','workers',car[6:8],'stance','sawhorse and post baked in')
take('hsRake','workers',band('workers',630,815,150,gap=3)[0:4],'stance','raked soil baked in')
take('hsWater','workers',band('workers',630,815,150,gap=3)[4:7],'stance','flowers baked in')
take('hsPlantKneel','workers',band('workers',820,1015,150,gap=3)[0:4],'stance','seedlings and basket baked in')
take('hsFlowerWalk','workers',band('workers',820,1015,150,gap=3)[4:7],'walk','flower basket carried')

cb = ALPHA['cottage']
rf = band('cottage',455,525,gap=1)
props = band('cottage',808,868,gap=1)
walls = band('cottage',528,612,gap=1)
names = ['scaffoldA','scaffoldB','scaffoldC','ladderA','ladderB','ladderC','sawhorse','barrels','stoneMound','wheelbarrow','rope','bucket','basket','logs','timberStack','stones','stoneMoundB']
for n, b in zip(names, props): take('p_'+n,'cottage',[b],'prop')
take('p_tileStack','cottage',[tight(cb,(786,473,845,513)),tight(cb,(846,473,900,513))][0:1],'prop')
take('p_gateA','cottage',[walls[4]],'part'); take('p_gateB','cottage',[walls[5]],'part'); take('p_gateC','cottage',[walls[6]],'part')
for i in range(4): take(f'p_wall{i}','cottage',[walls[i]],'part')
take('p_steps','cottage',[walls[7]],'part')

# ---- scale constants ------------------------------------------------------------------------
def med_h(name): return float(np.median([b[3] - b[1] for b in sel[name]['boxes']]))
woman_life = float(np.median([b[3] - b[1] for b in lf['woman'][0:5]]))
adult = {'chars': 64 / med_h('hhManWalk'), 'life': 58 / woman_life,
         'workers': 59 / med_h('hsFlowerWalk'), 'cottage': 64 / 62.0}
# Groups whose drawn proportions need their own scale (units, median body height).
target = {'hhElderWalk': 57, 'hhElderSit': 54, 'hhBoyDog': 40, 'p_scaffoldA': 92, 'p_scaffoldB': 80, 'p_scaffoldC': 80,
          'p_ladderA': 118, 'p_ladderB': 118, 'p_ladderC': 118, 'p_sawhorse': 32, 'p_barrels': 34, 'p_stoneMound': 30,
          'p_stoneMoundB': 30, 'p_wheelbarrow': 30, 'p_rope': 12, 'p_bucket': 17, 'p_basket': 18, 'p_logs': 16,
          'p_timberStack': 24, 'p_stones': 20, 'p_tileStack': 24}

# ---- pack ------------------------------------------------------------------------------------
PAD = 3; W = 2560
cells = {}; placements = []; x = y = rowh = 0
atlas_items = []
for name, d in sel.items():
    k = target[name] / med_h(name) if name in target else 1.0 if d['kind'] == 'part' else adult[d['sheet']]
    row = []
    for (x0, y0, x1, y1) in d['boxes']:
        sub = IMG[d['sheet']][y0:y1, x0:x1]
        w, h = x1 - x0, y1 - y0
        al = sub[..., 3].astype(float)
        ys, xs = np.mgrid[0:h, 0:w]
        if d['kind'] == 'walk':
            pivot = float((xs * al).sum() / max(al.sum(), 1))
        else:
            low = ys > h * .92
            pivot = float((xs * al * low).sum() / max((al * low).sum(), 1)) if (al * low).sum() else w / 2
        if x + w + PAD > W: x = 0; y += rowh + PAD; rowh = 0
        atlas_items.append((sub, x, y)); row.append([x, y, w, h, round(pivot, 1), round(k, 4)])
        x += w + PAD; rowh = max(rowh, h)
    cells[name] = row
H = y + rowh + PAD
atlas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
for sub, ax, ay in atlas_items: atlas.paste(Image.fromarray(sub, 'RGBA'), (ax, ay))
atlas.save(OUT / 'household.png', optimize=True)
atlas.save(OUT / 'household.webp', quality=92, method=6)
(OUT / 'household-cells.json').write_text(json.dumps(cells))
report = {n: dict(frames=len(d['boxes']), sheet=d['sheet'], kind=d['kind'], note=d['note'],
                  height_units=round(float(np.median([(b[3]-b[1]) for b in d['boxes']])) * cells[n][0][5], 1)) for n, d in sel.items()}
(OUT / 'household-report.json').write_text(json.dumps(report, indent=1))
print(atlas.size, len(cells), 'cell groups', sum(len(v) for v in cells.values()), 'frames')
for n, r in report.items(): print(f"{n:16}{r['frames']:3} frames  {r['height_units']:5} units  {r['note']}")
