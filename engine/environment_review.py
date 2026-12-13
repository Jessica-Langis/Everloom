"""Standalone review using reproducible moments. No saves or service worker."""
from pathlib import Path
import sys

source,target=map(Path,sys.argv[1:])
prefix,marker,_=source.read_text().partition('start().catch(')
if not marker:
    raise ValueError('Supply the packaged main application')
target.parent.mkdir(parents=True,exist_ok=True)
target.write_text(prefix+"""
{
  const render=renderer(canvas,await loadPaintings())
  const samples=[
    ['Spring mist',255720],['Summer wind',878960],['Autumn clearing',1560380],
    ['Winter snow',2062835],['Regrowth',3450395],['Doe visit',129],
    ['Gathering',1375720.9],['Nesting',260336.6],
    ['Root bound',1375717],['Oak limb',1376382.4],['Burying',1376503.8],
    ['Doe & fawn',511228],['Buck',1043185],
    ['Gate rail',259698.4],['Nest material',259541.7],['Lookout',260300.8],
    ['Oak delivery',259551],['Incubation',341526],['Feeding',617278],
    ['First flight',893482],['Roof ridge',1152],
    ['Fox at dusk',38142],['Rabbit listens',38142],['Scenting',41402],['Take cover',302014],
    ['Uphill herd',6344],['Downhill herd',2120],['Oak exit',259556.2],
    ['Pond leap',479.8],['Swim',484],['Return to bank',675.6],['Resting frog',44],
    ['Reed perch',12.65],['Water touch',16.45],['Hover',336],['Return flight',261.4],
    ['Owl arrival',41261.4],['Owl watch',41265.1],['Owl flight',41285.1],['Pond glance',129838.6]
  ]
  const names=['Tapestry','Coast','Homestead','Grove']
  const centres=[[.52,.45],[.45,.44],[.22,.22],[.56,.23]]
  let level=3,zoom=true,paused=false,pick=6,elapsed=samples[pick][1]*1000
  if(location.hash==='#mist'||location.hash==='#wind'){
    pick=location.hash==='#mist'?0:1
    level=1
    zoom=false
    elapsed=samples[pick][1]*1000
  }
  if(location.hash==='#squirrel'){
    pick=8
    elapsed=samples[pick][1]*1000
  }
  if(['#family','#buck'].includes(location.hash)){
    level=2
    pick=location.hash==='#buck'?12:11
    elapsed=samples[pick][1]*1000
  }
  if(location.hash==='#grass'){
    level=0
    pick=1
    centres[0]=[.63,.785]
    elapsed=samples[pick][1]*1000
  }
  if(location.hash==='#oak'){
    level=0
    pick=1
    centres[0]=[.485,.52]
    elapsed=samples[pick][1]*1000
  }
  if(['#rail','#moss','#look'].includes(location.hash)){
    level=2
    pick=13+['#rail','#moss','#look'].indexOf(location.hash)
    elapsed=samples[pick][1]*1000
  }
  const brood=['#oak','#sit','#feed','#fledge','#roof'].indexOf(location.hash)
  if(brood>=0){
    level=2
    pick=16+brood
    elapsed=samples[pick][1]*1000
  }
  const foxMoment=['#fox','#rabbit','#scent','#escape'].indexOf(location.hash)
  if(foxMoment>=0){
    level=2
    pick=21+foxMoment
    elapsed=samples[pick][1]*1000
  }
  const hill=['#herd','#downhill','#exit'].indexOf(location.hash)
  if(hill>=0){
    level=hill===2?2:0
    pick=25+hill
    elapsed=samples[pick][1]*1000
  }
  const pond=['#jump','#swim','#bank','#rest'].indexOf(location.hash)
  if(pond>=0){
    pick=28+pond
    elapsed=samples[pick][1]*1000
  }
  const dragonfly=['#reed','#touch','#hover','#return'].indexOf(location.hash)
  if(dragonfly>=0){
    pick=32+dragonfly
    elapsed=samples[pick][1]*1000
  }
  const owl=['#owl','#watch','#flight','#glance'].indexOf(location.hash)
  if(owl>=0){
    pick=36+owl
    zoom=owl!==2
    elapsed=samples[pick][1]*1000
  }
  let prev=performance.now(),dirty=true
  nav.style.cssText='top:2%;bottom:auto;padding:5px 9px;font-size:14px;max-height:35vh;overflow:auto'
  nav.replaceChildren()
  const controls=document.createElement('div')
  const times=document.createElement('div')
  nav.append(controls,times)
  const toggle=()=>{nav.hidden=!nav.hidden}
  canvas.onclick=toggle
  function refreshReview(){
    controls.replaceChildren()
    times.replaceChildren()
    dirty=true
    const [x,y]=level===3 && pick>=36?[[.355,.45],[.395,.479],[.395,.479],[.46,.564]][pick-36]:
      level===3 && pick>=32?[[.865,.708],[.715,.647],[.702,.635],[.77,.645]][pick-32]:
      level===3 && pick>=28?[.59,.70]:
      level===0 && (pick===25||pick===26)?[.816,.47]:
      level===2 && pick===27?[.112,.266]:
      level===2 && pick>=21?((pick===22||pick===24)?[.265,.635]:[.283,.537]):
      level===2 && pick>=16?(pick===20?[.57,.195]:[.112,.266]):
      level===2 && pick>=13?[pick===14?.78:.285,.49]:level===2 && pick>=11?[.215,.635]:level===3 && pick>=6 ? (pick===7?[.215,.23]:pick===9?[.35,.21]:[.32,.594]) : centres[level]
    const factor=level===3 && pick>=36?[2.5,4,4,1.96][pick-36]:level===3 && pick>=32?[3.75,4.5,3.25,2.6][pick-32]:level===3 && pick>=28?4:level===0 && (pick===25||pick===26)?2.74:level===2 && (pick===22||pick===24)?2:level===2 && pick>=13?4.5:2.4
    canvas.style.transform=zoom?'translate('+((.5-x)*100*factor)+'%,'+((.5-y)*100*factor)+'%) scale('+factor+')':''
    function button(parent,label,on,action){
      const el=document.createElement('button')
      el.textContent=label
      el.setAttribute('aria-pressed',on)
      el.onclick=()=>{action();refreshReview()}
      parent.append(el)
    }
    names.forEach((name,i)=>button(controls,name,i===level,()=>{level=i;zoom=false}))
    button(controls,'Detail',zoom,()=>zoom=!zoom)
    button(controls,paused?'Play':'Pause',paused,()=>paused=!paused)
    button(controls,'Hide · M',false,toggle)
    samples.forEach(([label,start],i)=>button(times,label,pick===i,()=>{
      pick=i
      elapsed=start*1000
      zoom=i>=6 && i!==38
      if(i>=28)level=3
      else if(i===25||i===26)level=0
      else if(i===5 || i>=11)level=2
      else if(i>=6)level=3
    }))
  }
  document.addEventListener('keydown',e=>{
    if(e.key.toLowerCase()==='m')toggle()
    if('1234'.includes(e.key)){level=Number(e.key)-1;zoom=false;refreshReview()}
  })
  loading.hidden=true
  nav.hidden=false
  refreshReview()
  function reviewFrame(now){
    if(!paused)elapsed+=now-prev
    prev=now
    if(!paused||dirty)render(level,observe(advance(createWorld(0,1),Math.round(elapsed))))
    dirty=false
    requestAnimationFrame(reviewFrame)
  }
  requestAnimationFrame(reviewFrame)
}
</script>""")
