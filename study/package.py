"""Bundle this study's local modules and PNGs for a file:// PC review."""
from base64 import b64encode
from pathlib import Path
import json
import sys

root = Path(__file__).resolve().parent
images = {p.stem:'data:image/png;base64,'+b64encode(p.read_bytes()).decode()
          for p in sorted((root/'art').glob('*.png'))}
script = 'const embedded = '+json.dumps(images)+'\n'
for module in ['layers','hare','pacing','scene']:
    source = (root/(module+'.js')).read_text()
    source = source.replace("new URL('./art/' + name + '.png', import.meta.url)",'embedded[name]')
    script += '\n'.join(line.removeprefix('export ') for line in source.splitlines()
                       if not line.startswith('import '))+'\n'
html = (root/'index.html').read_text().replace('src="scene.js">','>'+script)
with open(sys.argv[1],'x') as dest:
    dest.write(html)
