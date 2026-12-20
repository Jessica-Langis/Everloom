"""Compare two packaged builds in one clean browser. Run from the repository root.
python engine/landmark_review.py BEFORE.html index.html OUT_DIRECTORY
"""
import base64
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from functools import partial
from shutil import which, copyfile
from playwright.sync_api import sync_playwright

probe = """
{
  const drawPlate=renderer(canvas,await loadPaintings())
  const drawJourney=composeTrip(canvas,drawPlate)
  const index=id=>views.findIndex(v=>v.id===id)
  window.landmarkCapture=(view,mode)=>{
    const night=['night','vacant','remnant'].includes(mode)
    let w=advance(createWorld(0,45),night?11000000:3000000)
    const buildings=w.structures.buildings
    if(mode==='damage'||mode==='restored'){
      for(const id of ['valley.crossing','village.crossing','valley.mill','village.one','keep.tower']){
        for(const k of Object.values(buildings[id].components))k.condition=.31
      }
      if(mode==='restored')w=restoreProsperity(w)
    }
    if(mode==='vacant'){
      w.clocks.civilization.history.units.keep.occupancy=0
      for(const [id,b] of Object.entries(buildings))if(/^(keep|lists)\\./.test(id))b.occupied=false
    }
    if(mode==='remnant'){
      for(const id of ['valley.mill','valley.windmill']){
        const b=buildings[id]
        b.remnant=true
        b.occupied=false
        for(const k of Object.values(b.components))k.condition=.16
      }
      w=restoreProsperity(w)
    }
    const s=observe(w)
    s.borders=false
    const [from,to]=view.split('/').map(index)
    if(from<0||to<0)throw Error(view)
    if(to==null)drawPlate(from,s)
    else drawJourney({from,to,aligned:true,mix:mode==='entry'?.4:.5},s)
    if(canvas.width!==1920||canvas.height!==1080)throw Error('resolution')
    const g=canvas.getContext('2d')
    for(const x of [0,1919])for(const y of [0,1079])
      if(!g.getImageData(x,y,1,1).data.slice(0,3).some(Boolean))throw Error('blank edge')
    return canvas.toDataURL('image/jpeg',.93).split(',')[1]
  }
}
</script>
"""

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

def review(before, after, out):
    out.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory() as directory, ThreadingHTTPServer(
            ('127.0.0.1',0),partial(Quiet,directory=directory)) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        url=f'http://127.0.0.1:{server.server_port}/'
        browser=pw.chromium.launch(executable_path=which('chromium'))
        errors=[]
        for label,source in [('before',before),('after',after)]:
            prefix,marker,_=source.read_text().partition('start().catch(')
            assert marker
            name=label+'.html'
            Path(directory,name).write_text(prefix+probe)
            page=browser.new_page(viewport={'width':1920,'height':1080})
            page.on('pageerror',lambda error: errors.append(str(error)))
            page.goto(url+name)
            page.wait_for_function('!!window.landmarkCapture',timeout=30000)
            def capture(view,mode):
                data=page.evaluate('args=>landmarkCapture(...args)',[view,mode])
                path=out/f"{view.replace('/','-')}-{mode}-{label}.jpg"
                path.write_bytes(base64.b64decode(data))
            for view in ['overview','east','kingdom','tournament','tapestry','coast','homestead']:
                capture(view,'day')
                if view in ['east','kingdom','tournament']:
                    for mode in ['night','damage','restored','remnant']:
                        capture(view,mode)
                if view=='east':
                    capture(view,'vacant')
            for route in ['east/kingdom','kingdom/tournament','tapestry/coast','coast/homestead',
                          'grove/ancientSpring','coast/sunkenSanctuary']:
                capture(route,'entry' if route.startswith('coast/sunken') else 'mid')
            print(label,'captured',flush=True)
            page.close()
        copyfile(after,Path(directory,'index.html'))
        copyfile(after.with_name('sw.js'),Path(directory,'sw.js'))
        page=browser.new_page(viewport={'width':1920,'height':1080})
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.goto(url+'index.html')
        for key,view in [(None,'tapestry'),('5','east'),('6','kingdom')]:
            if key:
                page.keyboard.press(key)
            page.wait_for_selector(f'canvas[data-view={view}]',timeout=30000)
        if page.locator('nav').is_hidden():
            page.keyboard.press('m')
        page.click('#settings')
        page.click('#restore-prosperity')
        page.click('#confirm-prosperity')
        page.wait_for_selector('dialog',state='hidden')
        assert not errors,errors
        print('startup, navigation and restore passed')
        browser.close()
        server.shutdown()

if __name__=='__main__':
    review(*map(Path,sys.argv[1:]))
