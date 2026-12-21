#!/usr/bin/env python3
"""10G.9 pond approach revision package (replaces the Session 1b pond approach brief; Ancient Spring is NOT part of it).
Why: the first generated pond approach candidate deviated from the original composition.  The shipped plate (art/journeys/pondApproach.webp) stays in
production until a replacement is explicitly approved.  This package turns the brief into a composition-lock job: repaint in place, same objects at the
same positions, checked by reference/10G.9/candidate_check.py before anyone looks at it.
From the repository root: python3 reference/10G.9/pond_revision.py -> reference/10G.9/Everloom_Session1c_PondApproach_Revision.zip (generates no artwork)"""
import json, shutil, zipfile, hashlib
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

R = Path('reference/10G.9'); O = R/'pond_revision'; S1 = Path('reference/10G.7/session1/03_pond_approach'); G8 = Path('reference/10G.8')
if O.exists(): shutil.rmtree(O)
O.mkdir(parents=True)
W, H = 1672, 941
master = Image.open('art/journeys/pondApproach.webp').convert('RGB'); assert master.size == (W, H)
master.save(O/'01_pond_approach_current_1672x941.png', optimize=True)
FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)

# Landmarks read by eye from the master (x0, y0, x1, y1 in px). Approximate: the master itself is authoritative.
LANDMARKS = [
 ('oak trunk and roots', (0, 0, 480, 460)), ('overhanging limb and leaves', (240, 0, 1120, 210)),
 ('waterfall: three steps, white water', (1130, 60, 1530, 305)), ('pink flowering tree beside the fall', (1170, 75, 1330, 195)),
 ('mossy lip boulder (centre)', (900, 185, 1120, 285)), ('mossy lip boulders (right)', (1360, 225, 1640, 340)),
 ('lily pads and two blooms (left)', (470, 395, 770, 470)), ('lily pads and three blooms (right)', (1360, 370, 1672, 560)),
 ('painted fish school', (1100, 600, 1300, 690)),
 ('submerged boulder A', (660, 625, 950, 730)), ('submerged boulder B', (1020, 720, 1150, 790)), ('submerged boulder C', (1210, 700, 1390, 790)),
 ('submerged boulder D', (1340, 620, 1570, 720)), ('submerged boulder E', (860, 750, 1160, 900)),
 ('foreground rock, left', (0, 640, 370, 820)), ('foreground rocks, bottom', (540, 855, 850, 941)), ('foreground rocks, bottom right', (1150, 780, 1672, 941)),
 ('grass blades, left of centre', (380, 550, 680, 900)), ('grass blades, right', (1410, 590, 1672, 880)),
 ('ferns, lower left', (0, 790, 330, 941)), ('lupins, left', (0, 315, 130, 440)),
]
lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
for i, (name, b) in enumerate(LANDMARKS):
    d.rectangle(b, outline=(255, 255, 255, 230), width=3); d.text((b[0] + 6, b[1] + 4), str(i + 1), font=FONT, fill=(255, 255, 0, 255))
for k in range(1, 10):
    x, y = W * k // 10, H * k // 10
    d.line([(x, 0), (x, H)], fill=(0, 0, 0, 90), width=1); d.line([(0, y), (W, y)], fill=(0, 0, 0, 90), width=1)
    d.text((x + 3, 3), f'{k*10}%', font=FONT, fill=(0, 0, 0, 255)); d.text((3, y + 3), f'{k*10}%', font=FONT, fill=(0, 0, 0, 255))
Image.alpha_composite(master.convert('RGBA'), lay).convert('RGB').save(O/'02_landmark_grid_overlay.jpg', quality=88)
# composition lock: edge map of the master (white lines on black) for image-to-image / edge-guided generation
g = np.asarray(master.convert('L').filter(ImageFilter.GaussianBlur(2)), dtype=np.float32)
gx = np.zeros_like(g); gy = np.zeros_like(g); gx[:, 1:-1] = g[:, 2:] - g[:, :-2]; gy[1:-1] = g[2:] - g[:-2]
e = np.hypot(gx, gy); e = np.clip(e / np.percentile(e, 99) * 255, 0, 255).astype('uint8')
Image.fromarray(e).save(O/'03_composition_lock_edges_1672x941.png', optimize=True)
for f in ('overlay_pond_water_marks.jpg', 'mask_water_marks_1672x941.png', 'geometry.json'): shutil.copy(S1/f, O/f)
shutil.copy(R/'candidate_check.py', O/'candidate_check.py')
Image.open('art/acrylic/hollow.png').convert('RGB').save(O/'04_approved_grove_reference_1671x941.png', optimize=True)
(O/'landmarks_approx.json').write_text(json.dumps({'space': 'px on the 1672 x 941 master', 'note': 'read by eye from the master; approximate; the master is authoritative',
    'landmarks': [{'n': i + 1, 'name': n, 'box': list(b), 'percent': [round(100*b[0]/W), round(100*b[1]/H), round(100*b[2]/W), round(100*b[3]/H)]} for i, (n, b) in enumerate(LANDMARKS)]}, indent=1))
for f in sorted(Path('reference/10G.7/session1/04_benchmark').iterdir()): (O/'05_benchmark').mkdir(exist_ok=True); shutil.copy(f, O/'05_benchmark'/f.name)

(O/'PROMPT.txt').write_text("""Traditional palette-knife acrylic painting in the owner's Style C: thick directional knife strokes, pronounced impasto ridges on lit edges, layered natural colour, in the brush scale and edge handling of the approved Homestead and Ancient Grove (05_benchmark/, 04_approved_grove_reference).

TASK: restyle, do not recompose. Repaint 01_pond_approach_current_1672x941.png IN PLACE as one image at exactly 1672 x 941 px RGB. Every object stays where the master has it, at the same size, shape and colour family: the oak trunk, roots and overhanging limb at upper left; the three-step waterfall, the pink flowering tree and the mossy lip boulders at upper right; both lily groups with their blooms; the submerged boulders and the painted fish school; the foreground rocks, ferns, lupins, daisies and grass blades; the waterline and the open water. Use 03_composition_lock_edges_1672x941.png as the structure to follow line for line and 02_landmark_grid_overlay.jpg to check positions (the numbered boxes and the 10 percent grid). Only the painting technique changes: surfaces become knife-laid impasto, water becomes broad directional knife sweeps, leaves become layered knife strokes. Keep the light direction, the reflections' layout and the colour hierarchy of the master. Do not borrow the Grove's composition, trees, waterfall or colours: it is an artistic reference for brush scale only. Leave the marked water areas (overlay_pond_water_marks.jpg) as calm clear water. No new objects, no removed objects, no text, border, frame or signature, no people, birds or boats. No photorealism, pixel art, outlines, digital smoothing, sharpening halo or uniform texture overlay.
""")
(O/'00_README_START_HERE.md').write_text("""# Everloom - pond approach revision (replaces the Session 1b pond approach brief)

The first generated pond approach candidate deviated from the original composition. The shipped plate stays in production; nothing is replaced until a candidate passes the gate below AND the owner approves it AND an integration pass registers it.

## What went wrong in the brief (probable contributing cause, not proven: the candidate image was not available when this was written)
The Session 1b pond approach brief described the Ancient Grove instead of this plate: it asked for a golden pool, a "central curtain at about 72 percent", a lower-right reed and ferns, and the Grove's palette. The master is a different, richer scene (oak at upper left, a three-step waterfall with a pink flowering tree at upper right, two lily groups, submerged boulders, a painted fish school, lupins, daisies and grass). Asking a generator for a new palette and a different fall invites recomposition. The revised prompt is a restyle-in-place job with an explicit object inventory and an edge-map lock.

## Files
- `01_pond_approach_current_1672x941.png` the master (the exact shipped pixels).
- `02_landmark_grid_overlay.jpg` 10 percent grid plus 21 numbered landmark boxes (`landmarks_approx.json`; boxes read by eye, approximate, the master is authoritative).
- `03_composition_lock_edges_1672x941.png` edge map of the master for edge-guided or low-strength image-to-image generation.
- `overlay_pond_water_marks.jpg`, `mask_water_marks_1672x941.png`, `geometry.json` where the engine draws water marks.
- `04_approved_grove_reference_1671x941.png`, `05_benchmark/` brush scale and edge handling only.
- `candidate_check.py` the composition gate (see below).

## Method that keeps composition
Repaint with the master as the init image at low strength plus the edge map as structure guidance; do not text-to-image. Reject and regenerate anything that moves an object.

## Gate (run before sending a candidate back)
```bash
python3 candidate_check.py pondApproach CANDIDATE.png --shipped 01_pond_approach_current_1672x941.png --report report.json --overlay deviation.jpg
```
Passes only if the size is exact, low-frequency layout correlation >= 0.90, at least 70 percent of tiles still share structure with the master, and at least 85 percent of those are within 4 px (60 percent within 2 px). Red tiles in `deviation.jpg` show where the composition moved. The thresholds are engineering proposals.  Inside the repository the `--shipped` option can be omitted.

## Open question for the owner
The master carries a painted fish school (landmark 9). The engine can also draw dace over this plate. The revised prompt keeps the painted school exactly as is; say if you want it removed from the plate instead.

## Ancient Spring
Unchanged and out of scope here: the Spring mock is an artistic candidate, not an approved geometry-compatible production asset. The same gate works for it (`candidate_check.py ancientSpring CANDIDATE.png`), but the Spring's surface cascade position is an open geometry decision recorded in 10G9_PRODUCTION_PACKAGES.md.
""")
files = sorted(p for p in O.rglob('*') if p.is_file())
Z = R/'Everloom_Session1c_PondApproach_Revision.zip'
with zipfile.ZipFile(Z, 'w', zipfile.ZIP_DEFLATED) as z:
    for p in files: z.write(p, 'Everloom_Session1c/'+str(p.relative_to(O)))
print(len(files), 'files', round(Z.stat().st_size/1e6, 1), 'MB ->', Z)
