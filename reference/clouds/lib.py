"""Image helpers for the cloud preparation scripts (FFmpeg + NumPy only)."""
import subprocess
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[2]

def load(path):
    path = str(path)
    w, h = map(int, subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0',
        '-show_entries', 'stream=width,height', '-of', 'csv=p=0', path]).decode().strip().split(',')[:2])
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', path, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'])
    return np.frombuffer(raw, np.uint8).reshape(h, w, 4).copy()

def save(path, image, quality=92):
    h, w = image.shape[:2]
    args = ['-c:v', 'libwebp', '-quality', str(quality)] if str(path).endswith('.webp') else []
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{w}x{h}', '-i', '-',
        *args, str(path)], input=np.ascontiguousarray(image).tobytes(), check=True)

def label(mask):
    """4-connected components of a small boolean mask."""
    h, w = mask.shape
    out = np.zeros((h, w), np.int32)
    n = 0
    for y0, x0 in zip(*np.nonzero(mask)):
        if out[y0, x0]:
            continue
        n += 1
        stack = [(y0, x0)]
        out[y0, x0] = n
        while stack:
            y, x = stack.pop()
            for a, b in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
                if 0 <= a < h and 0 <= b < w and mask[a, b] and not out[a, b]:
                    out[a, b] = n
                    stack.append((a, b))
    return out, n
