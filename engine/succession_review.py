"""Save-free, seekable history of the same seed in two paintings."""
from pathlib import Path
import sys

source,target=map(Path,sys.argv[1:])
prefix,marker,_=source.read_text().partition('start().catch(')
hook='ground?.(c,scene)'
if not marker or prefix.count(hook)!=1:
    raise ValueError('Supply the packaged Everloom succession build')
prefix=prefix.replace(hook,'if(!window.hideTraces)'+hook)
target.parent.mkdir(parents=True,exist_ok=True)
target.write_text(prefix+"""
{
  document.title='Everloom · Traces of time'
  const css=document.createElement('style')
  css.textContent=`
    body{display:flex;flex-direction:column;background:#111811}
    section{display:grid;place-items:center;overflow:hidden;width:100%;min-height:0;flex:1;container-type:size}
    canvas{width:min(100cqw,177.7778cqh)}
    nav{position:static;width:100%;max-width:none;background:#141d17;border:none;border-radius:0;
      border-top:1px solid #62573d;font-size:clamp(12px,1.3vw,16px);padding:8px 4px 10px;max-height:39vh;overflow:auto}
    nav div{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:3px}
    nav div+div{margin-top:5px} button{padding:5px 9px}
    nav small{width:10em;text-align:left;color:#e0c391;font:italic 14px Georgia}
    nav input{accent-color:#dfbf86;width:clamp(115px,29vw,420px);cursor:pointer}
    nav output{font:italic 14px Georgia;color:#e0c391;margin:4px auto 0}
    nav button:hover{background:#74674642}
    @media(max-width:700px){button{padding:4px}nav output{font-size:12px}}
  `
  document.head.append(css)
  const stage=document.createElement('section')
  nav.before(stage)
  stage.append(canvas)
  const draw=renderer(canvas,await loadPaintings())
  const origin=createWorld(0,1),day=86400
  const visits=[
    ['cache','Burial',3,1396316,[.339,.599,3.5],'Watch the squirrel tuck an acorn into the root.'],
    ['sprout','Next spring',3,35*day+60,[.339,.599,3.5],'A young oak rises from the same crevice.'],
    ['wood','Fallen wood',3,10*day+60,[.295,.75,2.46],'Look for fallen twigs at the edge of the ferns.'],
    ['grove','Leaf fall',3,20*day+60,[.39,.759,2.1],'Leaves and acorns settle between the ferns.'],
    ['path','Deer path',2,1389602,[.22,.71,2.35],'Watch the doe follow the worn grass beside the tree.'],
    ['yard','Reclamation',2,54*day+60,[.629,.45,1.85],'Look along the right gable, stone wall and broken roof.']
  ]
  let pick,age,previous,paused=false,detail=true,dirty=true
  const row=()=>nav.appendChild(document.createElement('div'))
  function control(group,label,action){
    const el=document.createElement('button')
    el.textContent=label
    el.onclick=action
    return group.appendChild(el)
  }
  nav.replaceChildren()
  nav.ariaLabel='Traces of time'
  canvas.ariaLabel='Time study. Tap or press M to hide the controls.'
  const scenes=row(),tools=row()
  const buttons=visits.map(([hash,label],i)=>control(scenes,label,()=>{
    if(location.hash==='#'+hash)select(i)
    else location.hash=hash
  }))
  const date=tools.appendChild(document.createElement('small'))
  const slider=tools.appendChild(document.createElement('input'))
  slider.type='range'
  slider.min=0
  slider.max=70
  slider.step=1
  slider.ariaLabel='Days elapsed'
  slider.oninput=()=>{
    age=Number(slider.value)*day+60
    if(!Number(slider.value))age=0
    paused=true
    refreshStudy()
  }
  const pause=control(tools,'Pause',()=>{paused=!paused;refreshStudy()})
  control(tools,'Replay',()=>select(pick))
  const focus=control(tools,'Full view',()=>{detail=!detail;refreshStudy()})
  const compare=control(tools,'Before',()=>{
    window.hideTraces=!window.hideTraces
    paused=true
    refreshStudy()
  })
  const toggle=()=>nav.hidden=!nav.hidden
  control(tools,'Hide · M',toggle)
  canvas.onclick=toggle
  document.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m')toggle()})
  const hint=nav.appendChild(document.createElement('output'))
  function refreshStudy(){
    const [,,view,,[x,y,k],note]=visits[pick]
    canvas.style.transform=detail?'translate('+((.5-x)*k*100)+'%,'+((.5-y)*k*100)+'%) scale('+k+')':''
    date.textContent=(view===3?'Grove':'Homestead')+' · Day '+Math.floor(age/day)
    slider.value=Math.floor(age/day)
    buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===pick)))
    pause.textContent=paused?'Play':'Pause'
    focus.textContent=detail?'Full view':'Detail'
    compare.textContent=window.hideTraces?'After':'Before'
    hint.textContent=window.hideTraces?'Published painting at the same instant. Choose After to restore the new traces.':
      Math.abs(age-visits[pick][3])<80?note:'Replay returns to the selected moment. Each seasonal cycle lasts 28 days.'
    dirty=true
  }
  function select(i){
    pick=i
    age=visits[i][3]
    paused=false
    window.hideTraces=false
    previous=undefined
    refreshStudy()
  }
  const choose=()=>select(Math.max(0,visits.findIndex(([hash])=>location.hash==='#'+hash)))
  addEventListener('hashchange',choose)
  function step(now){
    if(!paused)age+=Math.min(.08,(now-(previous??now))/1000)
    if(!paused||dirty){
      const view=visits[pick][2]
      draw(view,observe(advance(origin,Math.round(age*1000))))
      canvas.dataset.view=views[view].id
      dirty=false
    }
    previous=now
    requestAnimationFrame(step)
  }
  loading.hidden=true
  nav.hidden=false
  choose()
  requestAnimationFrame(step)
}
</script>""")
