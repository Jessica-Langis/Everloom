import base64,sys
from pathlib import Path
from tempfile import TemporaryDirectory
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
probe="""
{
  const drawPlate=renderer(canvas,await loadPaintings())
  const index=id=>views.findIndex(v=>v.id===id)
  window.cap=async(view,ms)=>{
    const w=advance(createWorld(0,45),ms)
    const s=observe(w); s.borders=false
    for(let i=0;i<24;i++){drawPlate(index(view),s);await new Promise(r=>setTimeout(r,250))}
    drawPlate(index(view),s)
    return canvas.toDataURL('image/jpeg',.9).split(',')[1]
  }
}
</script>
"""
class Q(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
src=Path('/tmp/claude-0/s/462862681984/scratchpad/site/index.html')
out=Path('/tmp/claude-0/s/462862681984/scratchpad/seas2')
days={10:868500000,19:1646100000,21:1818900000}
views=['tapestry','coast','homestead','grove','overview','east','kingdom','tournament']
with TemporaryDirectory() as d, ThreadingHTTPServer(('127.0.0.1',0),partial(Q,directory=d)) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever,daemon=True).start()
    prefix,m,_=src.read_text().partition('start().catch(')
    assert m
    Path(d,'p.html').write_text(prefix+probe)
    b=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1920,'height':1080})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/p.html')
    pg.wait_for_function('!!window.cap',timeout=60000)
    for day,ms in days.items():
        for v in views:
            data=pg.evaluate('a=>cap(...a)',[v,ms])
            (out/f'd{day}-{v}.jpg').write_bytes(base64.b64decode(data))
    print('errors',errs)
    b.close()
