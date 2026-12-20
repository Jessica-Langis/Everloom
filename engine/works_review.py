"""10E review: render the Kingdom with a synthetic restoration scene (work orders on the
houses, bridge, gate and mill) at a time when the crews are out.  Usage:
  python3 engine/works_review.py PACKAGED_INDEX.html OUT_REVIEW.html
Open OUT_REVIEW.html in Chromium; it sets canvas.dataset.ready and counts workers."""
from pathlib import Path
import sys

source,target=map(Path,sys.argv[1:])
prefix,marker,_=source.read_text().partition('start().catch(')
if not marker:
    raise ValueError('Supply the packaged main application')
target.write_text(prefix+"""
{
  const draw=renderer(canvas,await loadPaintings())
  const world=createWorld(0,1)
  const kingdom=views.findIndex(v=>v.id==='kingdom')
  const order=(kind='repair')=>({work:{hours:100,amount:.5,kind},base:{hour:0},condition:.4})
  const mk=(parts)=>({occupied:true,resources:.8,components:Object.fromEntries(parts.map(p=>[p,order(p==='roof'?'rebuild':'repair')]))})
  const buildings={'village.one':mk(['roof']),'village.two':mk(['roof']),'valley.crossing':mk(['arch']),'keep.gate':mk(['arch']),'valley.mill':mk(['wheel'])}
  const q=new URLSearchParams(location.hash.slice(1)),progress=Number(q.get('p')||.5),era=q.get('era')||'restoration'
  let best=null
  for(let t=0;t<14400*6;t+=7){
    const scene=observe(advance(world,Math.round(t*1000)))
    scene.eras={...scene.eras,kingdom:era}
    scene.life={...scene.life,kingdom:{...scene.life.kingdom,era,residents:.85,unrest:0}}
    scene.buildings=buildings;scene.structureHour=100*progress
    const n=inhabitants(views[kingdom],scene).filter(a=>a.person.occupation==='laborer').length
    if(!best||n>best.n)best={n,scene}
    if(n>=4)break
  }
  draw(kingdom,best.scene)
  canvas.dataset.workers=best.n
  canvas.dataset.ready='1'
}
</script>""")
