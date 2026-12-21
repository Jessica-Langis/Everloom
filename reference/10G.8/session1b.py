#!/usr/bin/env python3
"""Session 1 continuation: pond approach + Ancient Spring, generated against the APPROVED Ancient Grove.
From the repository root: python3 reference/10G.8/session1b.py  -> reference/10G.8/Everloom_Session1b_PondApproach_Spring.zip
Generates no artwork and changes no production file."""
import shutil, zipfile, hashlib
from pathlib import Path
S1 = Path('reference/10G.7/session1'); R = Path('reference/10G.8'); O = R/'session1b'
if O.exists(): shutil.rmtree(O)
def cp(a, b): b = O/b; b.parent.mkdir(parents=True, exist_ok=True); shutil.copy(a, b)
from PIL import Image
(O/'00_approved_grove').mkdir(parents=True)
Image.open('art/acrylic/hollow.png').convert('RGB').save(O/'00_approved_grove/ancient_grove_approved_1671x941.png', optimize=True)
for f in ['landmarks_v2.jpg', 'animation_v2.jpg']: cp(R/'overlays'/f, f'00_approved_grove/{f}')
cp(R/'grove_geometry_v2.json', '00_approved_grove/grove_geometry_v2.json')
for src, dst in [('03_pond_approach', '01_pond_approach'), ('02_ancient_spring', '02_ancient_spring')]:
    for f in sorted((S1/src).iterdir()):
        if f.name in ('PROMPT.txt', 'ref_grove_route.jpg'): continue
        cp(f, f'{dst}/{f.name}')
for f in sorted((S1/'04_benchmark').iterdir()): cp(f, f'03_benchmark/{f.name}')
for f in sorted((S1/'05_style_references').iterdir()): cp(f, f'04_style_references/{f.name}')

CONT = """CONTINUITY WITH THE APPROVED ANCIENT GROVE (00_approved_grove/ancient_grove_approved_1671x941.png). The Grove is finished and approved; this painting must read as the same place and the same hand. Take pigment, brush scale, edge handling and light from the Grove and from 03_benchmark; do not copy the Grove's composition.
- Pigment family: golden-yellow oak leaves with olive-green shade leaves, orange-umber bark and orange leaf litter, mossy yellow-green rock tops, jade-teal water carrying golden reflections of the clearing and canopy, a pale blue-white waterfall with cream foam.
- The waterfall: a drop of three main curtains plus two slim ones over mossy lip rocks into the pool, upstream ribbon above the lip. In the Grove it spans 66-78 percent of the width and its foot is at 64 percent of the height."""
POND = f"""{CONT}
- The descent runs through this plate directly under the foot of the central curtain at about 72 percent across; keep open, calm water there. Keep the fall at the right of the image and make it the same three-curtain drop over mossy lip rocks. Keep the lily pads, flowers, boulders, shoreline and waterline of the master where they are. The pool is golden-jade with a reflected pale curtain column below the fall.
- Left: the same huge oak with orange-umber ridged bark, a mossy mound at the shore and orange leaf litter. Lower right: tall grass and ferns at the shore (the Grove's dragonfly reed stands at the lower right).
"""
SPRING = f"""{CONT}
- MOVE the surface cascade (the water falling into the pond at the top of the master, currently about 48-63 percent across) to about 66-78 percent across, with the same three-curtain character, so the descent stays under the fall. Everything else keeps the master's place: stones, bed contours, lily roots, shorelines, open-water lanes, the root arch and spiral.
- Keep shore boulders at both ends of the surface line (the Grove has mossy lip boulders at about 40-60 percent and 90-100 percent of its width). Lilies, reeds and rushes exist only here and in the pond approach; the engine draws their sprites, so paint only the plate.
- The underwater world is cooler and more jade than the Grove, but with the same golden light shafts and the same pigment family; the oak roots belong to the oak at the left of the Grove.
"""
def prompt(base, add):
    txt = (S1/base/'PROMPT.txt').read_text().rstrip()
    head, _, tail = txt.partition('Do not move, add, remove or resize any landmark')
    # the original prompt closes with the exclusions; put the continuity block before them
    out = head.rstrip() + '\n\n' + add.strip() + '\n\nDo not move, add, remove or resize any landmark' + tail + '\n'
    return out.replace('04_benchmark/', '03_benchmark/').replace('05_style_references/', '04_style_references/').replace('all three Session 1 paintings', 'the Session 1 paintings')
(O/'01_pond_approach/PROMPT.txt').write_text(prompt('03_pond_approach', POND))
(O/'02_ancient_spring/PROMPT.txt').write_text(prompt('02_ancient_spring', SPRING + "\nException to the no-move rule: only the surface cascade moves, as stated above."))
(O/'00_README_START_HERE.md').write_text("""# Everloom - Session 1b: Pond Approach and Ancient Spring (after the approved Grove)

The Ancient Grove repaint is approved and integrated (00_approved_grove/). Generate these two paintings in ONE session, against it, so the descent from the Grove through the pond to the Spring is one continuous place.

## Order
1. `01_pond_approach/` -> 1672 x 941. The pool seen at the waterline, directly under the Grove's waterfall.
2. `02_ancient_spring/` -> 1674 x 939. The underwater world beneath it.

## Each folder
`PROMPT.txt` (paste with the images), the master PNG (composition lock), overlays (positions only: never paint their colours, outlines or labels), masks, `geometry.json`, and the transition reference. `00_approved_grove/` holds the approved Grove, its landmark and animation overlays and `grove_geometry_v2.json`. `03_benchmark/` is the quality bar; `04_style_references/` are artistic references only.

## Differences from the first Session 1 package
The Grove changed composition (creek became a three-curtain waterfall, pool lower and wider), so the pond approach and Spring prompts now carry a continuity block, and the Spring's surface cascade moves right to about 66-78 percent of the width. Everything else in the two masters keeps its place.

## Hard rules
Exact output sizes; RGB; no text, frame, border or signature (the Spring master carries a decorative border - do not reproduce it); no people, animals, boats or birds; no baked ripples, foam trails, caustics, fish, bubbles or reflections of actors; no photorealism, pixel art, outlines, smoothing or sharpening halos. Nothing here is shipped until the owner approves the results and an integration pass registers them.
""")
files = sorted(p for p in O.rglob('*') if p.is_file())
Z = R/'Everloom_Session1b_PondApproach_Spring.zip'
with zipfile.ZipFile(Z, 'w', zipfile.ZIP_DEFLATED) as z:
    for p in files: z.write(p, 'Everloom_Session1b/'+str(p.relative_to(O)))
print(len(files), 'files', round(Z.stat().st_size/1e6, 1), 'MB ->', Z)
