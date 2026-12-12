"""Bundle this study's local modules and PNGs for a file:// PC review."""
from base64 import b64encode
from pathlib import Path
import json
import sys
import subprocess

root = Path(__file__).resolve().parent
def encode(path):
    if '--compact' in sys.argv[2:]:
        data = subprocess.check_output(['ffmpeg','-v','error','-i',str(path),
            '-c:v','libwebp','-quality','77','-f','webp','pipe:1'])
        return 'data:image/webp;base64,' + b64encode(data).decode()
    return 'data:image/png;base64,' + b64encode(path.read_bytes()).decode()


images = {p.stem:encode(p) for p in sorted((root/'art').glob('*.png'))}
gallery = '--gallery' in sys.argv[2:]
if gallery:
    images['fold'] = encode(root.parent/'gallery/fold.png')
script = 'const embedded = '+json.dumps(images)+'\n'
for module in ['layers','hare','pacing','weather','paint','scene']:
    source = (root/(module+'.js')).read_text()
    source = source.replace("new URL('./art/' + name + '.png', import.meta.url)",'embedded[name]')
    script += '\n'.join(line.removeprefix('export ') for line in source.splitlines()
                       if not line.startswith('import '))+'\n'
if gallery:
    module = (root.parent/'gallery/gallery.js').read_text().removeprefix('export ')
    script = script.replace("const {startGallery}=await import('../gallery/gallery.js')",module)
    script = script.replace("new URL('../gallery/fold.png',import.meta.url)",'embedded.fold')
elif '--pc-check' in sys.argv[2:]:
    script += (root/'pc-check.js').read_text()
template = root.parent/'gallery' if gallery else root
src = '../study/scene.js' if gallery else 'scene.js'
html = (template/'index.html').read_text().replace(f'src="{src}">','>'+script)
with open(sys.argv[1],'x') as dest:
    dest.write(html)
