"""Replay automatic camera decisions or pin a view to inspect weather."""
from pathlib import Path
import sys

source,target=map(Path,sys.argv[1:])
prefix,marker,_=source.read_text().partition('start().catch(')
if not marker:
    raise ValueError('Supply the packaged main application')
target.parent.mkdir(parents=True,exist_ok=True)
target.write_text(prefix+"""
{
  document.title='Everloom · Observation study'
  const draw=composeTrip(canvas,renderer(canvas,await loadPaintings()))
  const origin=createWorld(0,1)
  const at=t=>observe(advance(origin,Math.round((t-1)*1000)))
  // World seconds, seed 1. Only the light studies pin a destination.
  const choices=[
    ['owl','Owl at dusk',41235],['fox','Fox & rabbit',38115],
    ['frog','Pond leap',453],['fledge','First flight',893453],
    ['tapestry','Passing shade',883085,0],['mist','Spring mist',253835,1],
    ['yard','Autumn light',1499899,2],['grove','Summer sun',875522,3],
    ['winter','Winter pond',1983747,3]
  ]
  let policy,route,time,fixed,previous,paused,dirty
  nav.replaceChildren()
  nav.ariaLabel='Observation study'
  nav.style.cssText='padding:6px 12px;font-size:14px;max-height:36vh;overflow:auto'
  canvas.ariaLabel='Everloom. Tap or press M to toggle study controls.'
  const toggle=()=>nav.hidden=!nav.hidden
  canvas.onclick=toggle
  function row(label){
    const line=document.createElement('div')
    line.textContent=label+'  '
    nav.append(line)
    return line
  }
  function button(parent,label,fn){
    const b=document.createElement('button')
    b.textContent=label
    b.onclick=fn
    parent.append(b)
    return b
  }
  const autoRow=row('Director'),lightRow=row('Atmosphere')
  const buttons=choices.map(([key,label,,view])=>button(view===undefined?autoRow:lightRow,label,()=>{
    if(location.hash==='#'+key)replay()
    else location.hash=key
  }))
  const controls=row('')
  const pause=button(controls,'Pause',()=>{
    paused=!paused
    pause.textContent=paused?'Play':'Pause'
  })
  button(controls,'Replay',replay)
  button(controls,'Hide · M',toggle)
  document.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m')toggle()})
  function replay(){
    const index=Math.max(0,choices.findIndex(([key])=>'#'+key===location.hash))
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
    const [,,start,view]=choices[index]
    fixed=view
    time=start
    if(fixed===undefined){
      policy=director()
      route=navigation()
      policy.tick(0,route.current,at(start))
      // Skip the quiet opening, leaving two seconds before reconsideration.
      const skip=views[route.current].dwell+Math.floor(start%8)-2
      time+=skip
      policy.tick(skip,route.current,at(time))
    }
    paused=false
    pause.textContent='Pause'
    previous=undefined
    dirty=true
  }
  function frame(now){
    const dt=Math.min(.08,(now-(previous??now))/1000)
    previous=now
    if(!paused||dirty){
      time+=dt
      const scene=at(time)
      let depth=fixed
      if(depth===undefined){
        policy.tick(dt,route.current,scene)
        depth=route.advance(dt,policy.target)
      }
      draw(depth,scene)
      canvas.dataset.view=Number.isInteger(depth)?views[depth].id:'transition'
      dirty=false
    }
    requestAnimationFrame(frame)
  }
  addEventListener('hashchange',replay)
  replay()
  loading.hidden=true
  nav.hidden=false
  requestAnimationFrame(frame)
}
</script>""")
