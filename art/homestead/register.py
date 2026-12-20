"""Similarity registration helpers for 10F.5B (numpy and Pillow only)."""
import numpy as np
from PIL import Image

def fit(src, dst):
    """Least-squares uniform scale + rotation + translation mapping src -> dst.
    Returns (matrix 2x3, residuals per point)."""
    s = np.asarray(src, float); d = np.asarray(dst, float)
    sm, dm = s.mean(0), d.mean(0)
    a, b = s - sm, d - dm
    # complex form z' = k z + t
    zs = a[:, 0] + 1j * a[:, 1]; zd = b[:, 0] + 1j * b[:, 1]
    k = (np.conj(zs) @ zd) / (np.conj(zs) @ zs)
    t = (dm[0] + 1j * dm[1]) - k * (sm[0] + 1j * sm[1])
    m = np.array([[k.real, -k.imag, t.real], [k.imag, k.real, t.imag]])
    pred = (m[:, :2] @ s.T).T + m[:, 2]
    return m, np.hypot(*(pred - d).T)

def warp(img, m, size, resample=Image.BICUBIC):
    """Warp img by forward matrix m into canvas of `size`."""
    inv = np.linalg.inv(np.vstack([m, [0, 0, 1]]))[:2]
    return img.transform(size, Image.AFFINE, tuple(inv.flatten()), resample)

def pushpull(img, known, levels=10):
    """Fill unknown pixels (known==False) from surrounding known pixels with a
    multi-resolution weighted average and smooth (bicubic) upsampling."""
    def rs(arr, size):
        chans = [np.asarray(Image.fromarray(arr[..., c].astype('float32'), 'F').resize(size, Image.BICUBIC))
                 for c in range(arr.shape[2])]
        return np.stack(chans, -1)
    h, w = known.shape
    a = img * known[..., None]; k = known.astype(float)
    pyr = []
    for _ in range(levels):
        pyr.append((a, k))
        H, W = max(1, (a.shape[0] + 1) // 2), max(1, (a.shape[1] + 1) // 2)
        pa = np.zeros((H * 2, W * 2, 3)); pk = np.zeros((H * 2, W * 2))
        pa[:a.shape[0], :a.shape[1]] = a; pk[:k.shape[0], :k.shape[1]] = k
        a = pa[0::2, 0::2] + pa[1::2, 0::2] + pa[0::2, 1::2] + pa[1::2, 1::2]
        k = pk[0::2, 0::2] + pk[1::2, 1::2] + pk[1::2, 0::2] + pk[0::2, 1::2]
    est = a / np.maximum(k[..., None], 1e-6)
    for fa, fk in reversed(pyr):
        up = rs(est, (fa.shape[1], fa.shape[0]))
        own = fa / np.maximum(fk[..., None], 1e-6)
        wk = np.clip(fk / 4, 0, 1)[..., None]  # confidence of this level's own samples
        est = own * wk + up * (1 - wk)
    return est

def poly_mask(size, pts, ss=4):
    from PIL import ImageDraw
    m = Image.new('L', (size[0] * ss, size[1] * ss), 0)
    ImageDraw.Draw(m).polygon([(x * ss, y * ss) for x, y in pts], fill=255)
    return m.resize(size, Image.LANCZOS)
