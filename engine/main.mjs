import {installDiagnostics} from './diagnostics.mjs'
import {ambience} from "./sound.mjs"
import {openHistory,checkpoint} from './history.mjs'
import {advance,createWorld,observe,historyRates,changeRate,owed,settle} from './world.mjs'
import {previewSession,chronicle,settlementFor} from './settlements.mjs'
import {director} from './director.mjs'
import {views} from './destinations.mjs'
import {navigation,composeTrip,compositions,observationLens} from './navigation.mjs'
import {renderer,loadPaintings} from './renderer.mjs'

const canvas=document.querySelector('canvas')
const nav=document.querySelector('nav')
const loading=document.querySelector('#loading')
const byId=id=>document.getElementById(id)
const observer=director()
let world,db,storage='',offline='',hideTimer,showHistory=false,captionAt=0

let requestAngle=false,capturePending=false,arrivedAt=null
const lensFor=observationLens()
function capturePainting(surface){
  capturePending=false
  byId('capture').lastChild.textContent='Capture'
  surface.toBlob(blob=>{
    if(!blob){reveal();byId('capture').lastChild.textContent='Retry capture';return}
    const link=document.createElement('a')
    link.download='Everloom-'+new Date().toISOString().replace(/[:.]/g,'-')+'.png'
    link.href=URL.createObjectURL(blob)
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),10000)
  },'image/png')
}
function settings(open){
  if(!open)byId('time').open=false
  byId('preferences').hidden=!open
  byId('settings').setAttribute('aria-expanded',String(open))
}
function hideControls(){
  nav.hidden=true
  settings(false)
}
let borders=true
try{borders=localStorage.getItem('everloom.borders')!=='off'}catch{}
function refresh(){
  byId('border').setAttribute('aria-pressed',String(borders))
  byId('border').textContent=borders?'Borders On':'Borders Off'
  byId('auto').setAttribute('aria-pressed',String(observer.automatic))
  nav.querySelector('output').textContent=[storage,offline].filter(Boolean).join(' · ')
}

function reveal(){
  refresh()
  nav.hidden=false
  scheduleHide()
}
function scheduleHide(){
  clearTimeout(hideTimer)
  hideTimer=setTimeout(()=>{
    if(!nav.matches(":focus-visible, :has(:focus-visible)"))hideControls()
  },document.fullscreenElement?3200:4600)
}

function manual(i){
  observer.manual(i)
  reveal()
}

function enableControls(){
  const paths={
    auto:'M2 12Q12 -2 22 12Q12 26 2 12Z M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
    angle:'M3 9V4H9M15 4H21V9M21 15V20H15M9 20H3V15M9 12H15M12 9V15',
    capture:'M3 7H8L10 4H14L16 7H21V20H3Z M16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13',
    full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
    settings:'M3 7H7M11 7H21M3 17H13M17 17H21M7 5H11V9H7ZM13 15H17V19H13Z',
    hide:'M5 9L12 16L19 9'
  }
  for(const [id,path] of Object.entries(paths)){
    byId(id).insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>')
  }
  byId('settings').onclick=()=>{settings(byId('preferences').hidden);scheduleHide()}
  byId('angle').onclick=()=>{requestAngle=true;hideControls()}
  byId('capture').onclick=()=>{
    capturePending=true
    byId('capture').lastChild.textContent='Capture pending'
    scheduleHide()
  }
  for(const key of ['environment','architecture']){
    const control=byId(key)
    historyRates.forEach((rate,i)=>{
      const label=['Frozen','Generational','Natural','Accelerated','Rapid'][i]
      control.add(new Option(label+' · '+rate+'×',rate))
    })
    control.value=world.clocks[key].rate
    control.onchange=async()=>{
      const rate=Number(control.value)
      if(db)await save({key,rate})
      if(!db)world=changeRate(world,Date.now(),key,rate)
      reveal()
    }
  }
  // Historical Preview runs on a copy of the world and never saves.
  let previewing=0
  byId('preview').onclick=()=>{
    const days=Number(byId('horizon').value),ticket=++previewing,out=byId('projection')
    const session=previewSession(advance(world,Date.now()),days,advance)
    out.textContent='Projecting…'
    // Short slices keep the page responsive; a newer request replaces this one.
    const run=()=>{
      if(ticket!==previewing)return
      if(!session.step())return void setTimeout(run,0)
      const p=session.result()
      out.textContent=Object.entries(p.units).map(([id,u])=>{
        const steps=p.log.filter(e=>e.id===id&&e.era).map(e=>e.era+' d'+Math.ceil((e.at-p.start)/864e5))
        return u.name+': '+(steps.join(' → ')||'no change')+' · '+Math.round(u.condition*100)+'% sound'
      }).join('\n')
      scheduleHide()
    }
    setTimeout(run,0)
  }
  try{showHistory=localStorage.getItem('everloom.chronicle')==='on'}catch{}
  byId('chronicle').checked=showHistory
  byId('chronicle').onchange=()=>{
    showHistory=byId('chronicle').checked
    try{localStorage.setItem('everloom.chronicle',showHistory?'on':'off')}catch{}
    scheduleHide()
  }
  const style=byId('style')
  try{observer.style=localStorage.getItem('everloom.observation')}catch{}
  style.value=observer.style
  style.onchange=()=>{
    observer.style=style.value
    try{localStorage.setItem('everloom.observation',observer.style)}catch{}
    reveal()
  }
  canvas.onclick=()=>nav.hidden?reveal():hideControls()
  nav.addEventListener("pointermove",scheduleHide)
  nav.addEventListener("focusout",()=>{if(!nav.hidden)reveal()})
  document.addEventListener("fullscreenchange",()=>{
    byId("full").lastChild.textContent=document.fullscreenElement?"Exit full screen":"Full screen"
    if(document.fullscreenElement)hideControls()
    else reveal()
  })
  byId('previous').onclick=()=>manual((observer.target+views.length-1)%views.length)
  byId('next').onclick=()=>manual((observer.target+1)%views.length)
  byId('border').onclick=()=>{
    borders=!borders
    try{localStorage.setItem('everloom.borders',borders?'on':'off')}catch{}
    reveal()
  }
  byId('hide').onclick=hideControls
  byId('auto').onclick=()=>{observer.resume(); refresh();hideControls()}
  byId('full').onclick=async()=>{
    try {
      if(document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {byId('full').textContent='Fullscreen unavailable'}
  }
  byId('export').onclick=()=>{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(advance(world,Date.now()))],{type:'application/json'}))
    link.download='Everloom-world.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),10000)
  }
  document.addEventListener('keydown',event=>{
    if(event.target.tagName==='SELECT' || event.altKey||event.ctrlKey||event.metaKey) return
    if(event.key==='ArrowLeft') manual(observer.target-1)
    if(event.key==='ArrowRight') manual(observer.target+1)
    if(event.key==='ArrowDown'){
      const child=views.findIndex(v=>v.water && v.parent===views[observer.target].id)
      if(child>=0)manual(child)
    }
    if(event.key==='ArrowUp' && views[observer.target].water)
      manual(views.findIndex(v=>v.id===views[observer.target].parent))
    if(event.key==='Home') manual(0)
    if(event.key==='End') manual(views.length-1)
    if(event.key==='0' && views[9]?.water)manual(9)
    if(/^[1-9]$/.test(event.key) && Number(event.key)<=views.length)manual(Number(event.key)-1)
    if(event.key.toLowerCase()==='a') byId('auto').click()
    if(event.key==='Tab'||event.key.toLowerCase()==='m') reveal()
    if(event.key==='Escape')hideControls()
  })
}

async function save(setting){
  try {
    const result=await checkpoint(db,Date.now(),setting)
    if(!result.world){
      storage=result.status==='newer'?'Newer save protected':'Damaged saves protected'
      db.close()
      db=null
    } else {
      world=result.world
      for(const key of ['environment','architecture'])byId(key).value=world.clocks[key].rate
      if(result.status==='recovered') storage='Recovered from backup'
      else if(!storage) storage='Saved on this device'
    }
  } catch {
    db?.close()
    db=null
    storage='Storage unavailable'
  }
  if(!db){
    storage+=' · Session only'
    if(!world) world=createWorld(Date.now(),crypto.getRandomValues(new Uint32Array(1))[0])
    reveal()
  }
  refresh()
}

async function start(){
  const art=await loadPaintings()
  const travel=navigation()
  let draw=composeTrip(canvas,renderer(canvas,art))
  try {db=await openHistory()} catch {db=null}
  await save()
  enableControls()
  const listen=ambience(byId('sound'))
  loading.hidden=true
  const diagnostics=installDiagnostics(canvas,views)
  let previous,frame
  function tick(ms){
    const dt=Math.min(.08,(ms-(previous??ms))/1000)
    previous=ms
    const current=advance(world,Date.now())
    // After a long absence the structures lag the era. Resolve what is owed and
    // keep the last picture meanwhile, so a stale state is never painted.
    if(owed(current)){
      world=settle(current)
      frame=requestAnimationFrame(tick)
      return
    }
    // Retain hourly results between checkpoints, even in session-only mode.
    if(current.structures!==world.structures||current.clocks.civilization.history!==world.clocks.civilization.history)world=current
    const scene=observe(current)
    scene.borders=borders
    const prior=observer.target
    observer.tick(dt,travel.current,scene)
    if(prior!==observer.target) refresh()
    const depth=travel.advance(dt,observer.target)
    const settled=Number.isInteger(depth)
    scene.lens=lensFor(depth,dt,observer.automatic,requestAngle?'next':scene.composition??observer.framing())
    requestAngle=false
    if(settled&&capturePending)scene.capture=capturePainting
    if(arrivedAt!==(settled?depth:null)){
      arrivedAt=settled?depth:null
      byId('angle').hidden=!settled||!compositions[views[depth].id]
    }
    if(diagnostics.active){
      const begin=performance.now()
      draw(depth,scene)
      diagnostics.record(ms,depth,performance.now()-begin)
    }else draw(depth,scene)
    listen(depth,scene)
    if(ms-captionAt>1000){
      captionAt=ms
      const id=settled&&observer.automatic&&showHistory?settlementFor(views[depth]):undefined
      const c=id&&chronicle(current.clocks.civilization.history,id)
      byId('caption').textContent=c?c.name+' — '+c.headline+' · '+c.era+' — '+c.cause:''
    }
    canvas.dataset.view=Number.isInteger(depth)?views[depth].id:'transition'
    frame=requestAnimationFrame(tick)
  }
  canvas.addEventListener('contextlost',event=>{event.preventDefault();cancelAnimationFrame(frame)})
  canvas.addEventListener('contextrestored',()=>{
    draw=composeTrip(canvas,renderer(canvas,art))
    frame=requestAnimationFrame(tick)
  })
  document.addEventListener('visibilitychange',()=>{
    previous=undefined
    if(db) save()
  })
  setInterval(()=>{if(db && !document.hidden) save()},30000)
  frame=requestAnimationFrame(tick)
  reveal()
  if(location.protocol==='file:') offline='Self-contained file'
  else if(['','index.html'].includes(location.pathname.split('/').pop()) && typeof embedded!=='undefined' && 'serviceWorker' in navigator){
    try {
      const url=new URL('./sw.js',location.href).href
      const installed=await navigator.serviceWorker.getRegistration()
      if(installed?.active?.scriptURL===url){
        offline='Offline copy ready'
        if(navigator.onLine) installed.update().catch(()=>{})
      } else {
        const registration=await navigator.serviceWorker.register('./sw.js')
        const worker=registration.installing
        if(worker) await new Promise((resolve,reject)=>{
          function check(){
            if(worker.state==='redundant') reject(new Error('Installation failed'))
            if(worker.state==='activated') resolve()
          }
          worker.addEventListener('statechange',check)
          check()
        })
        await navigator.serviceWorker.ready
        offline='Offline copy ready'
      }
    } catch {offline='Offline installation unavailable'}
  }
  refresh()
}

start().catch(error=>{
  console.error(error)
  loading.hidden=false
  loading.querySelector('span').textContent='Unable to open the world. Reload to try again.'
})
