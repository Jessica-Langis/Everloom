"""Pack only the grandstand fittings from the approved external sheet."""
import hashlib, json
from pathlib import Path
from PIL import Image

dest = Path(__file__).resolve().parent
source = dest.parents[2] / 'Everloom Art Library' / 'New' / 'Everloom-Renaissance-Trim.png'
if hashlib.sha256(source.read_bytes()).hexdigest() != '73584c673227945b29aba030e121f2402d8c28881e76c002669d9d22bd698e94':
    raise ValueError('Unexpected trim source')
frames = json.loads(source.with_suffix('.json').read_text(encoding='utf-8-sig'))['frames']
sheet = Image.open(source).convert('RGBA')
plate = Image.new('RGBA', (528, 184))
for key, left, top, width, height in [
    ('canopyBlue', 2, 2, 256, 46), ('canopyCrimson', 266, 2, 256, 46),
    ('garlandRoses', 2, 52, 256, 72), ('garlandCornflowers', 266, 52, 256, 72),
    ('rosetteCrimson', 2, 128, 38, 52), ('shieldLily', 46, 128, 38, 52),
    ('rosetteBlue', 90, 128, 38, 52)]:
    x,y,w,h = frames[key]
    tile = sheet.crop((x,y,x+w,y+h))
    plate.paste(tile.resize((width,height), Image.Resampling.LANCZOS), (left,top))
plate.save(dest/'trim.webp', lossless=True, method=6)
