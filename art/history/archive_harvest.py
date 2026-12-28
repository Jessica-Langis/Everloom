"""Pack existing crops and crates into the unused final history row.
Run after the history build with the art library New folder as argument.
"""
from pathlib import Path
import hashlib, json, sys
from PIL import Image, ImageChops

root = Path(__file__).parent
src = Path(sys.argv[1]) / 'Agricultural Reclamation Spritesheet.png'
if hashlib.sha256(src.read_bytes()).hexdigest() != '8d1e18ac271a8fb4a654a806054fee5f72768d02c5301036a049b6b2adbb2e7d':
    raise ValueError('Unexpected source')
sheet = Image.open(src).convert('RGBA')
atlas = Image.open(root/'history.webp').convert('RGBA')
ledger = json.loads((root/'cells.json').read_text())
x, y, w, h = ledger['shoots']['cell']
mask = atlas.crop((x,y,x+w,y+h)).getchannel('A')
for name, box, cell in [
    ('ripeGrain', (795,440,942,511), (90,956,72,32)),
    ('cutRows', (1190,444,1333,511), (168,956,72,32)),
    ('produceCrates', (1355,222,1489,317), (246,956,76,54)),
]:
    x,y,w,h = cell
    tile = sheet.crop(box).resize((w,h),Image.Resampling.LANCZOS)
    if name != 'produceCrates':
        tile.putalpha(ImageChops.multiply(tile.getchannel('A'),mask))
    if name not in ledger and atlas.crop((x,y,x+w,y+h)).getbbox():
        raise ValueError('History row occupied')
    atlas.paste(tile,(x,y))
    ledger[name] = dict(sheet=src.name,source=box,material='earth' if name!='produceCrates' else 'timber',
                        state='restored',mask='face' if name!='produceCrates' else 'piece',pivot=[.5,1],cell=cell)
atlas.save(root/'history.webp',lossless=True,method=6)
(root/'cells.json').write_bytes((json.dumps(ledger,indent=2)+'\n').encode())
rects = {k:v['cell'] for k,v in ledger.items()}
(root/'cells.mjs').write_bytes(('export const historyCells='+json.dumps(rects)+'\n').encode())
