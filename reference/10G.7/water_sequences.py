#!/usr/bin/env python3
"""10G.7: the original animated water frames, sliced from the shipped atlas art/water/water.png (1536x448, cells 96x64) exactly as
engine/water.mjs reads them (drawImage(atlas, frame*96, row*64, 96, 64)). Also copies the single-sprite atmosphere sources.
python3 reference/10G.7/water_sequences.py"""
import json, shutil
from pathlib import Path
from PIL import Image
ROOT = Path.cwd(); OUT = ROOT / 'reference/10G.7/water'; shutil.rmtree(OUT, ignore_errors=True); OUT.mkdir(parents=True)
atlas = Image.open(ROOT / 'art/water/water.png').convert('RGBA')
ROWS = [  # name, frames, period s, how the engine moves it (engine/water.mjs), environments (waterPatches marks per row)
 ('rolling-ridges', 16, 6.4, 'drifts sideways (sinusoidal, about 5.5% of the stamp width) and lifts about 13% of its height; opacity .5-1 with frame; height x1.57', {'coast': 10, 'cloth': 6, 'panorama': 1}),
 ('breakers', 16, 4.9, 'drifts sideways; opacity sin^2 over the frame; height x1.28; also the sea beyond the gate', {'horizon': 12, 'coast': 5, 'cloth': 3, 'panorama': 1}),
 ('wash', 12, 5.8, 'drifts sideways, lifts 34% of its height (foam shelf)', {'coast': 4, 'cloth': 2, 'creek': 1}),
 ('sun-columns', 16, 7.7, 'travels along a surveyed run from start to end, two staggered patches, fades in and out (sin^2); on pond and puddle slides about 11.5% of its width', {'kingdom': 6, 'panorama': 7, 'pond': 6, 'puddle': 2, 'tournament': 2}),
 ('calm-panels', 11, 10.6, 'as sun-columns (run travel) and as pond reflection panels', {'kingdom': 6, 'pond': 8, 'puddle': 3, 'panorama': 1, 'tournament': 1}),
 ('creek-steps', 12, 1.91, 'DESCENDS: two overlapping streams fall past each rock lip, vertical travel 49% of the stamp height, reset at zero opacity', {'kingdom': 6, 'creek': 2, 'panorama': 2, 'coast': 1}),
 ('pour', 12, 1.33, 'DESCENDS faster, same two-stream waterfall treatment', {'kingdom': 5, 'coast': 4, 'cloth': 3, 'creek': 5, 'panorama': 1, 'tournament': 1}),
]
meta = {'atlas': 'art/water/water.png', 'atlas_size': [1536, 448], 'cell': [96, 64], 'rows': []}
for r, (name, n, period, motion, envs) in enumerate(ROWS):
    strip = atlas.crop((0, r * 64, n * 96, (r + 1) * 64)); fn = f'row{r}_{name}_{n}f_96x64.png'; strip.save(OUT / fn)
    frames = [atlas.crop((i * 96, r * 64, i * 96 + 96, r * 64 + 64)) for i in range(n)]
    bg = lambda f: Image.alpha_composite(Image.new('RGBA', f.size, (40, 52, 60, 255)), f)
    big = [bg(f).resize((288, 192), Image.NEAREST) for f in frames]
    big[0].save(OUT / f'row{r}_{name}_preview_loop.gif', save_all=True, append_images=big[1:], duration=int(period / n * 1000), loop=0)
    meta['rows'].append(dict(row=r, name=name, frames=n, frame_size=[96, 64], strip=fn, base_period_s=period, jitter='period x (1 + .17 sin(phase)), phase per mark', blends_next_frame=True, loop='frame n-1 crossfades into frame 0 ((a+1) % n): first and last frames must match in position and tone',
                             engine_motion=motion, environments_marks=envs, alpha='soft elliptical alpha fading to 0 before the cell edge; no banks, labels or hard edges', source='Everloom Coastal Ocean / Grove Water Animation Sheets (outside this repository, packed by art/water/pack.mjs)'))
(OUT / 'sequences.json').write_text(json.dumps(meta, indent=1) + '\n')
sheet = Image.new('RGBA', (16 * 96, 7 * 64), (40, 52, 60, 255)); sheet.alpha_composite(atlas); sheet.convert('RGB').save(OUT / 'atlas_on_dark.png')
A = ROOT / 'reference/10G.7/atmosphere'; shutil.rmtree(A, ignore_errors=True); A.mkdir()
for p in ('art/atmosphere/clouds.webp', 'art/medieval/plume.png', 'art/medieval/lights.png'): Image.open(ROOT / p).convert('RGBA').save(A / (Path(p).stem + '.png'))
shutil.copy(ROOT / 'art/atmosphere/clouds.mjs', A / 'clouds.mjs')
print('rows', len(ROWS), 'frames', sum(r[1] for r in ROWS))
