"""Run the packaged app on a disposable subpath in a fresh browser profile."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path
from threading import Thread
from tempfile import TemporaryDirectory
from shutil import which, copytree
from playwright.sync_api import sync_playwright
import hashlib
import json
import sys


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def store(page, key, value=None):
    return page.evaluate("""async ([key,value])=>{
      const db=await new Promise(resolve=>{
        const request=indexedDB.open('everloom.world')
        request.onsuccess=()=>resolve(request.result)
      })
      const tx=db.transaction('history','readwrite')
      const table=tx.objectStore('history')
      if(value!==null) table.put(value,key)
      const data=table.get(key)
      await new Promise(resolve=>tx.oncomplete=resolve)
      db.close()
      return data.result
    }""", [key,value])


def ready(page):
    page.wait_for_selector('canvas[data-view=tapestry]',timeout=15000)
    page.wait_for_function("async () => (await navigator.serviceWorker.ready).active?.state === 'activated'",timeout=8000)


def exercise(browser, url, site):
    context=browser.new_context(viewport=dict(width=1280,height=720))
    errors=[]
    context.on('weberror',lambda error:errors.append(str(error.error)))
    page=context.new_page()
    page.goto(url)
    ready(page)
    first=json.loads(store(page,'current'))
    # Exercise migration through the production transaction with a real v1 record.
    old={key:first[key] for key in ('seed','age','through')}
    old.update(version=1,age=10*86400000)
    store(page,'current',json.dumps(old))
    page.reload()
    ready(page)
    migrated=json.loads(store(page,'current'))
    assert migrated['version']==3 and migrated['speed']==4 and migrated['age']>=old['age']
    assert migrated['structures']['buildings']['fold.cottage']['components']['roof']['condition']<=.4
    # 10G.5: one world speed in the primary controls; no era, border, framing,
    # observation-style, chronicle or preview controls in the public interface.
    for gone in ('#border','#angle','#style','#chronicle','#caption','#architecture','#environment'):
        assert page.locator(gone).count()==0, gone
    assert page.locator('#preview').is_hidden()
    assert page.locator('nav select:visible').count()==2  # Speed and Lighting (10G.12)
    page.select_option('#speed','16')
    page.wait_for_function("document.querySelector('#speed').value==='16'")
    page.click('canvas')
    assert page.locator('nav').is_hidden()
    second=context.new_page()
    second.goto(url)
    ready(second)
    assert json.loads(store(second,'current'))['seed']==first['seed']
    assert second.input_value('#speed')=='16'
    frozen=json.loads(store(second,'current'))['structures']
    second.close()
    page.wait_for_function("!!navigator.serviceWorker.controller")
    page.keyboard.press('ArrowRight')
    page.wait_for_selector('canvas[data-view=coast]')
    page.keyboard.press('ArrowRight')
    page.wait_for_selector('canvas[data-view=homestead]')
    assert page.locator('#auto').get_attribute('aria-pressed')=='false'
    page.keyboard.press('4')
    page.wait_for_selector('canvas[data-view=grove]')
    page.keyboard.press('1')
    page.wait_for_selector('canvas[data-view=tapestry]')
    page.keyboard.press('a')
    assert page.locator('#auto').get_attribute('aria-pressed')=='true'
    print('Shared world, manual controls and observer resume passed')

    context.set_offline(True)
    page.add_init_script('const realNow=Date.now; Date.now=()=>realNow()+12*86400000')
    page.reload()
    ready(page)
    advanced=json.loads(store(page,'current'))
    assert advanced['age']>=12*86400000 and advanced['seed']==first['seed']
    assert advanced['structures']==frozen
    assert advanced['clocks']['environment']['elapsed']>=old['age']+12*86400000*4
    print('Legacy migration, compact history controls and independent offline rates passed')
    # Saving a copy lives in the Settings group.
    page.click('#settings')
    with page.expect_download() as download:
        page.click('#export')
    saved=json.loads(download.value.path().read_text())
    assert saved['age']>=advanced['age'] and saved['seed']==first['seed']
    store(page,'current','corrupt')
    page.reload()
    ready(page)
    assert 'Recovered' in page.locator('output').text_content()
    assert json.loads(store(page,'current'))['seed']==first['seed']
    print('Offline reload, 12-day absence, export and backup recovery passed')

    # Load a copy: a bad file changes nothing; a good one replaces the world.
    def choose(payload):
        page.click('canvas') if page.locator('nav').is_hidden() else None
        if page.locator('#preferences').is_hidden():
            page.click('#settings')
        with page.expect_file_chooser() as chooser:
            page.click('#import')
        chooser.value.set_files(files=[dict(name='copy.json',mimeType='application/json',buffer=payload.encode())])
        page.wait_for_selector('#load[open]')

    choose('{"version":99}')
    assert page.locator('#confirm-load').is_disabled()
    assert 'newer' in page.locator('#load-error').text_content()
    page.click('#cancel-load')
    choose('not a world')
    assert page.locator('#confirm-load').is_disabled()
    page.click('#cancel-load')
    other=dict(saved,seed=(saved['seed']+1)%2**32)
    other.pop('structures')
    choose(json.dumps(other))
    assert page.locator('#confirm-load').is_disabled()  # no structures: damaged
    page.click('#cancel-load')
    choose(json.dumps(saved))
    with page.expect_navigation():
        page.click('#confirm-load')
    ready(page)
    assert json.loads(store(page,'current'))['seed']==saved['seed']
    assert json.loads(store(page,'preimport'))['seed']==first['seed']

    # One failed frame must not stop the animation.
    page.evaluate("""()=>{const P=CanvasRenderingContext2D.prototype,old=P.drawImage;let n=0
      P.drawImage=function(...a){if(!n++)throw Error('injected frame failure');return old.apply(this,a)}}""")
    page.wait_for_timeout(1000)
    look="document.querySelector('canvas').toDataURL()"
    before=page.evaluate(look)
    page.wait_for_timeout(2000)
    assert page.evaluate(look)!=before and page.locator('#loading').is_hidden()
    print('Saved copy loaded, bad copies refused, painting survived a failed frame')

    context.set_offline(False)
    # Serve a mismatched worker first, then a complete new build.
    worker=site/'sw.js'
    html=site/'index.html'
    original=worker.read_text()
    digest=hashlib.sha256(html.read_bytes()).hexdigest()
    worker.write_text(original.replace(digest,'0'*64))
    update="""async()=>{
      const registration=await navigator.serviceWorker.ready
      await registration.update()
      const w=registration.installing || registration.waiting
      if(!w)return 'no worker'
      return await new Promise(resolve=>{
        function check(){if(['installed','redundant'].includes(w.state))resolve(w.state)}
        w.onstatechange=check
        check()
      })
    }"""
    rejected=page.evaluate(update)
    assert rejected=='redundant', rejected
    # Verify the previous cache in isolation. An online reload also triggers
    # installed.update(), which can coalesce with the next explicit update.
    context.set_offline(True)
    page.reload()
    ready(page)
    assert page.locator('html').get_attribute('data-revision') is None
    context.set_offline(False)
    html.write_bytes(html.read_bytes().replace(b'<html lang="en"',b'<html lang="en" data-revision="2"'))
    worker.write_text(original.replace(digest,hashlib.sha256(html.read_bytes()).hexdigest()))
    staged=page.evaluate(update)
    assert staged=='installed', staged
    assert page.locator('html').get_attribute('data-revision') is None
    page.close()
    # The waiting worker takes over only once no controlled tab remains, and the
    # browser retires a closed tab asynchronously. Opening the app before that
    # point is correctly served by the old worker (the former intermittent
    # failure). Observe activation from a page outside the worker's scope.
    probe=context.new_page()
    probe.goto(url.rsplit('/Everloom/',1)[0]+'/')
    probe.wait_for_function("""async()=>{
      const r=await navigator.serviceWorker.getRegistration('/Everloom/')
      return !!r&&!r.waiting&&!r.installing&&!!r.active
    }""",timeout=10000)
    probe.close()
    page=context.new_page()
    page.goto(url)
    ready(page)
    assert page.locator('html').get_attribute('data-revision')=='2'
    assert json.loads(store(page,'current'))['seed']==first['seed']
    print('Rejected mismatched update, activated complete replacement and retained world')

    future='{"version":99}'
    store(page,'current',future)
    page.reload()
    ready(page)
    assert 'Newer save protected' in page.locator('output').text_content()
    assert store(page,'current')==future
    assert not errors,errors
    print('Future save protected, no uncaught browser errors')
    context.close()


with TemporaryDirectory() as tmp, sync_playwright() as pw:
    site=copytree(Path(sys.argv[1]), Path(tmp)/'Everloom')
    with ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=tmp)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium'))
        exercise(browser,'http://127.0.0.1:'+str(server.server_port)+'/Everloom/',site)
        browser.close()
        server.shutdown()
