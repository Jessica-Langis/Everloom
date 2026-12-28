"""Reference crops and registration masks for the artwork still missing after
10H.5. Run from the repository root: python3 reference/10H5/packages.py"""
import json
import os
import re
from PIL import Image, ImageDraw

OUT = 'reference/10H5'
# Use the active plates, not the earlier acrylic studies.
with open('engine/artwork.mjs', encoding='utf8') as registry:
    sources = json.loads(registry.read().split('=', 1)[1])
ACRYLIC = {key: os.path.join('engine', sources[key]) for key in ('kingdom', 'panorama')}


def save(folder, name, image):
    os.makedirs(f'{OUT}/{folder}', exist_ok=True)
    image.save(f'{OUT}/{folder}/{name}.png', optimize=True)


def banners(only=None):
    meta = json.load(open('reference/10H4/bare/bare.json'))
    for folder, key, margin in [('kingdom-arch-banner', 'kingdom.banner5', 60)] + [
            ('panorama-small-cloths', f'panorama.{n}', 24) for n in ('flag1', 'flag2', 'flag3', 'banner0')]:
        view, part = key.split('.')
        if only and view != only: continue
        x, y = meta[key][:2]
        cloth = Image.open(f'reference/10H4/bare/{view}-{part}.png').getchannel('A')
        box = (x - margin, y - margin, x + cloth.width + margin, y + cloth.height + margin)
        if view == 'panorama':
            # Match the east overlay and actual cloth spans, preserving the
            # original crop coordinates so review links remain stable.
            with open('engine/banners.mjs') as f:
                spec = json.loads(re.search(r'const panoramaRepairs=(\{.*?\n\})', f.read(), re.S).group(1))
            px, py, _, _, rows = spec[key]
            east = Image.open(os.path.join('engine', sources['easternPaint']))
            split = Image.open(ACRYLIC[view]).width - east.width
            crop = east.convert('RGB').crop((box[0]-split, box[1], box[2]-split, box[3]))
            mask = Image.new('L', crop.size, 0)
            for i, (left, right) in enumerate(rows):
                u, v = px-box[0], py-box[1]+i
                mask.paste(255, (u+left, v, u+right, v+1))
        else:
            crop = Image.open(ACRYLIC[view]).convert('RGB').crop(box)
            mask = Image.new('L', crop.size, 0)
            mask.paste(cloth.point(lambda a: 255 if a > 40 else 0), (margin, margin))
        save(folder, f'{part}-reference-{box[0]}-{box[1]}', crop)
        save(folder, f'{part}-mask', mask)


def cells(sheet, frames):
    atlas = Image.open(f'art/worksites/{sheet}.webp').convert('RGBA')
    strip = Image.new('RGBA', (128 * len(frames), 104))
    for i, f in enumerate(frames):
        strip.paste(atlas.crop((f * 128, 0, f * 128 + 128, 104)), (i * 128, 0))
    return strip


def activity():
    # Coast survey units (800 x 450) on the 1672 x 941 close plate.
    coast = Image.open('study/art/coast.png').convert('RGB')
    s = coast.width / 800
    save('mill-activity', 'road-reference', coast.crop((int(185 * s), int(205 * s), int(285 * s), int(290 * s))))
    save('mill-activity', 'current-carrier', cells('mill', range(8)))
    kingdom = Image.open(ACRYLIC['kingdom']).convert('RGB')
    s = kingdom.width / 800
    save('stable-activity', 'yard-reference', kingdom.crop((int(70 * s), int(205 * s), int(140 * s), int(240 * s))))
    save('stable-activity', 'current-stable', cells('stable', range(4)))
    atlas = Image.open('art/depths/dolphin.webp').convert('RGBA')
    save('dolphin-turning', 'current-cycle', atlas)


# Cottage silhouettes traced on each crop: roof, gable, walls and chimney.
COTTAGE = {
    'homestead': '174,317 280,186 720,93 723,25 814,25 820,118 884,317 872,422 696,447 689,503 267,512 170,460 170,397',
    'coast': '85,190 140,130 200,68 400,60 405,12 462,12 465,68 535,180 500,195 480,255 180,300 80,280',
}


def cottage():
    src = open('art/homestead/layers.mjs').read()
    layers = json.loads(re.search(r'homesteadLayers=(\{.*\})', src).group(1))
    for view, points in COTTAGE.items():
        data = layers[view]
        crop = Image.open(data['plate']).convert('RGB').crop(data['box'])
        mask = Image.new('L', crop.size, 0)
        ImageDraw.Draw(mask).polygon([tuple(map(int, p.split(','))) for p in points.split()], fill=255)
        save('homestead-states', f"{view}-reference-{data['box'][0]}-{data['box'][1]}", crop)
        save('homestead-states', f'{view}-mask', mask)


if __name__ == '__main__':
    banners()
    activity()
    cottage()
