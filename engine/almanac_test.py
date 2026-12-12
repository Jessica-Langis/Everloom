"""Check a standalone seasonal preview, blocking all storage and other requests."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
import sys

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(viewport={'width':1050,'height':820})
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.add_init_script("""for(const name of ['indexedDB','localStorage']){
      Object.defineProperty(window,name,{get(){throw Error('Preview used storage')}})
    }""")
    page.route('**/*', lambda r:r.fulfill(path=str(Path(sys.argv[1]).resolve()),
               content_type='text/html') if r.request.resource_type=='document' else r.abort())
    page.goto('http://127.0.0.1:3017/almanac.html')
    page.wait_for_function("document.querySelector('output').textContent.includes('DAY')",timeout=8000)
    frames=set()
    for day in [4,8,17,24]:
        page.click(f'[data-day="{day}"]')
        page.wait_for_timeout(250)
        assert page.locator('input').input_value()==str(day)
        frame=page.locator('canvas').screenshot(path=f'/tmp/season-{day}.png')
        frames.add(frame)
    assert len(frames)==4
    page.click('[data-depth="2"]')
    page.wait_for_timeout(250)
    assert page.locator("input").input_value()=="24"
    assert page.locator("canvas").screenshot() not in frames
    page.click('[data-depth="1"]')
    page.click('#play')
    page.wait_for_function("document.querySelector('input').valueAsNumber>24")
    assert not errors,errors
    # Freeze weather and wildlife while comparing the same coastal regions.
    page.add_init_script("""const raf=window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame=callback=>raf(()=>callback(1000))""")
    page.reload()
    page.wait_for_function("document.querySelector('output').textContent.includes('DAY')")
    for day in [8,4,17,24]:
        page.click(f'[data-day="{day}"]')
        page.wait_for_function(f"document.querySelector('input').valueAsNumber==={day}")
        samples=page.evaluate("""()=>{
          const ctx=document.querySelector('canvas').getContext('2d')
          return [[40,300],[450,470],[1150,660],[850,460],[1100,940]].map(
            ([x,y])=>Array.from(ctx.getImageData(x,y,40,40).data))
        }""")
        if day==8:
            summer=samples
        else:
            assert samples[:3]==summer[:3],day
            assert all(a!=b for a,b in zip(samples[3:],summer[3:])),day
    for depth in range(3):
        page.click(f'[data-depth="{depth}"]')
        frames=[]
        for age in [0,1,7,0]:
            page.click(f'[data-age="{age}"]')
            page.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))")
            assert page.locator("input").input_value()=="24"
            frames.append(page.evaluate("""()=>{
              const ctx=document.querySelector('canvas').getContext('2d')
              const data=ctx.getImageData(0,0,1920,1080).data
              let hash=0
              for(const byte of data) hash=Math.imul(hash,31)+byte|0
              return hash
            }"""))
        assert len(set(frames[:3]))==3 and frames[0]==frames[-1],(depth,frames)
    assert not errors,errors
    browser.close()
    print('Four seasons, hold, resume and storage isolation passed')
