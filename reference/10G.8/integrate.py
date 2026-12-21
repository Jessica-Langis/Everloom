#!/usr/bin/env python3
"""10G.8 Ancient Grove integration record. From the repository root:  python3 reference/10G.8/integrate.py
Writes grove_geometry_v2.json, overlays/, compare_old_new.jpg and validation.json. Reads only; changes no production file."""
import json, sys, hashlib
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, 'reference/10G.8'); sys.path.insert(0, 'reference/10G.7')
import geometry_v2 as G
from package import path_polys
R = Path('reference/10G.8'); (R/'overlays').mkdir(exist_ok=True)
new = Image.open('art/acrylic/hollow.png').convert('RGB'); old = Image.open(R/'archive/hollow_acrylic_v1.png').convert('RGB')
W, H = new.size; assert (W, H) == old.size == (1671, 941)

def polys(d): return [[(x, y) for x, y in p] for p in path_polys(d)]
def mask(d):
    m = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(m)
    for p in polys(d): dr.polygon(p, fill=255)
    return np.asarray(m) > 0
def poly_draw(dr, d, fill=None, outline=None, w=3):
    for p in polys(d):
        dr.polygon(p, fill=fill); dr.line(p+[p[0]], fill=outline, width=w)
def cross(dr, p, col, r=14, label=None):
    x, y = p; dr.ellipse([x-r, y-r, x+r, y+r], outline=col, width=4); dr.line([x-r-6, y, x+r+6, y], fill=col, width=2); dr.line([x, y-r-6, x, y+r+6], fill=col, width=2)
    if label: dr.text((x+r+6, y-r-4), label, fill=col)

# ---- overlays on the new plate
sys.path.insert(0, 'engine')  # no engine import; geometry is read from the recorded module
crowns = [(454,124,17),(239,124,17),(526,81,17),(583,16,15),(576,66,16),(289,81,17),(426,16,16),(117,16,16),(59,52,16),(433,81,17),(504,124,16),(476,16,16),(354,16,16),(526,31,16),(361,81,16),(576,117,15),(325,117,15),(239,74,15),(16,74,12),(282,138,13),(189,138,13)]
marks_pond = [(780,650,120,70),(890,632,100,64),(985,652,130,80),(1095,644,115,80),(1185,702,150,112),(1285,642,110,70),(1360,692,140,100),(1455,642,110,70),(1545,692,120,80),(985,722,110,40),(1150,742,90,44),(1265,746,120,44),(1625,644,90,62),(860,666,100,40)]
marks_creek = [(1135,468,60,9),(1210,470,80,9),(1146,538,14,98),(1166,540,34,102),(1226,538,52,112),(1275,538,32,98),(1296,534,12,90),(1210,597,210,16)]
ov = new.convert('RGBA'); lay = Image.new('RGBA', ov.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
poly_draw(d, G.POOL, fill=(40, 140, 255, 55), outline=(80, 200, 255, 255))
for x, y, w, h in marks_pond: d.rectangle([x-w/2, y-h/2, x+w/2, y+h/2], outline=(150, 220, 255, 200), width=1)
for x, y, w, h in marks_creek: d.rectangle([x-w/2, y-h/2, x+w/2, y+h/2], outline=(255, 255, 255, 220), width=2)
for p in polys(G.FALL_STREAKS) if False else []: pass
for seg in G.FALL_STREAKS.split('M')[1:]:
    a, b = seg.split('L'); d.line([tuple(map(float, a.split())), tuple(map(float, b.split()))], fill=(255, 255, 255, 255), width=4)
for k, v in G.SLOTS.items(): poly_draw(d, v, fill=(60, 220, 90, 40), outline=(60, 255, 90, 255), w=3); x, y = polys(v)[0][0]; d.text((x+4, y+4), k, fill=(255, 255, 255, 255))
for x, y, r in crowns: d.ellipse([(x-r)*2.785, (y-r)*2.785, (x+r)*2.785, (y+r)*2.785], outline=(255, 160, 40, 255), width=3)
Image.alpha_composite(ov, lay).convert('RGB').save(R/'overlays/animation_v2.jpg', quality=88)
ov = new.convert('RGBA'); lay = Image.new('RGBA', ov.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
for label, o, n, note in G.LANDMARKS:
    if o != n: cross(d, o, (255, 90, 90, 255), 12); d.line([o, n], fill=(255, 255, 255, 200), width=2)
    cross(d, n, (90, 255, 120, 255), 14, label[:24])
Image.alpha_composite(ov, lay).convert('RGB').save(R/'overlays/landmarks_v2.jpg', quality=88)

# ---- old vs new
cmp = Image.new('RGB', (W*2+20, H), (20, 20, 20)); cmp.paste(old, (0, 0)); cmp.paste(new, (W+20, 0)); d = ImageDraw.Draw(cmp)
for label, o, n, note in G.LANDMARKS:
    cross(d, o, (255, 90, 90), 12, 'old'); cross(d, (n[0]+W+20, n[1]), (90, 255, 120), 12, 'new')
cmp.resize((cmp.width//2, cmp.height//2), Image.LANCZOS).save(R/'overlays/compare_old_new.jpg', quality=86)

# ---- numeric checks against the pixels (nothing here is tuned to pass; see check.py for thresholds)
a = np.asarray(new).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
pool = mask(G.POOL)
import colorsys
hsv = np.asarray(new.convert('HSV')).astype(float); hue = hsv[..., 0]*360/255
# water and its foliage reflections read yellow-green to cyan; bark, rock and litter read orange-brown or grey
water_like = (hue >= 62) & (hue <= 210) & (hsv[..., 1] > 40)
m = {}
m['pool_area_px'] = int(pool.sum()); m['pool_water_like_fraction'] = round(float((water_like & pool).sum()/pool.sum()), 3)
x, y = 1211, 640; m['dive_entry_in_pool'] = bool(pool[y, x]); m['dive_entry_water_like_fraction_r25'] = round(float(water_like[y-25:y+26, x-25:x+26].mean()), 3)  # the reflected pale curtain lowers it
def seg_dist(pt, poly):
    best = 1e9
    for (x1, y1), (x2, y2) in zip(poly, poly[1:]+poly[:1]):
        dx, dy = x2-x1, y2-y1; t = max(0, min(1, ((pt[0]-x1)*dx+(pt[1]-y1)*dy)/(dx*dx+dy*dy))); best = min(best, np.hypot(pt[0]-x1-t*dx, pt[1]-y1-t*dy))
    return best
edge = lambda pt: round(float(seg_dist(pt, polys(G.POOL)[0])), 1)
m['dive_entry_distance_to_pool_edge_px'] = edge((x, y))
fall = np.zeros((H, W), bool); fall[490:590, 1140:1300] = True
lum = a.mean(2); sat = a.max(2)-a.min(2); pale = (lum > 150) & (sat < 70)
m['waterfall_pale_fraction'] = round(float(pale[fall].mean()), 3); m['pool_pale_fraction'] = round(float(pale[pool].mean()), 3)
dry = {'frog_bank': (864, 714), 'owl_perch': (700, 680), 'nest_knot': (425, 210), 'deer_meadow': (990, 428), 'dragonfly_reed': (1545, 712), 'bracket_log': (1400, 395)}
m['anchor_pool_membership'] = {k: bool(pool[v[1], v[0]]) for k, v in dry.items()}
m['anchor_distance_to_pool_edge_px'] = {k: edge(v) for k, v in dry.items()}
m['anchor_in_bounds'] = all(0 <= v[0] < W and 0 <= v[1] < H for v in dry.values())
# slots within the image and not empty
sl = {}
for k, v in G.SLOTS.items(): mk = mask(v); sl[k] = {'area_px': int(mk.sum()), 'inside_pool_px': int((mk & pool).sum())}
m['slots'] = sl
(R/'validation.json').write_text(json.dumps(m, indent=1))
geo = {'scene': 'grove', 'plate': 'art/acrylic/hollow.webp', 'plate_px': [W, H], 'source': 'owner-approved candidate (reference/10G.8/archive/hollow_acrylic_v2_owner_candidate_1672x941.webp), right-hand column cropped; no filter, no resampling',
       'pool': G.POOL, 'waterfall': G.WATERFALL, 'fall_streaks': G.FALL_STREAKS, 'slots': G.SLOTS, 'plants': G.PLANTS, 'ripple': G.RIPPLE,
       'root_edge': G.ROOT_EDGE, 'limb_edge': G.LIMB_EDGE, 'crowns_native_xy_r': [[round(x*2.785), round(y*2.785), round(r*2.785)] for x, y, r in crowns],
       'water_marks_pond': marks_pond, 'water_marks_creek': marks_creek,
       'landmarks': [{'label': l, 'old': list(o), 'new': list(n), 'note': t} for l, o, n, t in G.LANDMARKS], 'humans_allowed': False}
(R/'grove_geometry_v2.json').write_text(json.dumps(geo, indent=1))
print(json.dumps(m, indent=1))
