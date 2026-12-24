"""Run with the external folder containing the supplied ZIPs. Pillow + NumPy."""
from pathlib import Path
from zipfile import ZipFile
import json, hashlib, sys, io
import numpy as np
from PIL import Image
root = Path(__file__).parent
ledger = json.loads((root/'sources.json').read_text())['sheets']
inputs = {}
for path in Path(sys.argv[1]).rglob('*.zip'):
    with ZipFile(path) as z:
        for name in z.namelist():
            if name in ledger and name not in inputs:
                data = z.read(name)
                assert hashlib.sha256(data).hexdigest() == ledger[name]['sha256']
                inputs[name] = data

# Coordinates are exclusive at right and bottom. Take only the painted
# material inside a face. Keep silhouettes on standalone ground objects.
atlas = Image.new('RGBA', (768,1024))
cells = {}
u = v = 3
shelf = 0
def take(key, prefix, rect, material, state, mask='face'):
    name, = [k for k in ledger if k.startswith(prefix)]
    im = Image.open(io.BytesIO(inputs[name])).crop(rect)
    a = np.array(im)
    y,x = np.indices(a.shape[:2])
    h,w = y.shape
    edge = np.minimum(np.minimum(x,w-1-x)/w,np.minimum(y,h-1-y)/h)
    opacity = np.clip((a[:,:,3].astype(float)-24)/231,0,1)
    if mask=='face':
        opacity *= np.clip(edge*5,0,1)
    else:
        opacity *= np.clip(edge*40,0,1)
    a[:,:,3] = np.rint(255*opacity)
    im = Image.fromarray(a)
    # At 1080p the Fold receives 2.4 pixels per logical unit. Keep
    # the close faces at source detail, pack the distant cells compactly.
    limit = 172 if key.startswith(('wall','beam','roof','chimney')) or key in {
        'rehung','oldDoor','barred','brokenDoor','lichen','breach','foliage'} else 72
    im.thumbnail((limit,limit),Image.Resampling.LANCZOS)
    assert im.getchannel('A').getextrema()[0]<32 and im.getchannel('A').getextrema()[1]>180,key
    global u,v,shelf
    if u+im.width+3>atlas.width:
        u,v,shelf=3,v+shelf+6,0
    assert key not in cells and v+im.height+3<=atlas.height
    atlas.paste(im,(u,v))
    cells[key]=dict(sheet=name,source=rect,material=material,state=state,mask=mask,
                    pivot=[.5,1],cell=[u,v,*im.size])
    u+=im.width+6
    shelf=max(shelf,im.height)
states='weathered neglected damaged ruined rebuilding restored inherited'.split()
for part,material,row in [
    ('roof','tile',[(366,261,459,319),(577,256,684,318),(778,255,885,317),(991,250,1075,317),(1150,250,1260,318),(1400,253,1495,318),(1604,256,1702,319)]),
    ('wall','stone',[(300,340,483,406),(517,340,693,406),(730,340,903,406),(943,340,1115,406),(1142,339,1312,409),(1345,340,1514,405),(1550,340,1732,405)]),
    ('beam','oak',[(285,420,470,441),(507,419,684,442),(722,418,890,441),(927,420,1105,485),(1143,434,1315,460),(1340,419,1518,441),(1557,420,1730,442)])]:
    for status,box in zip(states,row):
        take(part+status[0].upper()+status[1:],'Medieval Cottage',box,material,status)
for key,box,m,s in [
    ('rehung',(1389,374,1486,489),'oak','restored'),('oldDoor',(279,375,381,489),'oak','inherited'),
    ('brokenPane',(762,185,975,308),'pine','damaged'),('ivyPane',(1258,181,1475,310),'pine','neglected'),
    ('boarded',(1010,183,1224,309),'oak','ruined'),('brokenDoor',(714,367,808,490),'oak','damaged'),
    ('barred',(906,372,1057,492),'oak','closed'),('chimney',(744,48,851,156),'stone','damaged')]:
    take(key,'Everloom Residential',box,m,s)
for key,box,m,s in [
    ('portcullis',(325,511,413,604),'oak','closed'),('gateBreach',(826,521,916,606),'oak','damaged'),
    ('gateMoss',(570,517,658,601),'oak','weathered'),('lichen',(548,49,617,138),'stone','weathered'),
    ('breach',(937,94,992,159),'stone','damaged'),('foliage',(1448,760,1563,867),'stone','ruined')]:
    take(key,'Painted Medieval Castle',box,m,s)
for key,box,s in [('rut',(1330,609,1518,664),'damaged'),('paving',(21,609,211,663),'restored'),
                  ('track',(1118,610,1290,663),'weathered'),('verge',(906,607,1080,664),'neglected')]:
    take(key,'Medieval Mill',box,'earth',s)
for key,box,s in [('turf',(1000,750,1167,808),'neglected'),('worn',(220,750,381,809),'weathered'),
                  ('gravel',(406,751,578,808),'restored')]:
    take(key,'Medieval Tournament',box,'earth',s)
for key,box,s in [('fallow',(1384,450,1541,509),'neglected'),('shoots',(236,452,360,507),'restored')]:
    take(key,'Agricultural',box,'earth',s)
for key,prefix,box,m,s in [
    ('bush','Agricultural',(1019,647,1149,759),'vegetation','neglected'),
    ('sapling','Agricultural',(1402,645,1475,762),'vegetation','neglected'),
    ('cart','Unrest',(690,202,835,296),'oak','fall'),
    ('scout','Unrest',(451,588,555,747),'traveler','rediscovery'),
    ('scaffold','Medieval Cottage',(1139,776,1292,880),'oak','rebuilding'),
    ('stone','Medieval Village Rebuilding',(460,477,572,586),'stone','rebuilding'),
    ('timber','Medieval Village Rebuilding',(575,490,690,584),'oak','rebuilding'),
    ('wagon','Medieval Village Reconstruction',(447,510,626,614),'stone','rebuilding'),
    ('rubble','Agricultural',(241,773,383,871),'stone','remnant'),
    ('fallen','Unrest',(1523,745,1664,879),'stone','remnant')]:
    take(key,prefix,box,m,s,'silhouette')
for i in range(7):
    take('mason'+str(i),'Medieval Mason',(219*i,560,219*i+218,770),'worker','rebuilding','silhouette')
from soften_ground import soften
soften(atlas, {k:v['cell'] for k,v in cells.items()})
atlas.crop((0,0,atlas.width,v+shelf+3)).save(root/'history.webp',lossless=True,method=6)
(root/'cells.json').write_text(json.dumps(cells,indent=2)+'\n')
(root/'cells.mjs').write_text('export const historyCells='+json.dumps({k:v['cell'] for k,v in cells.items()})+'\n')
