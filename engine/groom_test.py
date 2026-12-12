"""Check face-wash timing against the prior build and save a cadence sheet."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
import sys

probe="""
const art=await loadPaintings()
const draw=renderer(canvas,art)
const ctx=canvas.getContext('2d',{alpha:false})
const scene=observe(advance(createWorld(0,2),191000))
const visit=scene.hare
window.cadence=()=>{
  const board=plate(9*112,3*130)
  for(const [i,rate] of [1.2,1.25,1.3].entries()){
    for(let j=0;j<9;j++){
      const hare={...visit,tempo:visit.tempo*rate/1.25,elapsed:.72+j*.111}
      draw(2,{...scene,hare})
      board.drawImage(canvas,1142,743,112,130,j*112,i*130,112,130)
    }
  }
  document.body.replaceChildren(board.canvas)
  board.canvas.style='width:1008px;height:390px'
}
window.check=()=>{
  const found={}
  for(let block=0;block<100;block++)for(const a of hareLife.plan(2,block)){
    if(!a.kind||found[a.kind])continue
    const seconds=a.start+(a.end-a.start)*.42
    draw(2,{...scene,hare:hareLife.sample(2,seconds)})
    const pixels=new Uint32Array(ctx.getImageData(0,0,1920,1080).data.buffer)
    let hash=0
    for(const p of pixels)hash=Math.imul(hash,31)+p|0
    found[a.kind]=hash
  }
  return found
}
"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    results=[]
    for file in sys.argv[1:]:
        page=b.new_page(viewport=dict(width=1008,height=390))
        page.set_content(Path(file).read_text().split('start().catch(')[0]+probe+'</script>')
        page.wait_for_function('!!window.check')
        results.append(page.evaluate('check()'))
    assert len(results[-1])==10
    if len(results)==2:
        assert all(results[0][k]==v for k,v in results[1].items() if k!='groom')
        print('All nine non-grooming pose hashes agree')
    page.evaluate('cadence()')
    page.screenshot(path='/tmp/washes.png')
    b.close()
