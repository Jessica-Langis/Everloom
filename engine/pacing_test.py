"""Short frame interval sample, never a substitute for target PC testing."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
import sys

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    for name in sys.argv[1:] or ['index.html']:
        p=browser.new_page(viewport=dict(width=1920,height=1080))
        p.set_content(Path(name).read_text().split('start().catch(')[0]+"""
          loading.hidden=nav.hidden=true
          const draw=renderer(canvas,await loadPaintings())
          window.sample=async depth=>{
            const timings=[]
            let start,last
            for(let i=0;i<150;i++){
              const now=await new Promise(resolve=>requestAnimationFrame(resolve))
              if(i===0)start=now
              if(i>=30)timings.push(now-last)
              const world=advance(createWorld(0,2),Math.floor(165000+now-start))
              draw(depth,observe(world))
              last=now
            }
            timings.sort((a,b)=>a-b)
            return [timings[59],timings[113],timings.at(-1)].map(n=>n.toFixed(1))
          }</script>""")
        p.wait_for_function('!!window.sample')
        for depth in [0,1,2,3]:
            print(browser.version,name,depth,p.evaluate('d=>sample(d)',depth),flush=True)
        p.close()
    browser.close()
