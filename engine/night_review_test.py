"""Capture a generated Night World review in a disposable browser, without startup."""
from pathlib import Path
from shutil import which
from base64 import b64decode
import sys
from playwright.sync_api import sync_playwright

source, out = map(Path, sys.argv[1:])
out.mkdir(exist_ok=True, parents=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(viewport=dict(width=1920, height=1080))
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*', lambda route: route.fulfill(path=str(source.resolve()), content_type='text/html'))
    page.goto('http://127.0.0.1:3017/night/', timeout=60000)
    page.get_by_text('Pause', exact=True).click()
    page.keyboard.press('m')
    capture = """async ([view,stop])=>{
      document.querySelectorAll('nav button')[view].click()
      const s=document.querySelector('select')
      s.selectedIndex=stop
      s.onchange()
      await new Promise(requestAnimationFrame)
      const c=document.querySelector('canvas')
      if(c.width!==1920 || c.height!==1080)throw Error('Unexpected canvas size')
      return [s.selectedOptions[0].text, c.toDataURL().split(',')[1]]
    }"""
    for view in range(4):
        events = {1:[10,11,12], 3:[13]}.get(view, [])
        for order, stop in enumerate([1,2,3,4,5,6,0,7,8,9]+events):
            name, data = page.evaluate(capture, [view,stop])
            (out/f'{view}-{order:02}-{name}.png').write_bytes(b64decode(data))
        print('Captured', view, flush=True)
    assert page.evaluate("""async ()=>{
      const seek=document.querySelector('input[type=range]')
      for(const [pos,time] of [[0,'08:00'],[9600,'00:00'],[14400,'08:00']]){
        seek.value=pos
        seek.oninput()
        await new Promise(requestAnimationFrame)
        if(!document.querySelector('nav output').textContent.startsWith(time))return false
      }
      return !(await indexedDB.databases()).length
    }""")
    assert not errors, errors
    browser.close()
