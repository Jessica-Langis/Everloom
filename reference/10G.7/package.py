#!/usr/bin/env python3
"""10G.7 coordinated repaint production package. Extends reference/10G.4A/grove_package.py to the other scenes using the same
registries (spec.LM / spec.AN landmark and animation data, registry.json, destination manifests, annotated overlays).
Generates nothing and changes no production file.   python3 reference/10G.7/package.py   (from the repository root)"""
import json, re, shutil, sys, hashlib
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
ROOT = Path.cwd(); A = ROOT / 'reference/10G.4A'; OUT = ROOT / 'reference/10G.7'
sys.path.insert(0, str(A))
import spec
REG = json.loads((A / 'registry.json').read_text())
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()

def flat_q(p0, p1, p2, n=14):
    return [((1-t)**2*p0[0]+2*(1-t)*t*p1[0]+t*t*p2[0], (1-t)**2*p0[1]+2*(1-t)*t*p1[1]+t*t*p2[1]) for t in np.linspace(0, 1, n)[1:]]
def path_polys(d):
    """M L H V Q Z path -> list of polygons (the only commands the registries use)."""
    toks = re.findall(r'[MLHVQZ]|-?\d+(?:\.\d+)?', d); i = 0; polys = []; cur = []; pos = (0, 0); cmd = None
    def num():
        nonlocal i; v = float(toks[i]); i += 1; return v
    while i < len(toks):
        if toks[i] in 'MLHVQZ': cmd = toks[i]; i += 1
        if cmd == 'Z':
            if cur: polys.append(cur); cur = []
            continue
        if cmd == 'M':
            if cur: polys.append(cur)
            pos = (num(), num()); cur = [pos]; cmd = 'L'
        elif cmd == 'L': pos = (num(), num()); cur.append(pos)
        elif cmd == 'H': pos = (num(), pos[1]); cur.append(pos)
        elif cmd == 'V': pos = (pos[0], num()); cur.append(pos)
        elif cmd == 'Q':
            c = (num(), num()); e = (num(), num()); cur += flat_q(pos, c, e); pos = e
    if cur: polys.append(cur)
    return polys
def to_px(space, W, H):
    return (W/800, H/450) if space == 'u800' else (1, 1)
def draw_items(items, W, H, draw, only=None):
    n = 0
    for it in items:
        if only and not only(it): continue
        sx, sy = to_px(it.get('space', 'native'), W, H)
        if it['shape'] == 'poly':
            for poly in path_polys(it['path']): draw(poly=[(x*sx, y*sy) for x, y in poly])
        elif it['shape'] == 'rect':
            x, y, w, h = it['box']; draw(poly=[(x*sx, y*sy), ((x+w)*sx, y*sy), ((x+w)*sx, (y+h)*sy), (x*sx, (y+h)*sy)])
        else:
            x, y, r = it['at']; draw(circle=(x*sx, y*sy, r*sx))
        n += 1
    return n
def mask(items, W, H, pick):
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    def draw(poly=None, circle=None):
        if poly: d.polygon(poly, fill=255)
        else: x, y, r = circle; d.ellipse([x-r, y-r, x+r, y+r], fill=255)
    draw_items(items, W, H, draw, pick); return m
WATER = lambda it: it.get('kind') == 'water'
SLOT = lambda it: it.get('kind') == 'slot'
OTHER = lambda it: it.get('kind') not in ('water', 'slot', 'landmark', 'point', 'window')

def build_scene(sid, title, plates, key, extra, prompt):
    d = OUT / sid; shutil.rmtree(d, ignore_errors=True); d.mkdir(parents=True)
    files = {}
    for n, (label, path) in enumerate(plates, 1):
        im = Image.open(ROOT / path).convert('RGB'); nm = f'{n:02d}_{label}_{im.width}x{im.height}.png'
        im.save(d / nm, optimize=True); files[nm] = dict(source=path, sha256_of_source=sha(ROOT / path), size=list(im.size))
    W, H = Image.open(ROOT / plates[0][1]).size
    LM, AN = spec.LM.get(key, []), spec.AN.get(key, [])
    prot = mask(LM, W, H, lambda it: True)
    ImageDraw.Draw(prot)
    for poly in extra.get('protect_polys', []):
        ImageDraw.Draw(prot).polygon(poly, fill=255)
    prot.save(d / f'mask_protected_landmarks_{W}x{H}.png')
    rgb = Image.merge('RGB', (mask(AN, W, H, WATER), mask(AN, W, H, SLOT), mask(AN, W, H, OTHER)))
    rgb.save(d / f'mask_animation_regions_{W}x{H}.png')
    for k, t in (('landmarks', 'landmarks.jpg'), ('animation', 'animation.jpg')):
        src = A / 'annotated' / extra['annotated'] / t
        if src.exists(): shutil.copy(src, d / f'overlay_{t}')
    for k, p in extra.get('shared', {}).items():
        src = ROOT / p
        if src.exists(): shutil.copy(src, d / f'ref_{k}{src.suffix}')
    for nm, poly in extra.get('seasonal_masks', {}).items():
        m = Image.new('L', (W, H), 0)
        for pg in poly:
            pts, fill = pg if isinstance(pg, tuple) else (pg, 255)
            ImageDraw.Draw(m).polygon(pts, fill=fill)
        m.save(d / f'mask_season_{nm}_{W}x{H}.png')
    geo = dict(scene=sid, title=title, plate_px=[W, H], files=files, registry_views=[v for v in REG['views'] if v['id'] in extra['views']],
               landmarks=[{k: v for k, v in it.items() if k in ('label', 'at', 'space')} for it in LM],
               animation_regions=[{k: v for k, v in it.items() if k in ('label', 'kind', 'shape', 'path', 'at', 'box', 'space', 'src')} for it in AN],
               masks={'protected_landmarks': f'mask_protected_landmarks_{W}x{H}.png', 'animation_regions': f'mask_animation_regions_{W}x{H}.png (R water, G actor slots, B other animated or occluding regions)'},
               transitions=extra['transitions'], seasons=extra['seasons'], protected=extra['protected'], humans_allowed=extra.get('humans', True),
               notes=extra.get('notes', []))
    (d / 'geometry.json').write_text(json.dumps(geo, indent=1) + '\n')
    (d / 'PROMPT.txt').write_text(prompt.strip() + '\n')
    return dict(id=sid, title=title, files=sorted(p.name for p in d.iterdir()), plate=[W, H])

if __name__ == '__main__':
    from scenes import SCENES
    OUT.mkdir(exist_ok=True)
    idx = [build_scene(*s) for s in SCENES]
    (OUT / 'index.json').write_text(json.dumps(idx, indent=1) + '\n')
    for i in idx: print(i['id'], len(i['files']), 'files')
