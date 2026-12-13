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
window.checkDoe=(time,depth)=>{
  const scene=observe(advance(createWorld(0,1),Math.round((time-1)*1000)))
  const pixels=()=>context.getImageData(0,0,1920,1080).data
  control(depth,scene)
  const before=pixels()
  draw(depth,scene)
  const after=pixels()
  let count=0
  for(let i=0;i<after.length;i+=4){
    if(after[i]===before[i] && after[i+1]===before[i+1] && after[i+2]===before[i+2])continue
    const x=(i/4)%1920,y=Math.floor(i/7680)
    if(x<170 || x>440 || y<475 || y>565)throw Error('Outside wall gap '+[x,y])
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
    for t in [149,149.7,151.9,154,158,164,166.9,168]:
        count=page.evaluate('t=>checkDoe(t,2)',t)
        print(t,count,flush=True)
        assert (count>0)==(151<=t<=164)
        if len(sys.argv)>2:
            page.screenshot(path=str(Path(sys.argv[2])/f'doe-{t}.png'))
    for view in [0,1,3]:
        assert page.evaluate('v=>checkDoe(154,v)',view)==0
    browser.close()
