"""10H: soften the painted light beams under the Ancient Spring.

Run from the repository root: python3 reference/refinement/pondlight.py
Reads the plate at 8ce4dd3 and rewrites art/acrylic/ancientSpring.webp. Only open
water between the roots is touched: the beam-width bands are pulled toward the
broad tone around them, while the knife strokes themselves are kept.
"""
import io, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter

PATH = 'art/acrylic/ancientSpring.webp'
data = subprocess.check_output(['git', 'show', f'8ce4dd3:{PATH}'])
plate = Image.open(io.BytesIO(data)).convert('RGB')
rgb = np.asarray(plate, np.float32)
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]

# Open water between the two root masses, above the stones, in plate pixels.
shape = Image.new('L', plate.size, 0)
ImageDraw.Draw(shape).polygon([(330, 425), (1070, 425), (1010, 560), (990, 700),
                               (830, 735), (520, 735), (400, 660)], fill=255)
region = np.asarray(shape.filter(ImageFilter.GaussianBlur(28)), np.float32) / 255
# Teal water only: warm roots and moss carry much more red than blue.
water = gaussian_filter(np.clip((b - r - 8) / 40, 0, 1), 2)
mask = region * water

def smooth(sigma):
    # Blur the water alone so dark roots never bleed into the tone.
    weight = gaussian_filter(water, sigma) + 1e-4
    return np.stack([gaussian_filter(rgb[..., i] * water, sigma) / weight for i in range(3)], -1)

bands = smooth(9) - smooth(60)
out = np.clip(rgb - .62 * bands * mask[..., None], 0, 255).astype(np.uint8)
Image.fromarray(out).save(PATH, 'WEBP', quality=94, method=6)
print(PATH, int((mask > .05).sum()), 'pixels eased')
