"""Check the packaged doe against the identical scene with its atlas hidden."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

probe = """
loading.hidden=nav.hidden=true
const art=await loadPaintings()
const draw=renderer(canvas,art)
const context=canvas.getContext('2d')
const blank=document.createElement('canvas')
blank.width=art.doe.width
blank.height=art.doe.height
const control=renderer(canvas,{...art,doe:blank})
window.checkDoe=(time,depth,seed=1)=>{
  const scene=observe(advance(createWorld(0,seed),Math.round((time-seed)*1000)))
  const pixels=()=>context.getImageData(0,0,1920,1080).data
  control(depth,scene)
  const before=pixels()
  draw(depth,scene)
  const after=pixels()
  let count=0
  for(let i=0;i<after.length;i+=4){
    if(after[i]===before[i] && after[i+1]===before[i+1] && after[i+2]===before[i+2])continue
    const x=(i/4)%1920,y=Math.floor(i/7680)
    if(x>690 || y<515 || y>880)throw Error('Outside oak route '+[x,y])
    count++
  }
  return count
}
</script>
"""
html=Path(sys.argv[1] if len(sys.argv)>1 else 'index.html').read_text()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(viewport=dict(width=1920,height=1080))
    page.on('pageerror',lambda error: print(error,flush=True))
    page.set_content(html.split('start().catch(')[0]+probe)
    page.wait_for_function('!!window.checkDoe')
    for seed,t,visible in [(1,120,False),(1,125,True),(1,129,True),(1,133.8,True),(1,136,True),(1,139.9,False),(1,141,False),(3,85,True),(8,122.2,True),(8,130,True),(8,143,True)]:
        count=page.evaluate('([t,s])=>checkDoe(t,2,s)',[t,seed])
        print(t,count,flush=True)
        assert (count>0)==visible
        if len(sys.argv)>2:
            page.screenshot(path=str(Path(sys.argv[2])/f'doe-{t}.png'))
    for view in [0,1,3]:
        assert page.evaluate('v=>checkDoe(129,v)',view)==0
    browser.close()
