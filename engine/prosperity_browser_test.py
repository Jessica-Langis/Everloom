"""Run against a directory containing the packaged index.html and sw.js."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
import json
import sys

from playwright.sync_api import sync_playwright


def record(page, key, value=None):
    return page.evaluate("""async ([key,value])=>{
      const db=await new Promise(resolve=>{
        const req=indexedDB.open('everloom.world')
        req.onsuccess=()=>resolve(req.result)
      })
      const tx=db.transaction('history','readwrite')
      const table=tx.objectStore('history')
      if(value!==null)table.put(value,key)
      const read=table.get(key)
      await new Promise(resolve=>tx.oncomplete=resolve)
      db.close()
      return read.result
    }""", [key,value])


def exercise(browser, url):
    page=browser.new_page(viewport={'width':1280,'height':720},has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    # Hold the date still for exact state comparisons and inject faults only
    # into the transaction writing the restore point, never ordinary autosaves.
    page.add_init_script("""
      Date.now=()=>1800000000000
      const put=IDBObjectStore.prototype.put
      IDBObjectStore.prototype.put=function(value,key){
        if(key==='preprosperity'){
          this.transaction.restoring=true
          if(window.fault==='backup')value='invalid'
        }
        if(this.transaction.restoring&&key==='current'&&window.fault==='save'){
          const req=put.call(this,value,key)
          req.onsuccess=()=>this.transaction.abort()
          return req
        }
        return put.call(this,value,key)
      }
    """)
    page.goto(url)
    page.wait_for_selector('canvas[data-view=tapestry]')
    world=json.loads(record(page,'current'))
    world['speed']=8
    world['clocks']['calendar']['marks']=[[0,0,2]]
    for unit in world['clocks']['civilization']['history']['units'].values():
        unit.update(era='abandonment',occupancy=0,upkeep=0,progress=0)
        unit['chronicle'].append(dict(era='abandonment',at=0,generation=1,cause='fixture'))
    for building in world['structures']['buildings'].values():
        building.update(occupied=False,resources=0)
    world['structures']['buildings']['fold.mill']['components']['wheel']['condition']=.3
    record(page,'current',json.dumps(world))
    for key in ['premigration','premigration-2']:
        record(page,key,'protected')
    page.reload()
    page.wait_for_selector('canvas[data-view=tapestry]')
    page.keyboard.press('2')
    page.wait_for_selector('canvas[data-view=coast]')
    before=record(page,'current')
    if page.locator('nav').is_hidden():
        page.tap('canvas')
    page.tap('#settings')
    action=page.locator('#preferences #restore-prosperity')
    action.tap()
    assert page.get_by_role('dialog',name='Restore the kingdom to prosperity?').is_visible()
    assert page.locator('#cancel-prosperity').evaluate('b=>b===document.activeElement')
    page.keyboard.press('ArrowRight')
    page.keyboard.press('Escape')
    page.wait_for_selector('dialog',state='hidden')
    action.click()
    page.click('#cancel-prosperity')
    assert record(page,'current')==before and record(page,'preprosperity') is None
    action.press('Enter')
    for fault in ['backup','save']:
        page.evaluate('fault=>window.fault=fault',fault)
        page.click('#confirm-prosperity')
        page.wait_for_selector('#restore-error')
        assert record(page,'current')==before and record(page,'preprosperity') is None
    page.evaluate('window.fault=null')
    page.locator('#confirm-prosperity').press('Enter')
    page.wait_for_selector('dialog',state='hidden')
    assert page.locator('canvas').get_attribute('data-view')=='coast'
    assert page.input_value('#speed')=='8'
    assert record(page,'preprosperity')==before
    restored=record(page,'current')
    saved=json.loads(restored)
    assert all(u['era']=='prosperity' for u in saved['clocks']['civilization']['history']['units'].values())
    assert saved['structures']['buildings']['fold.mill']['components']['wheel']['condition']==1
    page.reload()
    page.wait_for_selector('canvas[data-view=tapestry]')
    assert record(page,'current')==restored
    assert record(page,'preprosperity')==before
    for key in ['premigration','premigration-2']:
        assert record(page,key)=='protected'
    # Exercise recovery from the retained snapshot using normal startup.
    record(page,'backup',record(page,'preprosperity'))
    record(page,'current','corrupt')
    page.reload()
    page.wait_for_selector('canvas[data-view=tapestry]')
    assert record(page,'current')==before
    assert not errors,errors
    print('Cancel, rollback, restore, reload and backup recovery passed')


if __name__=='__main__':
    handler=partial(SimpleHTTPRequestHandler,directory=Path(sys.argv[1]).resolve())
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium'))
        exercise(browser,f'http://127.0.0.1:{server.server_port}/')
        browser.close()
        server.shutdown()
