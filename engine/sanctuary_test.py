"""Run from repo root after building index.html. Exercise the actual packaged renderer."""
import json
from pathlib import Path
from shutil import which
from PIL import Image
from playwright.sync_api import sync_playwright

atlas = Image.open('art/depths/reef.webp').getchannel('A')
cells = json.loads(Path('engine/reef.mjs').read_text().split('=',1)[1])
for name,(x,y,w,h,*_) in cells.items():
    tile = atlas.crop((x,y,x+w,y+h))
    a,b,c,d = tile.getbbox()
    assert a and b and c<w and d<h and tile.getextrema()[1]>128, name

probe = """
{
const art=await loadPaintings(),draw=renderer(canvas,art),trip=composeTrip(canvas,draw)
const ocean=views.findIndex(v=>v.id==='sunkenSanctuary'),shore=views.findIndex(v=>v.id==='coast')
const base=observe(advance(createWorld(0,45),3000000)),scene=relight(base,12)
const g=canvas.getContext('2d'),sample=()=>g.getImageData(800,120,128,128).data
const pixels=()=>sample().reduce((sum,n,i)=>sum+(i%4===3?0:n),0)
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const order=[],ctx=CanvasRenderingContext2D.prototype,real=ctx.drawImage
ctx.drawImage=function(img,...args){
  if(img===art.turtle)order.push('turtle')
  if(img===art.reefAtlas&&args[0]===reefCells.broad[0]&&args[1]===reefCells.broad[1])order.push('kelp')
  return real.call(this,img,...args)
}
draw(ocean,scene)
check(order.includes('turtle')&&order.indexOf('kelp')>order.lastIndexOf('turtle'),'occlusion')
ctx.drawImage=real
const noon=pixels()
draw(ocean,relight(base,18.1))
const dusk=pixels()
draw(ocean,relight(base,0))
check(noon>dusk&&dusk>pixels()&&pixels()>noon*.25,'lighting')
for(const [from,to] of [[ocean,shore],[shore,ocean]]){
  trip({from,to,aligned:true,mix:.55},scene)
  trip({from,to,aligned:true,mix:1},scene)
  const endpoint=sample()
  draw(to,scene)
  check(sample().every((v,i)=>v===endpoint[i]),'arrival')
}
let canvases=0
const create=document.createElement.bind(document)
document.createElement=(tag,...rest)=>{
  if(tag==='canvas')canvases++
  return create(tag,...rest)
}
window.batch=(start)=>{
  const times=[]
  for(let i=start;i<start+100;i++){
    scene.seconds=base.seconds+i*.5
    const t=performance.now()
    draw(ocean,scene)
    g.getImageData(950,540,1,1)
    times.push(performance.now()-t)
  }
  times.sort((a,b)=>a-b)
  return [times[50],times[95],canvases]
}
}
</script>"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page()
    page.on('pageerror',lambda e: print(e,flush=True))
    page.set_content(Path('index.html').read_text().split('start().catch(')[0]+probe,timeout=90000)
    page.wait_for_function('!!window.batch',timeout=90000)
    session=page.context.new_cdp_session(page)
    rows=[]
    for i in range(7):
        row=page.evaluate('batch('+str(i*100)+')')
        session.send('HeapProfiler.collectGarbage')
        row.append(round(session.send('Runtime.getHeapUsage')['usedSize']/1048576,2))
        rows.append(row)
        print('median ms, p95 ms, canvas allocations, live heap MiB',row,flush=True)
    assert rows[1][2]==rows[-1][2] and rows[-1][3]<rows[1][3]+2
    browser.close()
