"""Observe the unmodified root build in a disposable browser. Times in seconds."""
import argparse
import hashlib
import json
import subprocess
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import copyfile, which
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def snapshot(page):
    return page.evaluate("""async ()=>{
      const db=await new Promise((resolve,reject)=>{
        const req=indexedDB.open('everloom.world')
        req.onsuccess=()=>resolve(req.result)
        req.onerror=()=>reject(req.error)
      })
      const saved=await new Promise((resolve,reject)=>{
        const req=db.transaction('history').objectStore('history').get('current')
        req.onsuccess=()=>resolve(JSON.parse(req.result||'null'))
        req.onerror=()=>reject(req.error)
      })
      db.close()
      return {view:document.querySelector('canvas').dataset.view,
        saved, caches:await caches.keys(), heap:performance.memory?.usedJSHeapSize}
    }""")


def run(browser,url,duration):
    context=browser.new_context(viewport=dict(width=1920,height=1080))
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('crash',lambda _:errors.append('renderer crashed'))
    page.goto(url)
    page.wait_for_function("async () => (await navigator.serviceWorker.ready).active?.state === 'activated'")
    # A deliberate hold is healthy while frames keep arriving.
    page.evaluate("""()=>{
      window.lastFrame=performance.now()
      window.maxFrameGap=0
      new MutationObserver(()=>{
        const now=performance.now()
        window.maxFrameGap=Math.max(maxFrameGap,now-lastFrame)
        window.lastFrame=now
      }).observe(
        document.querySelector('canvas'),{attributes:true,attributeFilter:['data-view']})
    }""")
    start=changed=checkpoint=time.monotonic()
    view=world=None
    seen=set()
    baseline=snapshot(page)['caches']
    assert len(baseline)==1
    while True:
        sample=snapshot(page)
        now=time.monotonic()
        assert not errors,errors
        assert sample['caches']==baseline
        saved=sample['saved']
        if saved:
            if world:
                assert saved['seed']==world['seed'] and saved['age']>=world['age']
            if not world or saved['age']>world['age']:
                checkpoint=now
            world=saved
        assert now-checkpoint<50,'checkpoint stalled'
        if sample['view']!=view:
            changed=now
            view=sample['view']
            seen.add(view)
        longest=page.evaluate("Math.max(maxFrameGap,performance.now()-lastFrame)")
        assert longest<5000,'renderer stalled'
        if view=='transition':
            assert now-changed<20,'transition stalled'
        print(json.dumps(dict(seconds=round(now-start,1),view=view,heap=sample['heap'],
                              maxGapMs=round(longest,1),age=saved and saved['age'])),flush=True)
        if now-start>=duration:
            break
        page.wait_for_timeout(2000)
    assert world and seen.intersection({'coast','tapestry','homestead','grove'}),seen
    context.set_offline(True)
    assert page.reload().from_service_worker
    page.wait_for_selector('canvas[data-view=tapestry]')
    restored=snapshot(page)['saved']
    assert restored['seed']==world['seed'] and restored['age']>=world['age']
    assert not errors,errors
    print('Offline recovery passed. Observed',sorted(seen))
    context.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--seconds',type=int,default=70)
    args=parser.parse_args()
    root=Path(__file__).resolve().parents[1]
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        site=Path(tmp)/'Everloom'
        site.mkdir()
        for name in ['index.html','sw.js']:
            copyfile(root/name,site/name)
        with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=tmp)) as server:
            Thread(target=server.serve_forever,daemon=True).start()
            browser=pw.chromium.launch(executable_path=which('chromium'))
            print(browser.version,subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip(),
                  hashlib.sha256((site/'index.html').read_bytes()).hexdigest())
            run(browser,f'http://127.0.0.1:{server.server_port}/Everloom/',args.seconds)
            browser.close()
            server.shutdown()
