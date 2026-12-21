"""Does art/acrylic/register.sh reproduce the committed art/acrylic/*.webp?
Run from the repository root: python3 reference/10G.4A/register_repro.py
Works in a scratch copy (symlinks to originals); never writes to art/. Needs ImageMagick and numpy."""
import json, shutil, subprocess, tempfile
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path.cwd()
ORIG = {'panorama': 'art/Painterly Coastal Castle Valley.png', 'kingdom': 'art/medieval/Golden Valley Kingdom Panorama.png',
        'tournament': 'art/medieval/Sunlit Medieval Tournament Valley.png', 'hollow': 'art/grove/hollow.png',
        'ancientSpring': 'art/depths/ancientSpring.webp'}
tmp = Path(tempfile.mkdtemp())
(tmp / 'art').mkdir()
shutil.copytree(ROOT / 'art/acrylic', tmp / 'art/acrylic')
for d in ('grove', 'depths', 'medieval'):
    (tmp / 'art' / d).symlink_to(ROOT / 'art' / d)
(tmp / 'art/Painterly Coastal Castle Valley.png').symlink_to(ROOT / 'art/Painterly Coastal Castle Valley.png')
version = subprocess.check_output(['convert', '-version'], text=True).splitlines()[0]
out = {'imagemagick': version, 'plates': {}}
rgb = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int)
for key, orig in ORIG.items():
    (tmp / 'art/acrylic' / (key + '.webp')).unlink()
    subprocess.check_call(['bash', 'art/acrylic/register.sh', key], cwd=tmp)
    committed, redo = rgb(ROOT / 'art/acrylic' / (key + '.webp')), rgb(tmp / 'art/acrylic' / (key + '.webp'))
    raw, original = rgb(ROOT / 'art/acrylic' / (key + '.png')), rgb(ROOT / orig)
    out['plates'][key] = {'rerun_vs_committed_mean_abs': round(float(np.abs(redo - committed).mean()), 2),
        'share_pixels_differing_over_60_levels': round(float((np.abs(redo - committed).sum(2) > 60).mean()), 3),
        'committed_vs_raw_generation_mean_abs': round(float(np.abs(committed - raw).mean()), 2),
        'committed_vs_original_mean_abs': round(float(np.abs(committed - original).mean()), 2)}
out['reading'] = ('Committed WebP files sit within compression noise of the raw generation (3-5 levels) and far from the original, '
                  'while the script keeps the original inside its black mask polygons. See registration/README.md: the committed WebPs are byte-identical to a Pillow q94 method-4 encode of the raw PNGs, so the script composite was never applied to them.')
Path(__file__).with_name('inventory').joinpath('register_repro.json').write_text(json.dumps(out, indent=1) + '\n')
print(json.dumps(out, indent=1))
