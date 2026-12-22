#!/usr/bin/env python3
"""10G.12 production packages K1 (Kingdom), K2 (Whole Tapestry panorama) and C1 (baked-cloud addenda).
Reuses reference/10G.7/package.py (masks from the 10G.4A landmark and animation registries), the 10G.7 Session 1 benchmarks and
the approved Grove helper of reference/10G.9/sessions.py. Generates no artwork and changes no production file.
From the repository root:  python3 reference/10G.12/k_packages.py"""
import sys, json, shutil, zipfile, hashlib, re
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
ROOT = Path.cwd(); sys.path[:0] = [str(ROOT/'reference/10G.7'), str(ROOT/'reference/10G.4A')]
import package as P, spec
# The panorama registry uses 'pano' units (1350 x 450 across the plate); package.py only knew u800 and native.
_to_px = P.to_px
P.to_px = lambda space, W, H: (W/1350, H/450) if space == 'pano' else _to_px(space, W, H)

OUT = ROOT/'reference/10G.12'; PK = OUT/'packages'; S1 = ROOT/'reference/10G.7/session1'
SKY = {  # sky paths from engine/moonlight.mjs (valleyLight / nightSurveys), in the plate's own survey space
 'panorama': ('M0 0H1350V26L946 31L790 49L585 29L410 86L270 99L0 126Z', 'pano'),
 'kingdom': ('M182 65L298 80L392 22H553L568 83L425 59L331 87Z', 'u800'),
 'tournament': ('M329 81L433 1H599L585 66L494 93L402 77Z', 'u800'),
 'fold': ('M0 0H428L370 31L196 64L155 81L0 88Z', 'u800'),
 'yard': ('M112 128L175 116L245 104L259 78L325 74L272 144L125 144Z', 'u800')}
COMMON = ("Traditional palette-knife acrylic painting in the owner's Style C, the same hand as the approved Homestead and Ancient Grove benchmarks: thick, dimensional pigment deposits; visible directional knife strokes; "
          "layered foliage clusters instead of single leaves; individually painted stone faces; timber strokes that follow the grain; natural pigment variation inside every material; texture strongest in the foreground and softening with distance. ")
RULES = ("Edit the supplied painting in place at exactly the stated size, RGB, no frame, border, text or signature. Change only the white area of the refinement mask; the black area must stay pixel-identical. Do not move, add, remove or resize any building, "
         "tree, rock, bank, path, shoreline, water edge or cloud silhouette. No people, animals, boats, birds, smoke, flags in motion, baked ripples, foam trails, reflections of actors, snow, frost or rain. "
         "No photorealism, airbrushing, vector flatness, global texture filter, sharpening halo, repeated stamped material or pasted-on overlay.")

# The 'Visible window' record is the camera crop, not a protected object (it would freeze the whole visible plate).
lm = lambda key: [it for it in spec.LM.get(key, []) if not str(it.get('label', '')).startswith('Visible window')]
def poly_mask(W, H, items):
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for it in items:
        if isinstance(it[0], (int, float)): d.rectangle(it, fill=255)   # (x0,y0,x1,y1)
        else: d.polygon(it, fill=255)
    return m
def sky_mask(key, W, H):
    d, space = SKY[key]; sx, sy = P.to_px(space, W, H)
    return poly_mask(W, H, [[(x*sx, y*sy) for x, y in P.path_polys(d)[0]]])
def refine_mask(W, H, regions, key, sky_in=False, extra_protect=()):
    """White = paint may change: the hand regions, minus protected landmarks, animated water (R) and actor slots (G), minus the sky unless asked."""
    LM, AN = lm(key), spec.AN.get(key, [])
    prot = np.asarray(P.mask(LM, W, H, lambda it: True)) > 0
    for poly in extra_protect: prot |= np.asarray(poly_mask(W, H, [poly])) > 0
    water = np.asarray(P.mask(AN, W, H, P.WATER)) > 0; slot = np.asarray(P.mask(AN, W, H, P.SLOT)) > 0
    m = np.asarray(poly_mask(W, H, regions)) > 0
    sky = np.asarray(sky_mask(key, W, H)) > 0
    grow = lambda a: np.asarray(Image.fromarray((a*255).astype('uint8')).filter(ImageFilter.MaxFilter(9))) > 0   # keep the 3 px feather off protected pixels
    m &= ~grow(prot) & ~grow(water) & ~grow(slot)
    m = m & sky if sky_in == 'only' else (m if sky_in else m & ~sky)
    return Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(3))
def cp(a, dst): dst.parent.mkdir(parents=True, exist_ok=True); shutil.copy(a, dst)
def overlay(img, masks, dst):
    im = img.convert('RGB'); lay = Image.new('RGB', im.size)
    for m, col in masks:
        a = np.asarray(m, float)/255; c = np.array(col, float)
        arr = np.asarray(im, float); im = Image.fromarray((arr*(1-.45*a[..., None]) + c*.45*a[..., None]).astype('uint8'))
    im.resize((im.width//2, im.height//2)).save(dst, quality=84)

def benchmarks(dst):
    for f in ('homestead_yard_approved.png', 'kingdom_panorama_approved.png'): cp(S1/'04_benchmark'/f, dst/f)
    Image.open(ROOT/'art/acrylic/hollow.png').convert('RGB').save(dst/'ancient_grove_approved_1671x941.png', optimize=True)
    (dst/'NOTE.txt').write_text('Approved artistic benchmarks: Forgotten Homestead (daytime acrylic, cottage, oaks, vegetation) and Ancient Grove (foliage, bark, rocks, atmosphere). Reference for brush scale, pigment and texture only. Never paste cells into the painting.\n')

def build(pid, title, plate, key, regions_by_cat, prompt, notes, protect_extra=(), sky_in=False, out_sky=True):
    d = PK/pid; shutil.rmtree(d, ignore_errors=True); d.mkdir(parents=True)
    im = Image.open(ROOT/plate).convert('RGB'); W, H = im.size
    nm = f'01_master_current_{W}x{H}.png'; im.save(d/nm, optimize=True)
    LM, AN = lm(key), spec.AN[key]
    prot = P.mask(LM, W, H, lambda it: True)
    for poly in protect_extra: ImageDraw.Draw(prot).polygon(poly, fill=255)
    prot.save(d/f'mask_protected_landmarks_{W}x{H}.png')
    Image.merge('RGB', (P.mask(AN, W, H, P.WATER), P.mask(AN, W, H, P.SLOT), P.mask(AN, W, H, P.OTHER))).save(d/f'mask_animation_regions_{W}x{H}.png')
    allr = [r for rs in regions_by_cat.values() for r in rs]
    cats = {}
    for c, rs in regions_by_cat.items():
        cats[c] = refine_mask(W, H, rs, key, False, protect_extra); cats[c].save(d/f'mask_refine_{c}_{W}x{H}.png')
    union = refine_mask(W, H, allr, key, False, protect_extra); union.save(d/f'mask_refine_ALL_{W}x{H}.png')
    if out_sky: sky_mask(key, W, H).save(d/f'mask_clouds_sky_{W}x{H}.png')
    overlay(im, [(union, (255, 255, 0)), (sky_mask(key, W, H), (0, 200, 255)), (prot, (255, 0, 0))], d/'overlay_refine_yellow_sky_cyan_protected_red.jpg')
    benchmarks(d/'02_benchmarks')
    geo = dict(package=pid, title=title, plate_px=[W, H], source=plate, source_sha256=hashlib.sha256((ROOT/plate).read_bytes()).hexdigest(),
               exact_output=f'{W}x{H} RGB', refine_categories=list(regions_by_cat), refine_regions_px=regions_by_cat,
               landmarks=[{k: v for k, v in it.items() if k in ('label', 'at', 'box', 'path', 'space')} for it in LM],
               animation_regions=[{k: v for k, v in it.items() if k in ('label', 'kind', 'shape', 'path', 'at', 'box', 'space')} for it in AN],
               notes=notes, region_caveat='Category regions are indicative polygons drawn by eye over the master (grid view); the mask edge is feathered. Protected landmarks, animated water and actor slots are subtracted exactly.')
    (d/'geometry.json').write_text(json.dumps(geo, indent=1)+'\n')
    (d/'PROMPT.txt').write_text(prompt.strip()+'\n')
    return d
def zipit(d, name, extra_readme, integration):
    (d/'00_README_START_HERE.md').write_text(extra_readme.strip()+'\n'); (d/'INTEGRATION_ON_RETURN.md').write_text(integration.strip()+'\n')
    files = sorted(p for p in d.rglob('*') if p.is_file())
    man = {str(p.relative_to(d)): hashlib.sha256(p.read_bytes()).hexdigest()[:16] for p in files}
    (d/'MANIFEST.json').write_text(json.dumps(man, indent=1)); files.append(d/'MANIFEST.json')
    zp = OUT/f'{name}.zip'
    with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
        for p in sorted(files): z.write(p, f'{name}/'+str(p.relative_to(d)))
    print(f'{name}: {len(files)} files, {zp.stat().st_size/1e6:.1f} MB')
    return zp

# ---------------------------------------------------------------- K1 Kingdom close-up (1672 x 941), regions measured on the grid view
K1R = {
 'castle_and_cliff_masonry': [[(1090, 70), (1580, 70), (1600, 270), (1470, 300), (1470, 390), (1290, 390), (1280, 300), (1090, 290)]],
 'bridge_stonework': [(850, 505, 1330, 630)],
 'village_buildings_roofs': [(90, 320, 540, 500)],
 'mill_timber_and_stone': [(1340, 310, 1672, 600)],
 'foreground_rocks_and_vegetation': [(0, 625, 870, 941), (1385, 640, 1672, 790), (870, 780, 1050, 941)],
 'riverbanks_and_exposed_earth': [(60, 520, 420, 640), (420, 560, 1000, 640), (1000, 600, 1672, 700)],
}
K1_PROMPT = COMMON + ("Refine the supplied Forgotten Kingdom close-up (1672 x 941) inside the white area of mask_refine_ALL only. "
  "Castle and cliff: individually painted stone faces with knife-laid light and shade, ridged on the lit edges. Bridge: dimensional voussoirs and coping, mossy joints, ivy in layered clusters. Village: roofs of overlapping tile strokes that follow the pitch, rendered walls with scraped pigment, timber with grain-following strokes. "
  "Mill: heavy timber boards and stone courses, lichen in broken patches. Foreground rocks and banks: thick mossy impasto on the tops, cool shadow planes, tufted grass and raised wildflower clusters, exposed earth in directional strokes. "
  "Texture strongest in the lower foreground, softer on the castle and distant village. Keep the warm golden light, the blue sky, the heraldic banner, every window, the tournament field with its tents and lists, the willow, the oak limb and the animated water surfaces exactly as they are. " + RULES)
# ---------------------------------------------------------------- K2 panorama (2172 x 724)
K2R = {
 'foreground_grass_and_wildflowers': [(0, 480, 2172, 724)],
 'woodland_canopies': [[(600, 45), (1350, 40), (1350, 270), (700, 280), (600, 200)], [(1800, 300), (2172, 300), (2172, 660), (1800, 640)]],
 'rocks_and_terrain': [(900, 300, 1300, 420), (1000, 430, 1300, 480), (1850, 640, 2172, 724)],
 'agricultural_fields': [(1800, 170, 2172, 310), (1100, 330, 1500, 470)],
 'architectural_materials': [(1560, 100, 1780, 250), (1280, 260, 1510, 440), (350, 330, 440, 410), (640, 440, 760, 530), (1880, 150, 2172, 260)],
 'rivers_and_coastline_banks': [(0, 190, 400, 500), (1480, 330, 1960, 580)],
}
K2_PROMPT = COMMON + ("Refine the supplied whole-tapestry panorama (2172 x 724, the geographic authority for every close-up) inside the white area of mask_refine_ALL only. "
  "Foreground: sweeping directional grass blades in knife strokes, raised wildflower pigment clusters in yellow, violet and white, fern and rock tufts. Woodland: layered canopy masses of separated sunlit and shade clusters in the Grove's golden-yellow and olive pigments. "
  "Rocks and terrain: tactile mossy stone with cool shadow planes; exposed earth in directional strokes. Fields: ridged furrows and stubble strokes in the existing field boundaries. Buildings: roofs of tile strokes, textured walls, stone bridges and the castle with dimensional masonry, at distance-appropriate scale. "
  "Rivers, lake, estuary and coast: change only the bank, reed and rock paint; keep every water outline, the blue and white-fall pigment inside the water regions and the sea's colour unchanged (the engine masks the animation by that pigment). "
  "Keep every road, settlement site, standing stones, ridge profile, coastline and river course where they are. Strong texture only in the near foreground, softening to the horizon. Do not edit the sky (a separate cloud request covers it). " + RULES)
# ---------------------------------------------------------------- C1 cloud style (baked day clouds only; storm, dusk, night and fog are engine layers)
CLOUD = ("Repaint ONLY the sky region (white area of mask_clouds_sky) of the supplied plate. Keep every cloud where it is, with the same silhouette, size and approximate value; keep the blue of the sky, the horizon and all land edges, trees and towers that cross the sky exactly as they are. "
  "Cumulus: thick, sculptural pigment layers laid with a palette knife, cream-white lit tops with raised ridges, blue-lilac shadow undersides. Cirrus and streaks: long, sweeping single knife strokes, never smooth wisps. Clear blue between clouds in broken directional knife strokes, not a smooth gradient. "
  "Match the knife scale of the approved Kingdom and Tournament skies. Bake NO sun disc, rainbow, storm, dusk colour, night, mist or fog: the engine adds weather, sunrise and sunset tinting (clouds are drawn from a separate animated atlas) and lighting. ")

if __name__ == '__main__':
    OUT.mkdir(exist_ok=True); PK.mkdir(exist_ok=True)
    k1 = build('K1_Kingdom', 'Forgotten Kingdom close-up refinement', 'art/acrylic/kingdom.webp', 'kingdom', K1R, K1_PROMPT,
      ['Whitewater: 10G.12 registered foam stamps and runs to the current foam (u800 x 500-680, y 356-402). Keep the rapids\' foam where it is and change nothing in the water mask; re-measure after return (engine/whitewater.test.mjs).',
       'Baked clouds: the Kingdom sky already matches the Homestead/Grove standard (heavy knife-laid cumulus; knife-band 8.2 vs 3.7 for the Homestead sky). mask_clouds_sky is included for reference only: do NOT repaint it unless the owner asks.',
       'Engine patches drawn over this plate (villageAir 278x82 at [214,316], waderBank 88x94 at [1386,698], meadowRepair) are pasted copies of the OLD paint: they are kept protected here, and must be re-cut from the returned plate on integration or they will show old paint.',
       'The Kingdom plate is also the Kingdom panorama benchmark: keep the composition identical so the Tournament and panorama still correspond (castle, bridge, mill).'],
      protect_extra=[[(1580, 400), (1672, 400), (1672, 600), (1580, 600)]][:0])
    z1 = zipit(k1, 'Everloom_K1_Kingdom_Refinement', """# K1 Kingdom close-up refinement
Plate `art/acrylic/kingdom.webp`, exactly 1672 x 941 RGB. Edit only `mask_refine_ALL` (per-category masks `mask_refine_*` are provided for staged edits). Protected geometry: `mask_protected_landmarks`, `mask_animation_regions` (R = animated water, G = actor slots, B = other animated or occluding regions), `geometry.json`, overlay `overlay_refine_*`.
Benchmarks: `02_benchmarks/`. Prompt: `PROMPT.txt`. Return one 1672 x 941 PNG.""",
"""# On return: K1
1. Verify 1672 x 941 RGB; composite through `mask_refine_ALL` over the current plate so protected pixels are bit-identical.
2. `python3 reference/10G.9/candidate_check.py kingdom RETURNED.png --shipped art/acrylic/kingdom.webp` (add the key if absent): layout and landmark correspondence must pass.
3. Re-cut `villageAir`, `waderBank` and `meadowRepair` from the returned plate (they are protected in the masks and would otherwise paste old paint). Replace `art/acrylic/kingdom.webp` through `art/acrylic/register.sh` (keep the superseded plate in the archive; do not keep both resident); re-check lit windows, mill wheel, falls curtains, hearths and smoke covers (engine/valley-motion.mjs), the river mask, the heron, `waterPatches.kingdom` and `currents.kingdom` against the new foam (`engine/whitewater.test.mjs`).
4. Render day, sunrise, sunset, night and weather via the Lighting menu; confirm the keep chain still lines up with the Tournament and panorama; measure bundle size and decoded memory (unchanged dimensions).
5. Owner approval before any publication.""")
    k2 = build('K2_Tapestry', 'Whole Tapestry panorama refinement', 'art/acrylic/panorama.webp', 'panorama', K2R, K2_PROMPT,
      ['Panorama is the geographic authority: coast, rivers, roads, settlements, standing stones, ridge and castle positions must not move (panorama registry units are 1350 x 450 across 2172 x 724 px: x 1.609).',
       'Animated water regions are masked from the painted blue/white pigment (engine/panorama-water.mjs): keep the pigment identity of every water area; repaint only banks, reeds and rocks.',
       'Baked clouds (C1, combined here): the panorama sky has small, fine-stroked cumulus beside the heavy knife-laid Kingdom and Tournament skies. Run PROMPT_clouds.txt as a second pass with mask_clouds_sky. Dependency: if the sky changes, check the feathered join to art/journeys/westernSky.webp.',
       'Tapestry, East and Overview all draw this plate; crops: tapestry zoom 1.28 at anchor [450,283], east offset 550, overview span 1350.'])
    (k2/'PROMPT_clouds.txt').write_text((CLOUD+'Plate size 2172 x 724 RGB. '+RULES).strip()+'\n')
    z2 = zipit(k2, 'Everloom_K2_Tapestry_Refinement', """# K2 whole tapestry (panorama) refinement
Plate `art/acrylic/panorama.webp`, exactly 2172 x 724 RGB. Edit only `mask_refine_ALL` (sky excluded). Protected geometry in `mask_protected_landmarks`, `mask_animation_regions`, `geometry.json`. Benchmarks in `02_benchmarks/`. Prompt: `PROMPT.txt`. Return one 2172 x 724 PNG.""",
"""# On return: K2
1. Verify 2172 x 724 RGB; composite through `mask_refine_ALL` over the current plate.
2. Add key `panorama` to `reference/10G.9/candidate_check.py` if missing and run it with `--shipped art/acrylic/panorama.webp`.
3. Replace `art/acrylic/panorama.webp` (superseded plate archived, not resident); re-run `engine/panorama-water.mjs` mask derivation and verify every region still intersects the painted water; check `waterPatches.panorama`, falls, ships, hearth anchors, lit windows, the Fold cottage cuts and the standing stones; render the Tapestry, East and Overview views in all lighting options.
4. Re-check geographic correspondence with the close-ups (Homestead, Coast, Grove, Kingdom, Tournament) and measure bundle size and memory.
5. Owner approval before any publication.""")
    # C1: coast sky addendum to Session 2, standalone Homestead sky
    c1 = PK/'C1_Clouds'; shutil.rmtree(c1, ignore_errors=True)
    y = Image.open(ROOT/'art/homestead/acrylic/yard.webp').convert('RGB'); W, H = y.size
    (c1/'standalone_homestead_sky').mkdir(parents=True)
    y.save(c1/f'standalone_homestead_sky/01_master_current_{W}x{H}.png', optimize=True)
    sky_mask('yard', W, H).save(c1/f'standalone_homestead_sky/mask_clouds_sky_{W}x{H}.png')
    P.mask(spec.LM['yard'], W, H, lambda it: True).save(c1/f'standalone_homestead_sky/mask_protected_landmarks_{W}x{H}.png')
    overlay(y, [(sky_mask('yard', W, H), (0, 200, 255))], c1/'standalone_homestead_sky/overlay_sky.jpg')
    (c1/'standalone_homestead_sky/PROMPT.txt').write_text((CLOUD+'The Homestead summer plate is an approved benchmark: touch the sky only, keep its warm hazy light and the oak limb and tree edges crossing it; make the clouds as painterly as the Kingdom sky. Exactly 1672 x 941 RGB. '+RULES).strip()+'\n')
    f = Image.open(ROOT/'gallery/fold.png').convert('RGB'); W, H = f.size
    (c1/'addendum_coast_sky_for_Session2').mkdir(parents=True)
    sky_mask('fold', W, H).save(c1/f'addendum_coast_sky_for_Session2/mask_clouds_sky_{W}x{H}.png')
    overlay(f, [(sky_mask('fold', W, H), (0, 200, 255))], c1/'addendum_coast_sky_for_Session2/overlay_sky.jpg')
    (c1/'addendum_coast_sky_for_Session2/PROMPT_clouds.txt').write_text((CLOUD+f'Plate: the Untamed Coast master (01_coast in Everloom_Session2), exactly {W} x {H} RGB. Run as a second pass after the Session 2 coast repaint, or in the same edit session. '+RULES).strip()+'\n')
    benchmarks(c1/'02_benchmarks')
    (c1/'c1_sky_audit.json').write_text((OUT/'c1_sky_audit.json').read_text() if (OUT/'c1_sky_audit.json').exists() else '{}')
    zipit(c1, 'Everloom_C1_Cloud_Requests', '''# C1 baked-cloud requests
Two items only: `standalone_homestead_sky` (a plate that needs no other refinement) and `addendum_coast_sky_for_Session2` (sky mask and prompt to run with the existing Session 2 coast package; no plate copy, use its `01_coast` master). Panorama clouds are in K2 (`PROMPT_clouds.txt`); Kingdom, Tournament and Grove skies already meet the standard and need no request (see c1_sky_audit.json). Benchmarks in 02_benchmarks.''', '''# On return: C1
1. Verify exact size and RGB; composite through `mask_clouds_sky` only (protected pixels bit-identical).
2. Homestead: replace the summer sky inside `art/homestead/acrylic/yard.webp`; the seasonal repaints (Session 5) never touch the sky, so no season layer changes. Fold/coast: apply after the Session 2 integration.
3. Check animated cloud sprites still read against the new sky in daylight, sunrise, sunset and night (Lighting menu); owner approval before publication.''')
