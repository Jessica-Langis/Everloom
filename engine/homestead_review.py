"""10F.5B review harness.  Usage:
  python3 engine/homestead_review.py PACKAGED_INDEX.html OUT_REVIEW.html
Serve OUT_REVIEW.html and call window.preview(spec) in Chromium. Nothing touches saved history:
no IndexedDB, no clock, a synthetic scene built from a fresh seeded world.
spec: {view:'homestead'|'coast'|'tapestry'|'overview', era, hour, seconds, condition:{roof,...}, work:{part:progress},
       phase, night}"""
from pathlib import Path
import sys

source,target=map(Path,sys.argv[1:])
prefix,marker,_=source.read_text().partition('start().catch(')
if not marker:
    raise ValueError('Supply the packaged main application')
target.write_text(prefix+"""
{
  const draw=renderer(canvas,await loadPaintings())
  let cursor
  window.preview=async(spec={})=>{
    canvas.width=1920;canvas.height=1080
    const depth=views.findIndex(v=>v.id===spec.view)
    let at=spec.seconds??3000,scene,who=[]
    cursor=advance(createWorld(0,45),Math.round(at*1000))
    // spec.who: a roster id; scan the day clock for the first moment that identity is out.
    if(spec.damage)cursor=interveneAll(cursor,spec.damage.map(([id,part,amount])=>[id,{part,kind:'damage',amount}]))
    if(spec.restore)cursor=restoreProsperity(cursor)
    for(let tries=0;;tries++){
      scene=observe(cursor)
      if(spec.lit){if(hearthState(scene).lit>.5||tries>300)break;at+=spec.step??120;cursor=advance(cursor,Math.round(at*1000));continue}
      if(!spec.who)break
      scene.buildings=structuredClone(scene.buildings)
      patch(scene)
      who=inhabitants(views[depth],scene).filter(a=>a.person.id===spec.who||a.person.id.startsWith(spec.who))
      if(who.length||tries>300)break
      at+=spec.step??9
      cursor=advance(cursor,Math.round(at*1000))
    }
    function patch(scene){
      const hour=scene.structureHour??0
      for(const [part,v] of Object.entries(spec.condition??{})){
        const owner=part==='gate'||part==='wall'?'fold.garden':'fold.cottage'
        const c=scene.buildings[owner].components[part];c.condition=v;c.work=null
      }
      for(const [part,p] of Object.entries(spec.work??{})){
        const owner=part==='gate'||part==='wall'?'fold.garden':'fold.cottage'
        const c=scene.buildings[owner].components[part]
        c.work={hours:100,amount:1-c.condition,kind:spec.kind??'repair'}
        c.base={...(c.base??{}),hour:hour-100*p}
      }
      if(spec.era){
        scene.eras={...scene.eras,fold:spec.era,homestead:spec.era}
        scene.life={...scene.life,homestead:{...scene.life?.homestead,era:spec.era,residents:spec.residents??(['abandonment','rediscovery','fall'].includes(spec.era)?0:.85)}}
      }
    }
    scene.buildings=structuredClone(scene.buildings)
    patch(scene)
    if(spec.mutate)new Function('scene',spec.mutate)(scene)
    draw(depth,scene)
    canvas.dataset.ready=String(Number(canvas.dataset.ready||0)+1)
    return {depth,at,who:who.map(a=>[a.person.id,a.animation,Math.round(a.x),Math.round(a.y),Math.round(a.h)]),people:inhabitants(views[depth],scene).map(a=>a.person.id+':'+a.animation)}
  }
  canvas.dataset.ready='0'
  window.previewReady=true
}
</script>""")
