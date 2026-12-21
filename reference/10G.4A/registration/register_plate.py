"""Deterministic reference registration (scratch output only; never writes under art/).

  python3 reference/10G.4A/registration/register_plate.py KEY OUT.webp [--protect] [--report OUT.json]

Inputs: original and raw generation from art/acrylic/register.sh's plate table, mask polygons parsed from that
script (single source of truth). Pillow + numpy only; no ImageMagick version dependence.
  default   : output = raw generation (what the committed WebP files actually are), encoded q94 method 4.
  --protect : output = original inside the polygons, feathered (Gaussian sigma 8), new paint elsewhere.
Both modes write a report: input sha256, output sha256, protected-region difference, and landmark edge shifts."""
import hashlib, json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[3]
SH = (ROOT / 'art/acrylic/register.sh').read_text()

def plate_table():
    out = {}
    for m in re.finditer(r"^plate (\w+) ('[^']+'|\S+) '([^']*)'", SH, re.M | re.S):
        out[m.group(1)] = (m.group(2).strip("'"), m.group(3))
    return out

def mask(size, cuts):
    w, h = size
    m = Image.new('L', size, 255); d = ImageDraw.Draw(m)
    toks = re.findall(r'(polygon|rectangle|ellipse)\s+([\d.,\s]+?)(?=\s+(?:polygon|rectangle|ellipse)\b|$)', cuts.strip())
    for kind, nums in toks:
        v = [float(x) for x in re.split(r'[,\s]+', nums.strip()) if x]
        if kind == 'polygon':
            d.polygon(list(zip(v[0::2], v[1::2])), fill=0)
        elif kind == 'rectangle':
            d.rectangle(v[:4], fill=0)
        else:
            cx, cy, rx, ry = v[:4]; d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=0)
    return m, [(k, v) for k, v in toks]

def sha(p): return hashlib.sha256(Path(p).read_bytes()).hexdigest()

def shifts(a, b, T=128):
    """Edge-map phase correlation per tile: (dx, dy, confidence)."""
    def g(im):
        x = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(3)), dtype=np.float32)
        gx = np.zeros_like(x); gy = np.zeros_like(x); gx[:, 1:-1] = x[:, 2:] - x[:, :-2]; gy[1:-1] = x[2:] - x[:-2]
        return np.hypot(gx, gy)
    A, B = g(a), g(b); H, W = A.shape; res = []
    win = np.outer(np.hanning(T), np.hanning(T))
    for y in range(0, H - T + 1, T):
        for x in range(0, W - T + 1, T):
            p, q = A[y:y+T, x:x+T], B[y:y+T, x:x+T]
            p = (p - p.mean()) * win; q = (q - q.mean()) * win
            F = np.fft.fft2(p) * np.conj(np.fft.fft2(q)); F /= np.abs(F) + 1e-9
            r = np.fft.ifft2(F).real; yy, xx = np.unravel_index(r.argmax(), r.shape)
            res.append((x, y, int(xx - T if xx > T // 2 else xx), int(yy - T if yy > T // 2 else yy), float(r.max())))
    return res

def main():
    key, out = sys.argv[1], Path(sys.argv[2]); protect = '--protect' in sys.argv
    rep = Path(sys.argv[sys.argv.index('--report') + 1]) if '--report' in sys.argv else None
    orig_p, cuts = plate_table()[key]
    orig = Image.open(ROOT / orig_p).convert('RGB'); raw = Image.open(ROOT / f'art/acrylic/{key}.png').convert('RGB')
    assert orig.size == raw.size, (orig.size, raw.size)
    m, shapes = mask(orig.size, cuts)
    if protect:
        m = m.filter(ImageFilter.GaussianBlur(8))
        res = Image.composite(raw, orig, m)      # white = new paint, black = original
    else:
        res = raw
    out.parent.mkdir(parents=True, exist_ok=True)
    res.save(out, quality=94, method=4)
    hard = np.asarray(mask(orig.size, cuts)[0].filter(ImageFilter.MinFilter(49))) == 0      # eroded protected core
    a = lambda im: np.asarray(im.convert('RGB'), dtype=np.int16)
    O, R, Rs = a(orig), a(raw), a(Image.open(out))
    committed = a(Image.open(ROOT / f'art/acrylic/{key}.webp'))
    report = {'key': key, 'mode': 'protect' if protect else 'raw', 'original': orig_p, 'original_sha256': sha(ROOT / orig_p),
              'raw_sha256': sha(ROOT / f'art/acrylic/{key}.png'), 'output_sha256': sha(out), 'committed_sha256': sha(ROOT / f'art/acrylic/{key}.webp'),
              'output_byte_identical_to_committed': out.read_bytes() == (ROOT / f'art/acrylic/{key}.webp').read_bytes(),
              'protected_shapes': len(shapes), 'protected_core_px': int(hard.sum()),
              'protected_core_mean_abs_output_vs_original': round(float(np.abs(Rs - O)[hard].mean()), 2) if hard.any() else None,
              'protected_core_mean_abs_committed_vs_original': round(float(np.abs(committed - O)[hard].mean()), 2) if hard.any() else None}
    sh = shifts(orig, Image.open(out))
    mag = [(dx * dx + dy * dy) ** .5 for _, _, dx, dy, _ in sh]
    report['landmark_edge_shift_tiles'] = {'tiles': len(sh), 'share_within_2px': round(float(np.mean([x <= 2 for x in mag])), 3),
                                           'max_px': round(max(mag), 1), 'median_confidence': round(float(np.median([c for *_, c in sh])), 3)}
    print(json.dumps(report, indent=1))
    if rep: rep.write_text(json.dumps(report, indent=1) + '\n')

main()
