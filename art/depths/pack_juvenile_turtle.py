"""Pack the library turtle on the adult's 176 x 100 stroke grid."""
from pathlib import Path
from PIL import Image
import hashlib, json

dest = Path(__file__).resolve().parent
src = dest.parents[2]/'Everloom Art Library'/'New'/'Everloom-Juvenile-Sea-Turtle.png'
if hashlib.sha256(src.read_bytes()).hexdigest() != '6b2a06cbb6c13da30d8544d0581e3ba85062456655a15f8b95bb778e3c143d8e':
    raise ValueError('Unexpected turtle sheet')
data = json.loads(src.with_suffix('.json').read_text(encoding='utf-8-sig'))
sheet = Image.open(src).convert('RGBA')
order = data['suggestedStroke']
assert sorted(order) == list(range(8))
atlas = Image.new('RGBA',(8*176,100))
for i,k in enumerate(order):
    x,y,w,h = data['frames'][k]
    # Same shell origin and scale for every stroke, including folded flippers.
    pose = sheet.crop((x,y+10,x+w,y+238))
    pose.putalpha(pose.getchannel('A').point(lambda a: a if a>10 else 0))
    assert pose.getbbox()[1]>0 and pose.getbbox()[3]<pose.height
    atlas.paste(pose.resize((162,100),Image.Resampling.LANCZOS),(176*i+7,0))
atlas.save(dest/'juvenile-turtle.webp',lossless=True,method=6)
