"""10G.4B: extract and prepare the Reusable Acrylic Material Library from the owner's ten sheets.
Run from the repository root:
    python3 reference/10G.4B/prepare.py --import-zips DIR   (first time: copies the sheets unchanged into source/, records sha256)
    python3 reference/10G.4B/prepare.py                     (rebuild library/ and registry.json from source/)
Only numpy and Pillow. Nothing under art/, engine/, study/ or gallery/ is read or written. No artwork is generated:
every library pixel is a pixel of an owner sheet (crop, alpha mask, colour defringe on opaque-board edges, quilted seam wrap)."""
import hashlib, json, shutil, sys, zipfile
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, str(Path(__file__).parent))
from seg import dilate, erode, shift, fill_colors
from segment import detect, apply_hints
from seg import label, flood
import materials as MT

ROOT = Path.cwd(); PKG = ROOT / 'reference/10G.4B'; SRC = PKG / 'source'; LIB = PKG / 'library'
FAM = {'atmosphere': 'atm', 'vegetation': 'veg', 'water': 'wat', 'trees': 'tre', 'terrain': 'ter', 'masonry': 'mas', 'architecture': 'arc'}
TYPE = {'T': 'surface_texture', 'P': 'irregular_patch', 'S': 'object_sprite', 'M': 'motion_candidate'}
SEASON = {'a': ['spring', 'summer', 'autumn', 'winter'], 's': ['spring'], 'u': ['summer'], 'f': ['autumn'], 'w': ['winter']}

# Owner decision on accepting 10G.4B: the flagged materials are kept (sources, extractions and review
# records are preserved) but must not be used in production.
QUARANTINE = {'status': 'quarantined', 'decision': 'owner acceptance of 10G.4B',
              'rule': 'do not use in production; keep source, extraction and review record'}

def sha(p): return hashlib.sha256(Path(p).read_bytes()).hexdigest()

def import_zips(d):
    SRC.mkdir(parents=True, exist_ok=True); rec = {}
    for z in sorted(Path(d).glob('*.zip')):
        with zipfile.ZipFile(z) as zf:
            for n in zf.namelist():
                if n.lower().endswith('.png'):
                    out = SRC / Path(n).name; out.write_bytes(zf.read(n)); rec[out.name] = dict(zip=z.name.split('-', 1)[1] if '-' in z.name else z.name, zip_sha256=sha(z), sha256=sha(out))
    (PKG / 'inventory').mkdir(exist_ok=True); (PKG / 'inventory/sources.json').write_text(json.dumps(rec, indent=1, sort_keys=True) + '\n'); print('imported', len(rec))

def hexc(rgb): return '#%02x%02x%02x' % tuple(int(v) for v in rgb)

def dominant(rgb, alpha):
    px = rgb[alpha > 200]
    if len(px) < 50: return []
    idx = np.random.RandomState(0).choice(len(px), min(len(px), 20000), replace=False)
    im = Image.fromarray(px[idx].reshape(-1, 1, 3).astype(np.uint8)).quantize(colors=4, method=Image.Quantize.MEDIANCUT)
    pal = np.asarray(im.getpalette()[:12]).reshape(4, 3); cnt = np.bincount(np.asarray(im).ravel(), minlength=4)
    order = np.argsort(-cnt); return [hexc(pal[i]) for i in order if cnt[i] > 0]

def orientation(rgb, alpha):
    """Dominant stroke direction from the luminance structure tensor over the opaque interior. 0 deg = horizontal strokes."""
    lum = rgb.astype(np.float32) @ np.array([.299, .587, .114], np.float32)
    inner = erode(alpha > 250, 6)
    gy, gx = np.gradient(lum)
    Jxx, Jyy, Jxy = (gx * gx)[inner].sum(), (gy * gy)[inner].sum(), (gx * gy)[inner].sum()
    if not inner.any() or Jxx + Jyy < 1e-3: return None, 0.0
    theta = 0.5 * np.arctan2(2 * Jxy, Jxx - Jyy)            # gradient direction; strokes run perpendicular
    stroke = (np.degrees(theta) + 90) % 180
    coh = float(np.hypot(Jxx - Jyy, 2 * Jxy) / (Jxx + Jyy))
    return stroke, coh

def orient_label(deg, coh):
    if deg is None or coh < 0.10: return 'mixed'
    d = deg % 180
    if d < 20 or d >= 160: return 'horizontal'
    if 70 <= d < 110: return 'vertical'
    return 'diagonal-rising' if d > 90 else 'diagonal-falling'   # image y axis points down

def largest_rect(m):
    """Largest axis-aligned all-True rectangle (histogram method)."""
    h, w = m.shape; hist = np.zeros(w, int); best = (0, 0, 0, 0, 0)
    for y in range(h):
        hist = np.where(m[y], hist + 1, 0); st = []
        for x in range(w + 1):
            cur = hist[x] if x < w else 0; start = x
            while st and st[-1][1] >= cur:
                sx, sh = st.pop(); area = sh * (x - sx)
                if area > best[0]: best = (area, sx, y - sh + 1, x, y + 1)
                start = sx
            st.append((start, cur))
    return best[1:]

def wrap_error(a):
    """Seam error across the wrap edge relative to typical neighbour difference (1.0 = as smooth as the interior)."""
    a = a.astype(np.float32)
    inner = (np.abs(a[:, 1:] - a[:, :-1]).mean() + np.abs(a[1:] - a[:-1]).mean()) / 2 + 1e-6
    edge = (np.abs(a[:, 0] - a[:, -1]).mean() + np.abs(a[0] - a[-1]).mean()) / 2
    return float(edge / inner)

def min_cut(err):
    """Vertical minimum-error path through err (rows x cols)."""
    h, w = err.shape; cost = err.copy(); back = np.zeros((h, w), np.int8)
    for y in range(1, h):
        l = np.r_[np.inf, cost[y - 1, :-1]]; c = cost[y - 1]; r = np.r_[cost[y - 1, 1:], np.inf]
        st = np.stack([l, c, r]); k = st.argmin(0); cost[y] += st.min(0); back[y] = k - 1
    path = np.zeros(h, int); path[-1] = int(cost[-1].argmin())
    for y in range(h - 1, 0, -1): path[y - 1] = path[y] + back[y, path[y]]
    return np.clip(path, 0, w - 1)

def quilt_wrap(a, ov):
    """Make a texture repeat along x: the first `ov` columns are replaced by a minimum-error blend between the tail overlap and the head,
    so the last column continues into the first. Only existing pixels are moved; nothing is stretched or generated."""
    h, w, _ = a.shape; head = a[:, :ov].astype(np.float32); tail = a[:, w - ov:].astype(np.float32)
    err = ((head - tail) ** 2).sum(2); path = min_cut(err)
    cols = np.arange(ov)[None, :]; left = cols < path[:, None]              # left of the cut: tail (continues previous); right: head
    blend = np.where(left[..., None], tail, head)
    soft = np.clip((cols - path[:, None] + 1.5) / 3.0, 0, 1)[..., None]       # 3 px soft seam
    out = tail * (1 - soft) + head * soft
    res = a[:, :w - ov].copy(); res[:, :ov] = out.round().astype(np.uint8)
    return res

def make_tile(rgb_core):
    """Seamless repeat by quilting in x then y (transpose). Returns (tile, ov) or None."""
    h, w, _ = rgb_core.shape; ov = max(16, min(w, h) // 6)
    if min(w, h) < 4 * ov: return None
    t = quilt_wrap(rgb_core, ov); t = quilt_wrap(t.transpose(1, 0, 2), ov).transpose(1, 0, 2)
    return np.ascontiguousarray(t), ov

def feather_mask(alpha, r):
    m = alpha > 128; dist = np.zeros(alpha.shape, np.float32); cur = m.copy()
    for k in range(r):
        cur = erode(cur, 1); dist += cur
    t = np.clip(dist / r, 0, 1); t = t * t * (3 - 2 * t)
    return (np.minimum(alpha.astype(np.float32) / 255.0, t) * 255).round().astype(np.uint8)

def shared_border(lab, i):
    m = lab == i; ring = dilate(m, 2) & ~m; per = max(int(ring.sum()), 1)
    return float(((lab > 0) & (lab != i) & ring).sum() / per)

def cloud_name(sheet, w, h, area, n):
    asp = w / h
    kind = 'cumulus-large' if area > 120000 else 'bank-wide' if (asp > 2.6 and area > 55000) else 'band-horizontal' if (asp > 3.4 and area > 12000) else 'cumulus-small' if area > 9000 else 'wisp'
    sub = {'cumulus-large': 'cumulus', 'bank-wide': 'cloud-bank', 'band-horizontal': 'cloud-band', 'cumulus-small': 'small-cloud', 'wisp': 'wisp'}[kind]
    return sub, 'cloud-%s-%s-%02d' % (kind, 'knife' if sheet == 'cloudsKnife' else 'oil', n)

DEST = {  # subfamily -> (suitable destinations, animation compatibility note)
 'cumulus': ('all outdoor views', 'M'), 'cloud-bank': ('all outdoor views', 'M'), 'cloud-band': ('all outdoor views', 'M'), 'small-cloud': ('all outdoor views', 'M'), 'wisp': ('all outdoor views', 'M'),
}
OUTDOOR = ['tapestry', 'east', 'overview', 'coast', 'homestead', 'grove', 'kingdom', 'tournament']
SUITE = {'ocean': ['tapestry', 'overview', 'east', 'coast'], 'surf': ['coast', 'tapestry', 'overview'], 'splash': ['coast', 'grove', 'kingdom'],
  'stream': ['grove', 'coast', 'kingdom', 'homestead', 'tapestry'], 'cascade': ['grove', 'coast', 'kingdom'], 'ripple': ['grove', 'homestead', 'coast', 'kingdom', 'tournament'],
  'reflection': ['grove', 'homestead', 'coast', 'kingdom', 'tournament'], 'lilypad': ['grove', 'homestead', 'kingdom']}
VEG_SUITE = ['grove', 'homestead', 'coast', 'tapestry', 'kingdom']
FAMSUITE = {'trees': ['grove', 'homestead', 'coast', 'tapestry', 'kingdom'], 'terrain': ['homestead', 'coast', 'kingdom', 'tournament', 'tapestry', 'grove'],
  'masonry': ['kingdom', 'tournament', 'homestead', 'coast', 'tapestry', 'overview', 'grove'], 'architecture': ['homestead', 'kingdom', 'tournament', 'coast', 'tapestry']}

def build():
    shutil.rmtree(LIB, ignore_errors=True); LIB.mkdir(parents=True)
    srcrec = json.loads((PKG / 'inventory/sources.json').read_text()); reg = []; ids = set()
    for sk, sh in MT.SHEETS.items():
        path = SRC / sh['file']; assert sha(path) == srcrec[sh['file']]['sha256'], 'source sheet changed: ' + sh['file']
        img = Image.open(path); rgba = np.asarray(img.convert('RGBA')); H, W = rgba.shape[:2]
        items, lab, fg = detect(path, sh['kind'], attach=sh['attach'])
        if sh['hints']: items, lab = apply_hints(items, lab, fg, sh['hints'], rgba)
        labels = MT.LABELS.get(sk); n_cloud = 0
        for it in items:
            rc = '%d.%d' % (it['row'], it['col']); x0, y0, x1, y1 = it['x0'], it['y0'], it['x1'], it['y1']; w, h = x1 - x0, y1 - y0
            pad = 4; X0, Y0, X1, Y1 = max(0, x0 - pad), max(0, y0 - pad), min(W, x1 + pad), min(H, y1 + pad)
            own = lab[Y0:Y1, X0:X1] == it['lab']; crop = rgba[Y0:Y1, X0:X1]; rgb = crop[..., :3]; concerns = []
            if sh['kind'] == 'alpha':
                a0 = crop[..., 3]; haze = int(((a0 > 0) & (a0 <= 8) & own).sum() + ((a0 > 0) & (a0 <= 8) & ~own).sum())
                alpha = np.where(own & (a0 > 8), a0, 0).astype(np.uint8)
                semi = (alpha > 8) & (alpha < 200); edge_share = float(semi.sum() / max((alpha > 8).sum(), 1))
                # colour of translucent edge pixels vs the nearest opaque paint: a large gap would be a background halo
                opaque = alpha >= 200
                if semi.any() and opaque.any():
                    fill = fill_colors(rgb, opaque, iters=6).astype(np.float32); pix = rgb.astype(np.float32)[semi]
                    # halo test: a translucent edge pixel that is a dull grey and nearer to grey than to the adjacent paint is background bleed
                    grey = (pix.max(1) - pix.min(1) < 28) & (pix.mean(1) < 120); near_g = np.abs(pix - pix.mean(1, keepdims=True)).sum(1) < np.abs(pix - fill[semi]).sum(1)
                    gap = float((grey & near_g).mean())
                else: gap = 0.0
                out_rgb = np.where((alpha > 0)[..., None], rgb, 0).astype(np.uint8); transparency = 'native alpha (sheet)'
            else:
                core = erode(own, 1)
                a = core.astype(np.float32)
                for _ in range(1): a = (a + shift(a, 1, 0) + shift(a, -1, 0) + shift(a, 0, 1) + shift(a, 0, -1)) / 5.0   # 1 px soft ramp
                alpha = (a * 255).round().astype(np.uint8); alpha[~dilate(core, 1)] = 0
                out_rgb = fill_colors(rgb, core, iters=3); out_rgb = np.where((alpha > 0)[..., None], out_rgb, 0).astype(np.uint8)
                semi = (alpha > 8) & (alpha < 200); edge_share = float(semi.sum() / max((alpha > 8).sum(), 1)); haze = 0
                ring = dilate(~erode(core, 3), 0) & core & ~erode(core, 3); bgc = np.median(rgba[:6].reshape(-1, 3), 0)
                gap = float((np.abs(out_rgb[ring].astype(np.int16) - bgc).sum(1) < 45).mean()) if ring.any() else 0.0   # share of edge ring still paper-coloured
                transparency = 'derived alpha (opaque board, paper removed)'
            cut = [side for side, v in (('left', own[:, 0] if X0 == 0 else None), ('top', own[0] if Y0 == 0 else None), ('right', own[:, -1] if X1 == W else None), ('bottom', own[-1] if Y1 == H else None)) if v is not None and v.sum() >= 3]
            if cut: concerns.append('painted pixels reach the %s edge of the sheet; may be cut off' % '/'.join(cut))
            sb = shared_border(lab, it['lab'])
            if sb > 0.25: concerns.append('%.0f%% of outline touches a neighbouring item; cut along a nearest-seed boundary' % (100 * sb))
            if sh['kind'] == 'alpha' and gap > 0.25: concerns.append('%.0f%% of translucent edge pixels are dull grey; possible background halo' % (100 * gap))
            if sh['kind'] == 'paper' and gap > 0.15: concerns.append('%.0f%% of the outline ring is still paper-coloured; check for halo' % (100 * gap))
            if min(w, h) < 48: concerns.append('very small (%dx%d)' % (w, h))
            # naming
            if labels is None:
                n_cloud += 1; sub, slug = cloud_name(sk, w, h, it["area"], n_cloud); fam, typ, surf, seas = 'atmosphere', 'M', 'sky, horizon', 'a'
            else:
                if rc not in labels: raise SystemExit('unlabelled item %s %s' % (sk, rc))
                fam, sub, slug, typ, surf, seas = labels[rc]
            mid = 'acr.%s.%s' % (FAM[fam], slug)
            if mid in ids: raise SystemExit('duplicate id ' + mid)
            ids.add(mid)
            # outputs
            d = LIB / fam; d.mkdir(exist_ok=True)
            out = np.dstack([out_rgb, alpha]); im = Image.fromarray(out, 'RGBA'); fn = d / (mid + '.webp')
            im.save(fn, lossless=True, quality=100, method=4, exact=True)
            deg, coh = orientation(out_rgb, alpha); olab = orient_label(deg, coh)
            variants = {'original': str(fn.relative_to(PKG))}; derived = []
            repeat = 'patch-only'; seam = None
            if typ == 'T':
                rect = largest_rect(alpha >= 250); rx0, ry0, rx1, ry1 = rect
                rw, rh = rx1 - rx0, ry1 - ry0
                if rw >= 140 and rh >= 100:
                    core = out_rgb[ry0:ry1, rx0:rx1]; before = wrap_error(core); res = make_tile(core)
                    if res is not None:
                        tile, ov = res; after = wrap_error(tile); seam = dict(core_rect=[int(rx0 + X0), int(ry0 + Y0), int(rw), int(rh)], overlap_px=int(ov), wrap_error_before=round(before, 2), wrap_error_after=round(after, 2), tile_size=[tile.shape[1], tile.shape[0]])
                        if after <= 1.6 and after < before:
                            tfn = d / (mid + '.tile.webp'); Image.fromarray(tile, 'RGB').save(tfn, lossless=True, quality=100, method=4)
                            variants['tile'] = str(tfn.relative_to(PKG)); repeat = 'tile-quilted'
                        else: concerns.append('seam wrap not clean after quilting (error %.2f); keep as individually placed patch' % after)
                else: concerns.append('opaque core rectangle only %dx%d; no tile attempted' % (rw, rh))
            if typ in ('T', 'P'):
                r = int(np.clip(min(w, h) * 0.07, 6, 16)); fm = feather_mask(alpha, r); bfn = d / (mid + '.blend.webp')
                Image.fromarray(fm, 'L').save(bfn, lossless=True, quality=100, method=4); variants['blend_alpha'] = str(bfn.relative_to(PKG)); seam = seam or {}; seam['feather_px'] = r
            if typ in ('T', 'P'): derived += [dict(recipe='rotate90', note='derive at use; changes stroke direction %s -> perpendicular' % olab), dict(recipe='flip-horizontal', note='non-identical variation, mirrors strokes')]
            if typ == 'S': derived += [dict(recipe='flip-horizontal', note='non-identical variation; avoid for asymmetric flowers if lit from a fixed side')]
            dst = SUITE.get(sub) if fam == 'water' else OUTDOOR if fam == 'atmosphere' else VEG_SUITE if fam == 'vegetation' else FAMSUITE[fam]
            anim = {'M': {'atmosphere': 'candidate for the cloud drift layers (kingdom.mjs driftBanks currently samples plate sky); single frame, no animation sequence supplied', 'water': 'candidate source for existing water masks (woodwater.mjs, sea-motion.mjs, tapestry water); single frame, not a sequence'}.get(fam, 'single frame; needs a rig'),
                    'S': 'static sprite; sway or seasonal swap would use the existing specimen/attachment contract (art/grove/layers.mjs) and needs an owner-approved rig', 'T': 'static', 'P': 'static'}[typ]
            if typ == 'S' and fam != 'vegetation': anim = 'static'
            reg.append(dict(
                id=mid, family=fam, subfamily=sub, type=TYPE[typ], name=slug, source=dict(sheet=sh['file'], sheet_sha256=srcrec[sh['file']]['sha256'], sheet_key=sk, item=rc,
                  rect_xywh=[int(X0), int(Y0), int(X1 - X0), int(Y1 - Y0)], tight_bbox_xywh=[int(x0), int(y0), int(w), int(h)]),
                size=[int(X1 - X0), int(Y1 - Y0)], transparency=transparency, alpha=dict(opaque_share=round(float((alpha > 250).mean()), 3), transparent_share=round(float((alpha <= 8).mean()), 3), soft_edge_share=round(edge_share, 3), edge_contamination=round(gap, 3), haze_removed_px=int(haze), interior_alpha_median=int(np.median(alpha[erode(alpha > 200, 6)])) if erode(alpha > 200, 6).any() else None, alpha_max=int(alpha.max())),
                dominant_colors=dominant(out_rgb, alpha), stroke_orientation=olab, stroke_angle_deg=None if deg is None else round(float(deg), 1), stroke_coherence=round(coh, 3),
                recommended_scale=dict(range=[0.5, 1.0] if typ in ('T', 'P') else [0.4, 1.2], basis='heuristic: sheet is painted at larger brush scale than the 1671 px plates; to be validated against plate stroke scale in 10G.4C'),
                repeatability=repeat, repeat_caution=('distinctive motifs (knots, lichen, moss, ivy) visibly repeat in a plain grid; use with offsets, rotation or mixed variants' if repeat != 'patch-only' and sub in ('bark-birch', 'bark-lichen', 'bark-moss', 'bark-oak', 'stone-moss', 'stone-ivy', 'castle', 'knot', 'brick-weathered') else None), seam=seam, intended_surfaces=surf, suitable_destinations=dst, seasonal_suitability=SEASON[seas[0]] if len(seas) == 1 else sorted({s for c in seas for s in SEASON[c]}, key=['spring', 'summer', 'autumn', 'winter'].index),
                animation_compatibility=anim, variants=variants, derived_variants=derived,
                preparation_status='needs-review' if concerns else 'prepared', quality_concerns=concerns, owner_approval='pending',
                **({'quarantine': QUARANTINE} if concerns else {})))
    (PKG / 'registry.json').write_text(json.dumps(dict(version=1, generated_by='reference/10G.4B/prepare.py', sources='inventory/sources.json', count=len(reg), materials=reg), indent=1) + '\n')
    print(len(reg), 'materials;', sum(1 for r in reg if r['preparation_status'] == 'needs-review'), 'flagged;', sum(1 for r in reg if 'tile' in r['variants']), 'tiles')

if __name__ == '__main__':
    if '--import-zips' in sys.argv: import_zips(sys.argv[sys.argv.index('--import-zips') + 1])
    build()
