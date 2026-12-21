#!/usr/bin/env python3
"""10G.7 Session 1 package builder (Ancient Grove + Ancient Spring + pond approach).
Assembles reference/10G.7/session1/ from the existing 10G.7 scene folders and writes
reference/10G.7/Everloom_Session1_Grove_Spring.zip.  Run from the repo root: python3 reference/10G.7/session1.py
Generates no artwork; changes no production file."""
import json, shutil, zipfile, hashlib
from pathlib import Path
from PIL import Image, ImageDraw
R = Path('reference/10G.7'); S = R/'session1'; G = R/'grove'; P = R/'ancientSpring'
SRC6 = Path('reference/10G.6/source')
if S.exists(): shutil.rmtree(S)
def cp(a, b): b = S/b; b.parent.mkdir(parents=True, exist_ok=True); shutil.copy(a, b)

# shared wording (taken from the scene prompts so the three stay one style family)
STYLE = open(G/'PROMPT.txt').read().split('Repaint')[0].strip()
TAIL = ('Do not move, add, remove or resize any landmark, building, tree, rock, path, shoreline or water edge. No text, border, frame, signature, '
        'people, animals, boats or birds (the engine draws them), no baked ripples, foam trails, reflections of actors, smoke or snow. '
        'No photorealism, pixel art, cartoon outline, digital smoothing, sharpening halo or uniform texture overlay.')
PIGMENT = ('Shared pigment family for all three Session 1 paintings: deep olive and bottle greens, umber and burnt-sienna bark, warm ochre-gold light, '
           'cool blue-green shade, jade water. Same knife-stroke scale as the approved Homestead benchmark (04_benchmark/homestead_yard_approved.png) '
           'and the woodland reference sheets (05_style_references/).')
PROMPTS = {
 '01_ancient_grove': (f"""{STYLE}

{PIGMENT}

TASK: Repaint the Ancient Grove forest hollow as ONE complete image at exactly 1671 x 941 px RGB, using 01_master_current_acrylic_1671x941.png as the composition lock (every tree, root, log, stream and pool edge stays where the master puts it).
Subject: hollow oak with arch opening and nest knot (left), small cascade running from the distant clearing into a dark green pool (centre right), fallen log with bracket fungi, mossy roots, ferns, mushrooms. Warm light from the distant clearing and through the upper canopy, cool shade under the oak. Oak leaves lobed and layered in thick knife strokes in separated sunlit clusters: 21 clusters must stay readable with sky or dark gaps between them (see overlay_animation.jpg). Heavy curved bark ridges. Quiet moss or soil at the four marked botany spots; calm dark pool with no ripples; keep open, uncluttered backdrops at the seven actor slots.
Use 02_original_protected_1671x941.png only as a record of the first approved plate; do not copy it. Use overlay_landmarks.jpg and overlay_animation.jpg as position guides only: never paint the overlay colours, outlines or labels.
{TAIL}"""),
 '02_ancient_spring': (f"""{STYLE}

{PIGMENT}

TASK: Repaint the Ancient Spring underwater scene as ONE complete image at exactly 1674 x 939 px RGB, using 01_master_current_acrylic_1674x939.png as the composition lock. The current master has a decorative flower border around its edge; do NOT reproduce it. Paint the outer edge as plain continuous scenery (the engine scales the plate 1.16 about centre, so the outer ~7% is never visible, but it must not carry a frame).
Subject: clear green-gold water seen from below the surface, sunlight shafts from above, sandy and mossy bed, mossy stones, root arch and spiral on the right, lily stems and pad undersides, reeds. Keep every stone, bed contour, lily root, shore line and the open-water lanes (overlay_animation.jpg, blue) exactly where the master puts them. Calm water: no caustic lines, fish, bubbles or ripples (the engine draws them).
03_pre_acrylic_original_1674x939.png is the pre-acrylic record only.
{TAIL}"""),
 '03_pond_approach': (f"""{STYLE}

{PIGMENT}

TASK: Repaint the pond approach plate (the Grove pool seen at the waterline, surface above, plants below) as ONE complete image at exactly 1672 x 941 px RGB, using 01_pond_approach_current_1672x941.png as the composition lock. It is the plate the player descends through between the Grove and the Spring, so it must read as the same pool and the same light as the Grove painting, with the same pigment family as the Spring beneath it. Keep the waterline, the lily pads and flowers, the cascade at upper right, the boulders and the open-water surface exactly where the master puts them (see overlay_pond_water_marks.jpg: the engine draws its water marks there, so leave those areas as calm clear water). Mossy rocks, ferns, reeds and shore flowers in thick palette-knife strokes. No fish (the engine draws them).
{TAIL}"""),
}
for d, txt in PROMPTS.items():
    (S/d).mkdir(parents=True, exist_ok=True)
    (S/d/'PROMPT.txt').write_text(txt+'\n')

# 01 Grove
for f in ['01_master_current_acrylic_1671x941.png','02_original_protected_1671x941.png','overlay_landmarks.jpg','overlay_animation.jpg',
          'mask_protected_landmarks_1671x941.png','mask_animation_regions_1671x941.png','geometry.json']:
    cp(G/f, f'01_ancient_grove/{f}')
cp(G/'ref_grove_route.jpg', '01_ancient_grove/ref_grove_route.jpg')
cp('reference/10G.4A/grove-package/BRIEF.md', '01_ancient_grove/BRIEF_slots_and_botany.md')
# 02 Spring
for f in ['01_master_current_acrylic_1674x939.png','03_pre_acrylic_original_1674x939.png','overlay_landmarks.jpg','overlay_animation.jpg',
          'mask_protected_landmarks_1674x939.png','mask_animation_regions_1674x939.png','geometry.json','ref_spring_descent.jpg']:
    cp(P/f, f'02_ancient_spring/{f}')
# 03 Pond approach: its own plate, geometry and a water-mark overlay
pp = Image.open(P/'02_pond_approach_plate_1672x941.png').convert('RGB'); W, H = pp.size
cp(P/'02_pond_approach_plate_1672x941.png', '03_pond_approach/01_pond_approach_current_1672x941.png')
MARKS = [[5,600,115,26,32],[5,652,109,45,49],[6,625,134,91,9],[4,374,174,192,12],[3,551,192,157,14],[4,401,246,218,10],[3,507,307,184,13]]
ov = pp.copy().convert('RGBA'); lay = Image.new('RGBA', ov.size, (0,0,0,0)); d = ImageDraw.Draw(lay); m = Image.new('L', ov.size, 0); md = ImageDraw.Draw(m)
for i,(row,x,y,w,h) in enumerate(MARKS):
    b = [x*W/800, y*H/450, (x+w)*W/800, (y+h)*H/450]
    d.rectangle(b, fill=(40,140,255,110), outline=(255,255,255,255), width=3); d.text((b[0]+4,b[1]+2), f'water mark {i+1}', fill=(255,255,255,255)); md.rectangle(b, fill=255)
Image.alpha_composite(ov, lay).convert('RGB').save(S/'03_pond_approach/overlay_pond_water_marks.jpg', quality=88)
m.save(S/'03_pond_approach/mask_water_marks_1672x941.png')
gp = json.load(open(P/'geometry.json'))
json.dump({'scene':'pondApproach','plate_px':[W,H],'space':'u800 = px x 800/1672 (x) and 450/941 (y)',
           'water_marks_u800_row_x_y_w_h':MARKS,'use':gp['transitions']['approach_plate_use'],'entry_from':gp['transitions']['entry_from'],
           'protected':['pool shoreline, waterline and lily positions as in the master','same pool and palette as the Grove'],'humans_allowed':False},
          open(S/'03_pond_approach/geometry.json','w'), indent=1)
cp(G/'ref_grove_route.jpg','03_pond_approach/ref_grove_route.jpg'); cp(P/'ref_spring_descent.jpg','03_pond_approach/ref_spring_descent.jpg')
# 04 benchmark
Image.open('art/homestead/acrylic/yard.webp').convert('RGB').save(S/'04_benchmark/homestead_yard_approved.png', optimize=True) if (S/'04_benchmark').mkdir(parents=True, exist_ok=True) is None else None
Image.open('art/acrylic/kingdom.webp').convert('RGB').save(S/'04_benchmark/kingdom_panorama_approved.png', optimize=True)
(S/'04_benchmark/NOTE.txt').write_text('Approved acrylic benchmarks shipped in the repository: the Homestead yard painting (stone cottage, mature oaks, heavy bark, palette-knife texture) and the Kingdom panorama. The owner\'s own Homestead screenshot is not in the repository; yard.webp is the stand-in. Match brush scale, edge handling and light - not their composition.\n')
# 05 style references (woodland sheets, byte-identical to the registered 10G.6 sources)
for f in sorted(SRC6.glob('*.png')): cp(f, f'05_style_references/{f.name}')
(S/'05_style_references/NOTE.txt').write_text('Approved acrylic woodland material sheets (oak branches and leaves, oak bark and root, dappled light, woodland floor, forest water). Use ONLY as artistic reference for leaf shape, bark ridge, moss, light and water handling. Do not paste cells from them into the paintings and do not reproduce their sheet layout.\n')

(S/'00_README_START_HERE.md').write_text("""# Everloom - Session 1: Ancient Grove, Ancient Spring, Pond Approach

Generate these three paintings in ONE session so they share one pigment family, brush scale and light. Each is a complete, flat acrylic repaint of its master; the game engine adds water motion, fish, creatures, birds, lilies, reeds and weather on top.

## Order
1. `01_ancient_grove/` -> 1671 x 941. Generate first; it sets the palette (olive/bottle green, umber bark, ochre light, dark green pool).
2. `03_pond_approach/` -> 1672 x 941. The same pool seen at the waterline; match the Grove's pool, light and plants.
3. `02_ancient_spring/` -> 1674 x 939. The underwater world under that pool; same pigments, cooler and more jade.

## What is in each folder
- `PROMPT.txt` - paste this with the images.
- master PNG (`01_...`) - the composition lock. Keep every landmark where it is.
- `overlay_landmarks.jpg`, `overlay_animation.jpg` - position guides (landmarks / animation regions). Guides only: never paint their colours, outlines or labels.
- `mask_protected_landmarks_*.png` (white = protected shapes) and `mask_animation_regions_*.png` (R = water the engine animates, G = actor slots that stay open, B = other animated/botany spots).
- `geometry.json` - the same information as data (scene units are 800 x 450; plate px = units x width/800).
- `ref_*.jpg` - how the player moves between these scenes (Grove -> pool -> Spring).
- `04_benchmark/` - the approved Homestead and Kingdom paintings: the quality bar for brush scale, edge handling and light.
- `05_style_references/` - the five approved woodland material sheets: artistic reference only.

## Hard rules (all three)
Exact output size per painting; RGB; no text, frame, border or signature; no people, animals, boats or birds; no baked ripples, foam, caustics, fish, bubbles, smoke or reflections of actors; no photorealism, pixel art, outlines, smoothing or sharpening halos. Do not move, add, remove or resize any landmark.

## After generating
Return the three PNGs at their exact sizes. They are NOT shipped until the owner has approved them and an integration pass has checked registration against the geometry. Source masters here are unchanged originals; nothing in the game has been modified.
""")
# manifest + zip
files = sorted(p for p in S.rglob('*') if p.is_file())
man = {str(p.relative_to(S)): hashlib.sha256(p.read_bytes()).hexdigest()[:16] for p in files}
(S/'MANIFEST.json').write_text(json.dumps(man, indent=1)); files.append(S/'MANIFEST.json')
Z = R/'Everloom_Session1_Grove_Spring.zip'
with zipfile.ZipFile(Z, 'w', zipfile.ZIP_DEFLATED) as z:
    for p in sorted(files): z.write(p, 'Everloom_Session1/'+str(p.relative_to(S)))
print(len(files), 'files', round(Z.stat().st_size/1e6,1), 'MB ->', Z)
