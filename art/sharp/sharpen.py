"""Foliage sharpening (owner-selected strength B). Run from the repository root.

Writes art/sharp/<key>.webp from the untouched originals below. To roll back,
point the keys in engine/artwork.mjs at the originals again. Needs Pillow.
"""
from PIL import Image, ImageChops, ImageFilter

ORIGINALS = {
    **{k: f'art/acrylic/{k}.webp' for k in
       ['kingdom', 'tournament', 'panorama', 'whole', 'wholeSeasons', 'hollow', 'ancientSpring']},
    'sunkenSanctuary': 'art/depths/ruins.webp',
    'coast': 'study/art/coast.png', 'fold': 'gallery/fold.png', 'yard': 'art/homestead/acrylic/yard.webp',
    'spring': 'engine/spring.webp', 'autumn': 'engine/autumn.webp', 'winter': 'engine/winter.webp',
    'verge': 'art/homestead/acrylic/verge.webp',
    **{'verge' + s.title(): f'art/homestead/acrylic/verge-{s}.webp' for s in ['spring', 'autumn', 'winter']},
    'hsHomestead': 'art/homestead/acrylic/cottage.webp',
    **{'hs' + s.title(): f'art/homestead/{s}.webp' for s in ['coast', 'tapestry', 'panorama']},
    'coastPlanting': 'art/planting/coast.webp',
}


def foliage(image):
    h, s, v = image.convert('HSV').split()
    # Yellow-green to blue-green, with some colour and not near black or white.
    mask = ImageChops.multiply(h.point(lambda x: 255 if 28 <= x <= 115 else 0),
                               s.point(lambda x: 255 if x > 60 else 0))
    mask = ImageChops.multiply(mask, v.point(lambda x: 255 if 25 < x < 235 else 0))
    return mask.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(3))


for key, path in ORIGINALS.items():
    source = Image.open(path).convert('RGBA')
    rgb = source.convert('RGB')
    crisp = rgb.filter(ImageFilter.UnsharpMask(radius=1.6, percent=100, threshold=2))
    out = Image.composite(crisp, rgb, foliage(rgb))
    alpha = source.getchannel('A')
    if alpha.getextrema()[0] < 255:
        out.putalpha(alpha)
    out.save(f'art/sharp/{key}.webp', 'WEBP', quality=92, method=6, exact=True)
    print(key, source.size, f'{round(float(__import__("os").path.getsize(path))/1e3)} -> '
          f'{round(__import__("os").path.getsize(f"art/sharp/{key}.webp")/1e3)} kB')
