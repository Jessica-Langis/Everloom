"""10B packaged architectural review. From the repository root:
   python engine/architecture_review.py REFERENCE_INDEX_HTML OUTPUT_DIRECTORY

Loads the reference package and the current index.html with the same isolated
renderer as history_review.py, draws nine synthetic conditions in the views that
show architecture and writes PNG pairs plus a per-state changed-pixel count.
No simulation, save or clock code is touched. Protected views must match exactly."""
import base64, json, statistics, sys
from pathlib import Path
from tempfile import NamedTemporaryFile
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright
import numpy as np
from PIL import Image
import io

reference, folder = map(Path, sys.argv[1:3])
folder.mkdir(exist_ok=True, parents=True)
VIEWS = {'tapestry': 0, 'coast': 1, 'homestead': 2, 'east': 4, 'kingdom': 5, 'tournament': 6, 'overview': 7}
PROTECTED = (3, 8, 9)
review = open(Path(__file__).with_name('history_review.py')).read().split('review = """')[1].split('"""')[0]
review = review.replace('canvas.toDataURL(n===3||n>=8?"image/png":"image/jpeg",.95)', 'canvas.toDataURL("image/png")')
# State 9 adds a neglected, unrepaired first-generation condition (stage 'neglected').
review = review.replace('[1,.68,.32,.18,.13,.45,.98,.91,.95][i]', '[1,.68,.32,.18,.13,.45,.98,.91,.95,.52][i]')
review = review.replace("'prosperity','prosperity'][i]", "'prosperity','prosperity','prosperity'][i]")
review = review.replace('i>=7?2:1', 'i>=7&&i<9?2:1')
shots = {}
with sync_playwright() as pw:
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(folder)))
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=which('chromium') or '/opt/pw-browsers/chromium', args=['--no-sandbox'])
    for tag, path in [('before', reference), ('after', Path('index.html'))]:
        html = path.read_text().split('start().catch(error=>')[0] + review + '</script></html>'
        page = browser.new_page()
        page.on('pageerror', lambda e: print('ERROR', e, flush=True))
        with NamedTemporaryFile(mode="w", suffix=".html", dir=folder) as local:
            local.write(html)
            local.flush()
            page.goto(f"http://127.0.0.1:{server.server_port}/{Path(local.name).name}", timeout=90000)
        page.wait_for_function('window.ready===true', timeout=30000)
        for state in range(10):
            page.evaluate('previewState', state)
            for name, v in list(VIEWS.items()) + [('protected%d' % p, p) for p in PROTECTED]:
                data = base64.b64decode(page.evaluate('frame', v))
                shots[(tag, state, name)] = data
                (folder / f'{tag}-{state}-{name}.png').write_bytes(data)
        if tag == 'after':
            times = page.evaluate('cost()')
            print('median ms/frame (six views)', round(statistics.median(times), 2))
        page.close()
    browser.close()
    server.shutdown()
report = {}
for (tag, state, name), data in shots.items():
    if tag != 'after':
        continue
    a = np.array(Image.open(io.BytesIO(data)).convert('RGB')).astype(int)
    b = np.array(Image.open(io.BytesIO(shots[('before', state, name)])).convert('RGB')).astype(int)
    report.setdefault(name, {})[state] = int((np.abs(a - b).sum(2) > 6).sum())
    if name.startswith('protected'):
        assert report[name][state] == 0, (state, name)
print(json.dumps(report))
