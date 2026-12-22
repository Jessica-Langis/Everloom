#!/usr/bin/env python3
"""10G.11 Session 1C correction package. From the repository root: python3 reference/10G.11/session1c.py
Needs reference/10G.11/candidates/ (the preserved Session 1B originals). Generates no artwork; reads production art only."""
import json, re, shutil, zipfile, hashlib
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

R = Path('reference/10G.11'); P = R/'_build'; Z = R/'Everloom_Session1C_Corrections.zip'
if P.exists(): shutil.rmtree(P)
for d in ('pond', 'spring', 'benchmark'): (P/d).mkdir(parents=True)
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
def edges(im):
    g = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(2)), dtype=np.float32)
    gx = np.zeros_like(g); gy = np.zeros_like(g); gx[:, 1:-1] = g[:, 2:]-g[:, :-2]; gy[1:-1] = g[2:]-g[:-2]
    e = np.hypot(gx, gy); return Image.fromarray(np.clip(e/np.percentile(e, 99)*255, 0, 255).astype('uint8'))
def grid(im, step=10):
    im = im.convert('RGBA'); lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay); W, H = im.size
    for k in range(1, 100//step):
        x, y = W*k*step//100, H*k*step//100
        d.line([(x, 0), (x, H)], fill=(255, 255, 255, 110), width=1); d.line([(0, y), (W, y)], fill=(255, 255, 255, 110), width=1)
        d.text((x+3, 3), f'{k*step}%', font=F, fill=(255, 255, 0, 255)); d.text((3, y+3), f'{k*step}%', font=F, fill=(255, 255, 0, 255))
    return Image.alpha_composite(im, lay).convert('RGB')
def sbs(a, b, la, lb, out, W=836):
    H = round(a.height*W/a.width); s = Image.new('RGB', (W*2+10, H+28), 'white')
    s.paste(a.resize((W, H)), (0, 28)); s.paste(b.resize((W, H)), (W+10, 28)); d = ImageDraw.Draw(s); d.text((6, 6), la, fill='black'); d.text((W+16, 6), lb, fill='black'); s.save(out, quality=88)

# ---- POND (regenerate; production master stays)
pm = Image.open('art/journeys/pondApproach.webp').convert('RGB'); pm.save(P/'pond/01_production_pond_approach_1672x941.png', optimize=True)
src = Path('reference/10G.9/pond_revision')
for f in ('02_landmark_grid_overlay.jpg', '03_composition_lock_edges_1672x941.png', 'landmarks_approx.json', 'geometry.json', 'mask_water_marks_1672x941.png', 'overlay_pond_water_marks.jpg'): shutil.copy(src/f, P/'pond'/f)
shutil.copy(R/'PROMPT_pond_approach_v3.txt', P/'pond/PROMPT.txt'); shutil.copy('reference/10G.9/candidate_check.py', P/'pond/candidate_check.py')
shutil.copy(R/'candidates/Everloom_Pond_Approach_Candidate.png', P/'pond/REJECTED_candidate_1B_Pond_Approach.png')
shutil.copy(R/'pond_landmark_overlay.jpg', P/'pond/REJECTED_candidate_landmark_overlay.jpg'); shutil.copy(R/'gate_pondApproach.json', P/'pond/REJECTED_candidate_gate_report.json')

# ---- ANCIENT SPRING (correct the mock; production plate stays; border stays an engine layer)
sp = Image.open('art/acrylic/ancientSpring.png').convert('RGB'); W, H = sp.size; assert (W, H) == (1674, 939)
sp.save(P/'spring/01_production_ancient_spring_1674x939.png', optimize=True)
mock = Image.open(R/'candidates/Everloom_Ancient_Spring_Mock.png').convert('RGB')
shutil.copy(R/'candidates/Everloom_Ancient_Spring_Mock.png', P/'spring/02_APPROVED_ARTISTIC_REFERENCE_not_production_1672x941.png')
trim = Image.open('art/depths/springTrim.webp').convert('RGBA'); assert trim.size == (W, H)
al = np.asarray(trim)[..., 3]
tm = sp.convert('RGBA'); ov = Image.new('RGBA', (W, H), (255, 0, 0, 0)); a = Image.fromarray(((al > 20)*150).astype('uint8')); ov.putalpha(a); ov.paste((255, 0, 0, 150), mask=a)
Image.alpha_composite(tm, ov).convert('RGB').save(P/'spring/03_engine_trim_zone_overlay.jpg', quality=88)
shutil.copy('art/depths/springTrim.webp', P/'spring/engine_springTrim_layer_do_not_paint.webp')
Image.fromarray((al > 20).astype('uint8')*255).save(P/'spring/engine_trim_mask.png')
survey = Path('engine/spring-survey.mjs').read_text()
k = W/800
def poly(d):
    n = [float(x) for x in re.findall(r'-?\d+\.?\d*', d)]; return [(x*k, y*k*(H/W)*(W/H)) for x, y in zip(n[0::2], n[1::2])]
ky = H/450
def poly2(d):
    n = [float(x) for x in re.findall(r'-?\d+\.?\d*', d)]; return [(x*k, y*ky) for x, y in zip(n[0::2], n[1::2])]
regions = [poly2(m) for m in re.findall(r"openWater:'([^']+)'", survey)[:2]]
GEO = {
 'space': 'percent of the full 1674 x 939 image; measured on the production plate and its engine survey (engine/spring-survey.mjs, engine/underwater.mjs)',
 'waterline': {'y_pct': round(197/450*100, 1), 'note': 'survey surface = 197 of 450'},
 'tunnel': {'centre_pct': [75, 60], 'span_pct': {'x': [62, 88], 'y': [47, 74]}, 'mock_centre_pct': [82, 61]},
 'dive_entry_u800': [580, 306], 'dive_entry_pct': [72.5, 68.0],
 'open_water_band_pct': {'x': [31, 59], 'y': [52, 70]}, 'fish_open_water_polygons_u800': re.findall(r"openWater:'([^']+)'", survey)[:2],
 'cascade_pct': {'x': [47, 64], 'y': [23, 36], 'note': 'small, distant, two or three low steps on the far bank (owner decision: keep small cascade)'},
 'border': {'rule': 'frameless replacement; the engine draws springTrim.webp separately', 'trim_px': {'left': 32, 'right': 31, 'top': 44, 'bottom': 43}},
 'size_px': [W, H]}
(P/'spring/geometry.json').write_text(json.dumps(GEO, indent=1))
def draw_guide(base, target):
    im = base.copy(); d = ImageDraw.Draw(im, 'RGBA'); Wd, Hd = im.size
    d.line((0, 197*Hd/450, Wd, 197*Hd/450), fill=(255, 0, 0, 255), width=4)
    for r in regions: d.line([(x*Wd/W, y*Hd/H) for x, y in r]+[(r[0][0]*Wd/W, r[0][1]*Hd/H)], fill=(255, 255, 0, 255), width=5)
    ex, ey = 580*k, 306*ky; d.ellipse((ex-16, ey-16, ex+16, ey+16), outline=(255, 0, 255, 255), width=6)
    if target:
        d.ellipse((.62*W, .47*H, .88*W, .74*H), outline=(0, 255, 255, 255), width=6)        # tunnel target
        d.rectangle((.47*W, .23*H, .64*W, .36*H), outline=(255, 140, 0, 255), width=6)       # cascade target
        d.rectangle((.31*W, .52*H, .59*W, .70*H), outline=(0, 255, 0, 255), width=5)         # open-water band target
    return im
draw_guide(sp, True).save(P/'spring/04_target_layout_guide_on_production.jpg', quality=88)
guide_m = draw_guide(mock.resize((W, H)), False)
sbs(draw_guide(sp, False), guide_m, 'PRODUCTION plate + engine survey (red waterline, yellow fish regions, magenta dive entry)', 'Approved mock + same overlays: tunnel ~117 px right and narrower, roots cross the fish regions, cascade larger/lower/left', P/'spring/05_mock_vs_production_with_engine_overlays.jpg')
sbs(sp, mock, 'PRODUCTION plate', 'APPROVED ARTISTIC REFERENCE (mock): keep texture, palette and light', P/'spring/06_side_by_side.jpg')
edges(sp).save(P/'spring/07_edge_lock_production_1674x939.png', optimize=True)
grid(sp).save(P/'spring/08_percent_grid_on_production.jpg', quality=88)
shutil.copy(R/'PROMPT_ancient_spring_v2.txt', P/'spring/PROMPT.txt'); shutil.copy('reference/10G.9/candidate_check.py', P/'spring/candidate_check.py')
shutil.copy(R/'gate_ancientSpring_size_fail.json', P/'spring/mock_gate_report_size_fail.json')

# ---- benchmark
for f in sorted(Path('reference/10G.7/session1/04_benchmark').iterdir()): shutil.copy(f, P/'benchmark'/f.name)
Image.open('art/acrylic/hollow.png').convert('RGB').save(P/'benchmark/approved_ancient_grove_1671x941.png', optimize=True)

(P/'00_README_START_HERE.md').write_text("""# Everloom - Session 1C corrections (Pond Approach and Ancient Spring)

Two jobs, two prompts. Nothing here replaces production artwork; replacements are checked by `candidate_check.py` before anyone reviews them.

## pond/ - regenerate (the 1B candidate recomposed the scene; engine re-registration cannot fix that)
Use `pond/PROMPT.txt` with `01_production_pond_approach` as the composition and `03_composition_lock_edges` as the structural guide. Output 1672 x 941. `REJECTED_candidate_*` shows what went wrong (oak and far shore grew, fall too large and low, pink tree and fish school missing, lily groups and boulders moved). Check: `python3 candidate_check.py pondApproach YOUR.png` (needs the Everloom repository for the shipped master; or compare to `01_production...` with `--shipped`).

## spring/ - correct the approved mock
Owner decisions: the small distant cascade stays (matches the published Ancient Grove geography); the mock is approved as an ARTISTIC REFERENCE only (keep its acrylic texture, underwater palette and lighting); the replacement must be FRAMELESS because the engine draws the border itself (`engine_springTrim_layer_do_not_paint.webp`, trim zone in `03_engine_trim_zone_overlay.jpg`).
Use `spring/PROMPT.txt`, the production plate as layout, `04_target_layout_guide_on_production.jpg` (cyan tunnel, orange cascade, green open-water band) and `geometry.json`. Output 1674 x 939.
What changes from the mock: tunnel centre 82% -> 75% across (about 117 px left) and wider; the fish open-water band must be clear of roots; the cascade becomes small and distant (47-64% across, 23-36% down). Waterline stays at 44%.

## Gate
Thresholds proposed in `candidate_check.py`: layout correlation >= .90, confident share >= .70, within 4 px >= .85, within 2 px >= .60. For the Spring, the gate is applied after frame-free repainting against the production plate's interior; small tunnel and cascade shifts are expected (they are the requested corrections), so the Spring is reviewed with the geometry guide as well as the gate. Owner approval is required before any integration.
""")
files = sorted(p for p in P.rglob('*') if p.is_file())
man = {str(p.relative_to(P)): hashlib.sha256(p.read_bytes()).hexdigest()[:16] for p in files}
(P/'MANIFEST.json').write_text(json.dumps(man, indent=1))
with zipfile.ZipFile(Z, 'w', zipfile.ZIP_DEFLATED) as zf:
    for p in sorted(P.rglob('*')):
        if p.is_file(): zf.write(p, 'Everloom_Session1C/'+str(p.relative_to(P)))
shutil.rmtree(P)
print(len(files)+0, 'files ->', Z, round(Z.stat().st_size/1e6, 1), 'MB')
