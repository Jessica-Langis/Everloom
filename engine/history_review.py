"""Offline packaged history review. Run from repo root with 9E HTML and output dir."""
import base64, hashlib, json, statistics, sys
from pathlib import Path
from tempfile import NamedTemporaryFile
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright

reference, folder = map(Path, sys.argv[1:])
folder.mkdir(exist_ok=True, parents=True)
def assets(path):
    return json.loads(path.read_text().split('const embedded = ')[1].split('\n')[0])
before, after = assets(reference), assets(Path('index.html'))
assert all(after[k] == v for k,v in before.items())
assert after.keys()-before.keys() == {'historyArt'}
assert base64.b64decode(after['historyArt'].split(',')[1]) == Path('art/history/history.webp').read_bytes()
assert hashlib.sha256(Path('index.html').read_bytes()).hexdigest() in Path('sw.js').read_text()
print(len(before),'unchanged images',Path('index.html').stat().st_size-reference.stat().st_size,'additional bytes')
# Isolate the same renderer without the live clock or user storage.
review = """
const reviewArt=await loadPaintings()
canvas.width=1920
canvas.height=1080
const drawReview=renderer(canvas,reviewArt)
const snapshot=advance(createWorld(0,17),2383000)
const sc=observe(snapshot)
sc.buildings=snapshot.structures.buildings
sc.settlements=snapshot.clocks.civilization.history.units
sc.borders=false
const reviewCheckpoint=structuredClone({buildings:sc.buildings,settlements:sc.settlements,life:sc.life,eras:sc.eras})
window.previewState=(i)=>{
  Object.assign(sc,structuredClone(reviewCheckpoint))
  for(const [id,b] of Object.entries(sc.buildings)){
    b.remnant=i===8&&['fold.mill','valley.mill','keep.curtain','lists.gallery','lists.fence','valley.windmill'].includes(id)
    b.occupied=!b.remnant&&i!==3&&i!==4
    for(const c of Object.values(b.components)){
      c.condition=[1,.68,.32,.18,.13,.45,.98,.91,.95][i]
      c.work=i===5?{kind:'repair'}:null
      c.repairs=i===6?1:0
    }
  }
  for(const u of Object.values(sc.settlements))u.generation=i>=7?2:1
  for(const l of Object.values(sc.life))Object.assign(l,{
    era:['prosperity','prosperity','raid','abandonment','rediscovery','restoration','renaissance','prosperity','prosperity'][i],
    attendance:i===3||i===4?0:1,closed:i===2,departing:i===2?.7:0,reclaim:i===3?.35:i===4?.68:i===5?.22:0})
  for(const [district,l] of Object.entries(sc.life))sc.eras[district]=l.era
}
window.frame=(n)=>{drawReview(n,sc,true);return canvas.toDataURL(n===3||n>=8?"image/png":"image/jpeg",.95).split(',')[1]}
window.cost=()=>{
  const times=[]
  for(let i=0;i<12;i++){
    const a=performance.now()
    for(const v of [0,1,4,5,6,7])drawReview(v,sc,true)
    canvas.getContext('2d').getImageData(0,0,1,1)
    times.push((performance.now()-a)/6)
  }
  return times.slice(2)
}
window.ready=true
"""
with sync_playwright() as pw:
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(folder)))
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=which('chromium'))
    for path in [reference,Path('index.html')]:
        html=path.read_text().split('start().catch(error=>')[0]+review+'</script></html>'
        page=browser.new_page()
        page.on('pageerror',lambda e:print('ERROR',e,flush=True))
        with NamedTemporaryFile(mode="w",suffix=".html",dir=folder) as local:
            local.write(html)
            local.flush()
            page.goto(f"http://127.0.0.1:{server.server_port}/{Path(local.name).name}",timeout=90000)
        page.wait_for_function('window.ready===true',timeout=20000)
        for state in (0,2,5):
            page.evaluate('previewState',state)
            times=page.evaluate('cost()')
            print(path,state,round(statistics.median(times),2),'median ms/frame',flush=True)
        if path!=reference:
            protected={}
            for i in range(9):
                page.evaluate('previewState',i)
                for v in range(10):
                    data=base64.b64decode(page.evaluate('frame',v))
                    if v in (3,8,9):
                        assert protected.setdefault(v,data)==data, (i,v)
                    else:
                        (folder/f'{i}-{v}.jpg').write_bytes(data)
            print('90 frames, protected pixel checks passed')
        page.close()
    browser.close()
    server.shutdown()
