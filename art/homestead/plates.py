"""10F.5B. Prosperous Homestead cut-out layers for each perspective.

The owner-approved paintings are registered to the existing plates with ONE uniform
scale and translation per view (least squares on surveyed landmarks, residuals are
reported). Each result is an RGBA layer in the existing plate's own pixel coordinates;
everything outside the cottage cluster keeps the original plate, so every surveyed
system (canopy, water, wildlife, occlusion) stays registered. Original plates are
never modified. Run: python3 art/homestead/plates.py <dir-with-new-paintings> <out-dir>
"""
import sys, json
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, str(Path(__file__).parent))
from register import fit, warp, pushpull, poly_mask

ROOT = Path(__file__).resolve().parents[2]

def unlit(rgb, boxes, tint=(34, 42, 54)):
    """Remove baked window glow: lit glass becomes dark slate glass, frames and leads stay."""
    a = rgb.astype(float)
    for (x0, y0, x1, y1) in boxes:
        sub = a[y0:y1, x0:x1]
        r, g, b = sub[..., 0], sub[..., 1], sub[..., 2]
        glow = np.clip((r - 120) / 80, 0, 1) * np.clip((r - b - 40) / 70, 0, 1)
        yy = np.linspace(0, 1, y1 - y0)[:, None]
        sky = np.array([66, 80, 94]) * (1 - yy[..., None]) + np.array(tint) * yy[..., None]
        sky = np.broadcast_to(sky, sub.shape)
        out = sub * (1 - glow[..., None]) + sky * glow[..., None]
        lum = out.mean(-1, keepdims=True)
        a[y0:y1, x0:x1] = out * .55 + lum * .45   # warm leading stays, orange cast goes
    return a

VIEWS = {
 'homestead': dict(
    old='study/art/yard.png', new='Restored Cottage by the Sea-1.png',
    pairs={'door_tl': ((878, 458), (855, 405)), 'door_br': ((965, 644), (925, 562)),
           'chimney': ((1274, 84), (1190, 70)), 'lwin': ((712, 487), (725, 422)),
           'rwin': ((1297, 462), (1202, 420)), 'eave': ((560, 412), (610, 365))},
    sil=[(558,414),(705,232),(900,209),(1100,182),(1222,168),(1222,104),(1216,100),(1217,88),
         (1334,88),(1334,100),(1331,104),(1331,190),(1471,404),(1482,430),(1486,556),(1546,552),
         (1546,728),(1200,722),(900,728),(700,728),(560,716),(420,708),(352,704),(352,492),
         (400,512),(525,512),(530,470),(569,468),(556,440)],
    ramp=dict(left=(352, 26), right=(1546, 90), bottom=(728, 46)),
    ring=11,
    # old cottage pixels that stand outside the new silhouette, in OLD plate coordinates
    strips=[dict(poly=[(1232,150),(1262,146),(1350,262),(1398,372),(1398,566),(1352,566),(1352,380),(1296,290)], mirror_x=1398)],
    boxes=[dict(box=(1136, 56, 1250, 96), mirror_y=55)],
    windows=[(675, 440, 750, 535), (1264, 433, 1350, 540)]),
 'coast': dict(
    old='gallery/fold.png', new='Everloom Homestead at Dusk-2.png',
    pairs={'tip': ((873, 570), (850, 627)), 'right_bottom': ((1177, 555), (1148, 612)),
           'roof_ur': ((1228, 446), (1203, 523)), 'chim_tl': ((1198, 374), (1175, 456)),
           'chim_tr': ((1262, 374), (1232, 456))},
    sil=[(873,570),(960,463),(1050,452),(1130,441),(1198,434),(1198,380),(1200,374),(1260,374),
         (1262,388),(1262,445),(1330,550),(1326,596),(1330,636),(1500,612),(1500,735),(1300,737),
         (1100,737),(900,727),(800,718),(790,716),(790,626),(850,628),(915,632),(905,580)],
    ramp=dict(left=(790, 30), right=(1500, 90), bottom=(737, 50)),
    ring=5, strips=[], boxes=[],
    windows=[(936, 576, 990, 636), (1226, 572, 1284, 632)]),
 'tapestry': dict(
    old='study/art/coast.png', new='Restored Coastal Valley Paradise-3.png', grain=True,
    pairs={'tip': ((845, 637), (850, 627)), 'chim_tl': ((972, 560), (957, 565)),
           'chim_tr': ((1000, 560), (976, 565)), 'roof_ur': ((985, 587), (967, 595)),
           'right_bottom': ((960, 637), (948, 623)), 'rake_end': ((1037, 632), (1003, 627))},
    sil=[(845,637),(877,585),(877,575),(897,574),(900,582),(970,581),(972,566),(972,559),(1000,559),
         (1000,567),(998,587),(1037,632),(1037,660),(1062,665),(1062,712),(950,712),(850,712),(822,708),
         (822,655),(838,645)],
    ramp=dict(left=(822, 14), right=(1062, 24), bottom=(712, 14)),
    ring=7, strips=[], boxes=[], windows=[(900, 640, 925, 668), (980, 640, 1000, 664)]),
 'panorama': dict(
    old='art/Painterly Coastal Castle Valley.png', new='Restored Coastal Valley Paradise-3.png',
    pairs={'tip': ((845, 637), (640, 508)), 'chim_tl': ((972, 560), (717, 452)),
           'chim_tr': ((1000, 560), (735, 452)), 'roof_ur': ((985, 587), (722, 479)),
           'right_bottom': ((960, 637), (693, 507)), 'rake_end': ((1037, 632), (759, 508))},
    sil=[(845,637),(877,585),(877,575),(897,574),(900,582),(970,581),(972,566),(972,559),(1000,559),
         (1000,567),(998,587),(1037,632),(1037,660),(1062,665),(1062,712),(950,712),(850,712),(822,708),
         (822,655),(838,645)],
    ramp=dict(left=(822, 14), right=(1062, 24), bottom=(712, 14)),
    ring=5, strips=[], boxes=[], windows=[(900, 640, 925, 668), (980, 640, 1000, 664)]),
}

def build(name, src, out):
    cfg = VIEWS[name]
    new = Image.open(src / cfg['new']).convert('RGB')
    old = Image.open(ROOT / cfg['old']).convert('RGB')
    W, H = old.size
    m, res = fit([p[0] for p in cfg['pairs'].values()], [p[1] for p in cfg['pairs'].values()])
    warped = np.asarray(warp(new, m, (W, H), Image.BICUBIC)).astype(float)
    # window glow is removed in painting space, then warped
    lit_boxes = cfg['windows']
    new_unlit = Image.fromarray(unlit(np.asarray(new), lit_boxes).clip(0, 255).astype('uint8'))
    warped = np.asarray(warp(new_unlit, m, (W, H), Image.BICUBIC)).astype(float)

    M = np.asarray(poly_mask(new.size, cfg['sil'])).astype(float) / 255
    yy, xx = np.mgrid[0:new.height, 0:new.width]
    r = cfg['ramp']
    M *= np.clip((xx - r['left'][0]) / r['left'][1], 0, 1)
    M *= np.clip((r['right'][0] - xx) / r['right'][1], 0, 1)
    M *= np.clip((r['bottom'][0] - yy) / r['bottom'][1], 0, 1)
    M = Image.fromarray((M * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.9))
    Mw = np.asarray(warp(M, m, (W, H), Image.BICUBIC)).astype(float) / 255

    cover = Image.fromarray(((Mw > .5) * 255).astype('uint8'))
    unknown = np.asarray(cover.filter(ImageFilter.MaxFilter(cfg['ring']))) > 0
    oldf = np.asarray(old).astype(float)
    mirror = np.zeros((H, W, 3)); has = np.zeros((H, W), bool)
    for s in cfg['strips']:
        sm = np.asarray(poly_mask((W, H), s['poly'])) > 40
        unknown |= sm
        src_x = np.clip(2 * s['mirror_x'] - np.arange(W), 0, W - 1)
        mirror = np.where(sm[..., None], oldf[:, src_x], mirror); has |= sm
    for b in cfg['boxes']:
        x0, y0, x1, y1 = b['box']
        bm = np.zeros((H, W), bool); bm[y0:y1, x0:x1] = True
        unknown |= bm
        src_y = np.clip(2 * b['mirror_y'] - np.arange(H), 0, H - 1)
        mirror = np.where(bm[..., None], oldf[src_y], mirror); has |= bm
    fill = pushpull(oldf, ~unknown)
    fill = np.asarray(Image.fromarray(fill.clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))).astype(float)
    base = np.where(has[..., None], mirror, np.where(unknown[..., None], fill, oldf))
    if cfg.get('grain'):
        # woven plate: carry the weave's own thread texture onto the painted cottage
        lum = oldf.mean(-1)
        blur = np.asarray(Image.fromarray(lum.clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.3))).astype(float)
        g = np.roll(lum - blur, (60, 140), (0, 1))
        warped = warped + (g * 1.1)[..., None] * (Mw[..., None] > 0)
    comp = base * (1 - Mw[..., None]) + warped * Mw[..., None]
    soft = np.asarray(Image.fromarray(((unknown) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(2))).astype(float) / 255
    alpha = np.clip(np.maximum(Mw, soft), 0, 1)
    ys, xs = np.where(alpha > .003)
    box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    rgba = np.dstack([comp.clip(0, 255), alpha * 255]).astype('uint8')
    layer = Image.fromarray(rgba, 'RGBA').crop(box)
    layer.save(out / f'{name}-prosperous.png', optimize=True)
    prev = Image.fromarray((oldf * (1 - alpha[..., None]) + comp * alpha[..., None]).clip(0, 255).astype('uint8'))
    prev.save(out / f'preview_{name}.png')
    np.save(out / f'bg_{name}.npy', base.astype('uint8'))
    return dict(view=name, plate=cfg['old'], source=cfg['new'], matrix=m.round(6).tolist(),
                residual_px={k: round(float(v), 1) for k, v in zip(cfg['pairs'], res)},
                box=list(box), plate_size=[W, H])

if __name__ == '__main__':
    src, out = Path(sys.argv[1]), Path(sys.argv[2])
    names = sys.argv[3:] or list(VIEWS)
    log = [build(n, src, out) for n in names]
    (out / 'plates.json').write_text(json.dumps(log, indent=1))
    print(json.dumps(log, indent=1))
