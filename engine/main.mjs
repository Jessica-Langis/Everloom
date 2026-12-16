import {installDiagnostics} from './diagnostics.mjs'
import {ambience} from "./sound.mjs"
import {openHistory,checkpoint} from './history.mjs'
import {advance,createWorld,observe} from './world.mjs'
import {director} from './director.mjs'
import {views} from './destinations.mjs'
import {navigation,composeTrip,compositions,observationLens} from './navigation.mjs'
import {renderer,loadPaintings} from './renderer.mjs'

const canvas=document.querySelector('canvas')
const nav=document.querySelector('nav')
const loading=document.querySelector('#loading')
const byId=id=>document.getElementById(id)
const observer=director()
let world,db,storage='',offline='',hideTimer

let titles=false,requestAngle=false,capturePending=false,arrivedAt=null
const lensFor=observationLens()
try{titles=localStorage.getItem('everloom.titles')==='on'}catch{}
function showTitle(view){
  const caption=byId('caption')
  caption.getAnimations().forEach(a=>a.cancel())
  if(!titles||!nav.hidden)return
  caption.textContent=byId('places').querySelector('[data-view="'+view+'"]').textContent
  caption.animate([{opacity:0},{opacity:.92,offset:.24},{opacity:.92,offset:.58},{opacity:0}],{duration:4100})
}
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
  for(const button of nav.querySelectorAll('[data-view]')){
    button.setAttribute('aria-pressed',String(Number(button.dataset.view)===observer.target))
  }
  byId('auto').setAttribute('aria-pressed',String(observer.automatic))
  nav.querySelector('output').textContent=[storage,offline].filter(Boolean).join(' · ')
}

function reveal(){
  refresh()
  byId("caption").getAnimations().forEach(a=>a.cancel())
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
  byId('titles').setAttribute('aria-pressed',String(titles))
  byId('titles').onclick=()=>{
    titles=!titles
    byId('titles').setAttribute('aria-pressed',String(titles))
    try{localStorage.setItem('everloom.titles',titles?'on':'off')}catch{}
    scheduleHide()
  }
  byId('angle').onclick=()=>{requestAngle=true;hideControls()}
  byId('capture').onclick=()=>{
    capturePending=true
    byId('capture').lastChild.textContent='Capture pending'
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
  for(const [index,view] of views.entries()){
    if(!view.water)continue
    const button=document.createElement('button')
    button.dataset.view=index
    button.textContent=view.label
    byId('places').append(button)
  }
  nav.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>manual(Number(b.dataset.view)))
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
    if(event.target===style || event.altKey||event.ctrlKey||event.metaKey) return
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

async function save(){
  try {
    const result=await checkpoint(db,Date.now())
    if(!result.world){
      storage=result.status==='newer'?'Newer save protected':'Damaged saves protected'
      db.close()
      db=null
    } else {
      world=result.world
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
    const scene=observe(advance(world,Date.now()))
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
      const previousView=arrivedAt
      arrivedAt=settled?depth:null
      byId('angle').hidden=!settled||!compositions[views[depth].id]
      if(settled&&previousView===null&&dt>0)showTitle(depth)
      else byId('caption').getAnimations().forEach(a=>a.cancel())
    }
    if(diagnostics.active){
      const begin=performance.now()
      draw(depth,scene)
      diagnostics.record(ms,depth,performance.now()-begin)
    }else draw(depth,scene)
    listen(depth,scene)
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
