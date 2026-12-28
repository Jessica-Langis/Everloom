"""Register the original juvenile sheet on the Homestead perch and breast pivots."""
import hashlib, json
from pathlib import Path
from PIL import Image

dest = Path(__file__).resolve().parent
src = dest.parents[2]/'Everloom Art Library'/'New'/'Everloom-Juvenile-Chickadee.png'
if hashlib.sha256(src.read_bytes()).hexdigest() != '031e71b928d8a17fced61a6b64a56eecfcfc76299b3461cd19ecfe03a9ab45f5':
    raise ValueError('Unexpected juvenile source')
sheet = Image.open(src).convert('RGBA')
frames = json.loads(src.with_suffix('.json').read_text(encoding='utf-8-sig'))['frames']
atlas = Image.new('RGBA',(640,480))
order = ['emerge','look','crouch','perch','lift','pushOff','sweep','glide',
         'upstroke','midbeat','downstroke','landing']
for i,name in enumerate(order):
    x,y,w,h = frames[name]['rect']
    px,py = frames[name]['pivot']
    tile = sheet.crop((x,y,x+w,y+h))
    # One scale across the full wingbeat. Runtime applies the existing 0.88.
    tile.putalpha(tile.getchannel('A').point(lambda a: a if a>3 else 0))
    tile = tile.resize((round(w*.41),round(h*.41)), Image.Resampling.LANCZOS)
    left,top = 92-round(px*.41),98-round(py*.41)
    assert 0 <= left <= 160-tile.width and 0 <= top <= 160-tile.height, name
    atlas.paste(tile,(160*(i%4)+left,160*(i//4)+top))
atlas.save(dest/'juvenile.webp',lossless=True,method=6)
