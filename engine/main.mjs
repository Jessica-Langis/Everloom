import {installDiagnostics} from './diagnostics.mjs'
import {ambience} from "./sound.mjs"
import {openHistory,checkpoint} from './history.mjs'
import {advance,createWorld,observe} from './world.mjs'
import {director} from './director.mjs'
import {views} from './destinations.mjs'
import {navigation,composeTrip} from './navigation.mjs'
import {renderer,loadPaintings} from './renderer.mjs'

const canvas=document.querySelector('canvas')
const nav=document.querySelector('nav')
const loading=document.querySelector('#loading')
const byId=id=>document.getElementById(id)
const observer=director()
let world,db,storage='',offline='',hideTimer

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
  nav.hidden=false
  scheduleHide()
}
function scheduleHide(){
  clearTimeout(hideTimer)
  hideTimer=setTimeout(()=>{
    if(!nav.matches(":focus-visible, :has(:focus-visible)"))nav.hidden=true
  },document.fullscreenElement?3200:4600)
}

function manual(i){
  observer.manual(i)
  reveal()
}

function enableControls(){
  const style=byId('style')
  try{observer.style=localStorage.getItem('everloom.observation')}catch{}
  style.value=observer.style
  style.onchange=()=>{
    observer.style=style.value
    try{localStorage.setItem('everloom.observation',observer.style)}catch{}
    reveal()
  }
  canvas.onclick=()=>nav.hidden?reveal():nav.hidden=true
  nav.addEventListener("pointermove",scheduleHide)
  nav.addEventListener("focusout",()=>{if(!nav.hidden)reveal()})
  document.addEventListener("fullscreenchange",()=>{
    byId("full").textContent=document.fullscreenElement?"Exit full screen":"Full screen"
    if(document.fullscreenElement)nav.hidden=true
    else reveal()
  })
  for(const [index,view] of views.entries()){
    if(!view.water)continue
    const button=document.createElement('button')
    button.dataset.view=index
    button.textContent=view.label
    nav.insertBefore(button,byId('border'))
  }
  nav.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>manual(Number(b.dataset.view)))
  byId('border').onclick=()=>{
    borders=!borders
    try{localStorage.setItem('everloom.borders',borders?'on':'off')}catch{}
    reveal()
  }
  byId('hide').onclick=()=>nav.hidden=true
  byId('auto').onclick=()=>{observer.resume(); reveal()}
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
    if(event.key==='Escape') nav.hidden=true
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
