"""Build a self-contained HTML file and optional hosted service worker."""
from pathlib import Path
import base64
import hashlib
import json
import subprocess
import sys

root = Path(__file__).resolve().parent
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
study = root.parent/'study'
images = {}
for path in [*sorted((study/'art').glob('*.png')), root.parent/'gallery/fold.png', root/'meadow.png',root/'forage.png', *sorted(root.glob('*.webp'))]:
    data = path.read_bytes() if path.suffix == '.webp' else subprocess.check_output(['ffmpeg','-v','error','-i',str(path),
        '-c:v','libwebp','-quality','77','-f','webp','pipe:1'])
    images[path.stem] = 'data:image/webp;base64,'+base64.b64encode(data).decode()

# Local modules use named exports and single-line imports only.
parts = ['const embedded = '+json.dumps(images)]
almanac = '--almanac' in sys.argv[2:]
field = '--field' in sys.argv[2:]
entry = 'field' if field else 'almanac' if almanac else 'main'
for module in ['../study/layers.js','../study/hare.js','../study/weather.js','../study/paint.js',
               'meadow.mjs','flowers.mjs','rainfall.mjs','showers.mjs','behavior.mjs','habitat.mjs','hare-life.mjs','hare-painter.mjs','ecology.mjs','leaf.mjs','sound.mjs','world.mjs','history.mjs','heron.mjs','destinations.mjs','navigation.mjs','director.mjs','woodland.mjs','coast-motion.mjs','tapestry.mjs','renderer.mjs',entry+'.mjs']:
    lines = (root/module).read_text().splitlines()
    parts.extend(line.removeprefix('export ') for line in lines if not line.startswith('import '))
html = (root/('index.html' if entry=='main' else entry+'.html')).read_text().replace(f'src="{entry}.mjs">','>\n'+'\n'.join(parts))
data = html.encode()
digest = hashlib.sha256(data).hexdigest()
if almanac or field:
    (out/(entry+'.html')).write_bytes(data)
    sys.exit(0)
(out/'index.html').write_bytes(data)
(out/'sw.js').write_text((root/'sw.js').read_text().replace('BUILD_SHA256',digest))
print(digest, len(data))
