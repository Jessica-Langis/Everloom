"""Check endpoint-only composition with frozen time in a packaged build."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
import sys

probe="""
loading.hidden=nav.hidden=true
const art=await loadPaintings()
const real=renderer(canvas,art)
const frameScene=Object.freeze(observe(advance(createWorld(0,2),165000)))
const painted=[]
const tripDraw=composeTrip(canvas,(index,s)=>{
  if(s!==frameScene)throw Error('World snapshot changed')
  painted.push(index)
  real(index,s)
})
const snap=()=>canvas.getContext('2d').getImageData(0,0,1920,1080).data
window.checkPair=(from,to)=>{
  const route=navigation()
  route.advance(15,from)
  tripDraw(from,frameScene)
  painted.length=0
  for(let i=0;i<10;i++){
    const f=route.advance(.23,to)
    tripDraw(f,frameScene)
    if(painted.some(v=>v!==from&&v!==to))throw Error('Unexpected stop')
    const pixels=snap()
    const near=views[from].scale>views[to].scale?from:to
    const blend=near===to?f.mix:1-f.mix
    if(f.aligned && blend>=.9){
      if(painted.length!==1 || painted[0]!==near)throw Error('Hidden layer painted')
      real(near,frameScene)
      if(snap().some((p,i)=>p!==pixels[i]))throw Error('Opaque endpoint differs')
    }else{
      // The incoming layer is skipped while its fade is still zero; the wide layer is always drawn.
      const wide=f.aligned?(near===to?from:to):from,incoming=wide===from?to:from
      if(!painted.includes(wide))throw Error('Missing underlying layer '+JSON.stringify({from,to,painted,wide,blend}))
      if(blend>.4 && !painted.includes(incoming))throw Error('Missing layer')
    }
    painted.length=0
    for(const at of [0,1919,1920*1079,1920*1080-1]){
      if(pixels[4*at]+pixels[4*at+1]+pixels[4*at+2]===0)throw Error('Blank corner')
    }
  }
  tripDraw(route.advance(15,to),frameScene)
  const final=snap()
  real(to,frameScene)
  if(snap().some((p,i)=>p!==final[i]))throw Error('Arrival differs from settled destination')
}
window.redirect=()=>{
  const route=navigation()
  tripDraw(route.advance(1.55,2),frameScene)
  const prior=snap()
  tripDraw(route.advance(0,1),frameScene)
  if(snap().some((p,i)=>p!==prior[i]))throw Error('Cut on interruption')
  tripDraw(route.advance(2,1),frameScene)
}
window.pose=u=>tripDraw({from:0,to:2,aligned:true,mix:u},frameScene)
"""

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(viewport=dict(width=1920,height=1080))
    p.on('pageerror',lambda e:print(str(e)))
    html=Path(sys.argv[1] if len(sys.argv)>1 else 'index.html').read_text()
    p.set_content(html.split('start().catch(')[0]+probe+'</script></html>')
    p.wait_for_function('!!window.pose')
    for a in range(4):
        for z in range(4):
            if a!=z:
                p.evaluate('([a,z])=>checkPair(a,z)',[a,z])
    p.evaluate('redirect()')
    for n in [0,25,50,75,100]:
        p.evaluate('u=>pose(u)',n/100)
        p.screenshot(path=f'/tmp/jump-{n}.png')
    b.close()
    print('All twelve directed pairs, exact arrivals and interruption continuity passed')
