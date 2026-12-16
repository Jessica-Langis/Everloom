# Keep previously packaged artwork bytes when re-packaging.
#
#   python3 engine/keep_embedded.py OUT_DIR REFERENCE_INDEX_HTML [CHANGED_KEY ...]
#
# build.py re-encodes every non-WebP source on each build, and libwebp
# versions differ between machines: the same alpha PNG gives different (valid)
# bytes. To avoid silently replacing approved artwork, this copies each
# embedded image from the reference package (normally the committed
# index.html) into OUT_DIR/index.html, except the keys named as changed, then
# rewrites OUT_DIR/sw.js with the new digest. Every image is checked to be a
# complete RIFF/WEBP container.
import base64, hashlib, json, sys
from pathlib import Path

out, reference, changed = Path(sys.argv[1]), Path(sys.argv[2]), set(sys.argv[3:])
prefix = 'const embedded = '

def split(text):
    lines = text.split('\n')
    for i, line in enumerate(lines):
        if line.startswith(prefix):
            return lines, i, json.loads(line[len(prefix):])
    raise ValueError('no embedded images')

def check(key, uri):
    data = base64.b64decode(uri.split(',', 1)[1])
    if data[:4] != b'RIFF' or int.from_bytes(data[4:8], 'little') != len(data) - 8 or data[8:12] != b'WEBP':
        raise ValueError('Invalid WebP container: ' + key)

lines, at, built = split((out/'index.html').read_text())
_, _, kept = split(reference.read_text())
unknown = changed - set(built)
if unknown: raise ValueError('Unknown keys: ' + ', '.join(sorted(unknown)))
copied = 0
for key in built:
    if key in kept and key not in changed and kept[key] != built[key]:
        built[key] = kept[key]
        copied += 1
for key, uri in built.items(): check(key, uri)
lines[at] = prefix + json.dumps(built)
data = '\n'.join(lines).encode()
(out/'index.html').write_bytes(data)
digest = hashlib.sha256(data).hexdigest()
(out/'sw.js').write_text((Path(__file__).resolve().parent/'sw.js').read_text().replace('BUILD_SHA256', digest))
print(digest, len(data), 'kept', copied)
