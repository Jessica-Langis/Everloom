"""Pack the library's 12 calf strokes and two glides on the adult grid."""
from pathlib import Path
from PIL import Image
import hashlib, json

dest = Path(__file__).resolve().parent
src = dest.parents[2]/'Everloom Art Library'/'New'/'Everloom-Dolphin-Calf.png'
if hashlib.sha256(src.read_bytes()).hexdigest() != '5b5104040e0bfb2de8094dfd49937084e1c0209385f4814da72d96c54a669497':
    raise ValueError('Unexpected dolphin calf sheet')
frames = json.loads(src.with_suffix('.json').read_text(encoding='utf-8-sig'))['frames']
sheet = Image.open(src).convert('RGBA')
strip = Image.new('RGBA',(14*256,176))
# Register the eye across strokes so the flukes move without shifting the head.
eyes = [(237,135),(551,136),(866,135),(1182,136),
        (241,455),(556,455),(870,454),(1186,454),
        (245,771),(557,771),(869,771),(1185,773)]
assert len(frames)==14
for i,frame in enumerate(frames):
    x,y,w,h = frame['rect']
    tile = sheet.crop((x,y,x+w,y+h))
    tile.putalpha(tile.getchannel('A').point(lambda a: a if a>10 else 0))
    l,t,r,b = tile.getbbox()
    tile = tile.crop((l,t,r,b))
    if i<12:
        scale = .80
        ex,ey = eyes[i]
        left,top = 209-round((ex-x-l)*scale),59-round((ey-y-t)*scale)
    else:
        # Match the swim length along the body axis, not the larger source crop.
        scale = (204 if i==12 else 230)/tile.width
        left,top = round((256-tile.width*scale)/2),round((176-tile.height*scale)/2)
    tile = tile.resize((round(tile.width*scale),round(tile.height*scale)),Image.Resampling.LANCZOS)
    assert 0<=left<=256-tile.width and 0<=top<=176-tile.height, (i,left,top,tile.size)
    strip.paste(tile,(i*256+left,top))
strip.save(dest/'dolphin-calf.webp',lossless=True,method=6)
