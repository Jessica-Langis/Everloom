import {installDiagnostics} from './diagnostics.mjs'
import {ambience} from "./sound.mjs"
import {openHistory,checkpoint,readCopy,keeper} from './history.mjs'
import {advance,progress,createWorld,observe,worldSpeeds,setSpeed,owed,settle} from './world.mjs'
import {previewSession,chronicle} from './settlements.mjs'
import {director,observerStyles} from './director.mjs'
import {views} from './destinations.mjs'
import {navigation,composeTrip,observationLens} from './navigation.mjs'
import {seasonStep} from './woodland.mjs'
import {renderer,loadPaintings} from './renderer.mjs'
import {createLighting,loadPreference,savePreference,LIGHTING_OPTIONS} from './lighting.mjs'

const canvas=document.querySelector('canvas')
const nav=document.querySelector('nav')
const loading=document.querySelector('#loading')
const byId=id=>document.getElementById(id)
const observer=director()
// Visual lighting preference: local to this device, never part of a world save.
const prefs=(()=>{try{return localStorage}catch{return null}})()
const styleKey='everloom.observerStyle'
try{observer.style=prefs?.getItem(styleKey)}catch{}
const lighting=createLighting(loadPreference(prefs))
let world,storage='',offline='',hideTimer
const store=keeper(openHistory)

let capturePending=false
const lensFor=observationLens()
function capturePainting(surface){
  capturePending=false
  byId('capture').textContent='Capture'
  surface.toBlob(blob=>{
    if(!blob){reveal();byId('capture').textContent='Retry capture';return}
    const link=document.createElement('a')
    link.download='Everloom-'+new Date().toISOString().replace(/[:.]/g,'-')+'.png'
    link.href=URL.createObjectURL(blob)
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),10000)
  },'image/png')
}
function settings(open){
  if(!open)byId('dev').open=false
  byId('preferences').hidden=!open
  byId('settings').setAttribute('aria-expanded',String(open))
}
function hideControls(){
  nav.hidden=true
  settings(false)
}
// 10G.5. Borders are retired from the public experience; their artwork is kept.
// The developer preview exists only behind #dev and never touches saved history.
const developer=location.hash==='#dev'
function refresh(){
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
  if(document.querySelector('dialog[open]'))return
  hideTimer=setTimeout(()=>{
    if(!nav.matches(":focus-visible, :has(:focus-visible)"))hideControls()
  },document.fullscreenElement?6000:8000)
}

function manual(i){
  observer.manual(i)
  reveal()
}

function enableControls(){
  byId('settings').onclick=()=>{settings(byId('preferences').hidden);scheduleHide()}
  const book=byId('chronicle')
  byId('open-chronicle').onclick=()=>{
    const history=world.clocks.civilization.history
    const places=byId('chronicle-places'),entries=byId('chronicle-entries')
    places.replaceChildren()
    entries.replaceChildren()
    for(const id of Object.keys(history.units)){
      const u=chronicle(history,id)
      const line=document.createElement('p')
      line.textContent=u.name+' (generation '+u.generation+') '+u.headline
      if(u.remnants)line.textContent+=' ('+u.remnants+' surviving '+(u.remnants===1?'remnant':'remnants')+')'
      places.append(line)
      if(u.notes.length){
        const detail=document.createElement('small')
        detail.textContent=u.notes.join(' ')
        places.append(detail)
      }
    }
    const authority=history.realms.western.authority
    const record=history.units[authority]
    // The settlements share one history. Report realm totals once, even
    // when older entries have rotated out of the short chronicle.
    const totals=[['raids','Raids'],['repelled','Defences held'],['collapses','Falls'],['abandonments','Abandonments'],
      ['rediscoveries','Rediscoveries'],['resettlements','Resettlements'],['renaissances','Renaissances']]
      .filter(([key])=>record.tally[key])
      .map(([key,label])=>label+' '+record.tally[key])
    if(totals.length){
      const summary=document.createElement('p')
      summary.textContent=totals.join(' · ')
      places.append(summary)
    }
    for(const entry of record.chronicle.slice().reverse()){
      const line=document.createElement('li')
      line.textContent='Day '+(Math.floor(entry.at/864e5)+1)+' · '+entry.era+' - '+entry.cause+(entry.generation?' (generation '+entry.generation+')':'')
      entries.append(line)
    }
    clearTimeout(hideTimer)
    book.showModal()
    book.scrollTop=0
  }
  byId('close-chronicle').onclick=()=>book.close()
  book.onclose=scheduleHide
  const dialog=byId('prosperity'),cancel=byId('cancel-prosperity')
  const confirm=byId('confirm-prosperity'),error=byId('restore-error')
  byId('restore-prosperity').onclick=()=>{
    error.hidden=true
    dialog.showModal()
    clearTimeout(hideTimer)
  }
  dialog.onclose=scheduleHide
  cancel.onclick=()=>dialog.close()
  dialog.oncancel=e=>{if(confirm.disabled)e.preventDefault()}
  confirm.onclick=async()=>{
    if(confirm.disabled)return
    cancel.disabled=confirm.disabled=true
    error.hidden=true
    try{
      if(!store.db)throw Error('Storage unavailable')
      const result=await checkpoint(store.db,Date.now(),null,{kind:'prosperity'})
      // Commit to the live renderer only after IndexedDB has committed.
      world=result.world
      byId('speed').value=world.speed
      dialog.close()
    }catch{
      error.textContent='Prosperity could not be restored. Your world is unchanged. Check device storage and try again.'
      error.hidden=false
    }finally{
      cancel.disabled=confirm.disabled=false
      if(dialog.open)cancel.focus()
    }
  }
  // Loading a saved copy replaces this device's world, so it is checked first
  // and confirmed. The page then reloads to paint the loaded world from scratch.
  const loader=byId('load'),file=byId('import-file'),accept=byId('confirm-load'),refusal=byId('load-error')
  let copy
  byId('import').onclick=()=>{file.value='';file.click()}
  file.onchange=async()=>{
    const chosen=file.files[0]
    if(!chosen)return
    copy=undefined
    refusal.hidden=true
    try{
      if(!store.db)throw Error('Storage is unavailable, so a copy cannot be kept.')
      const text=await chosen.text()
      readCopy(text,Date.now())
      copy=text
    }catch(error){
      refusal.textContent=error.message
      refusal.hidden=false
    }
    accept.disabled=!copy
    loader.showModal()
    clearTimeout(hideTimer)
  }
  byId('cancel-load').onclick=()=>loader.close()
  loader.onclose=scheduleHide
  accept.onclick=async()=>{
    accept.disabled=true
    try{
      await checkpoint(store.db,Date.now(),null,{kind:'load',text:copy})
      location.reload()
    }catch{
      refusal.textContent='The copy could not be loaded. Your world is unchanged.'
      refusal.hidden=false
    }
  }
  byId('capture').onclick=()=>{
    capturePending=true
    byId('capture').textContent='Capture pending'
    scheduleHide()
  }
  {
    // One world speed governs the whole world; animation never follows it.
    const control=byId('speed')
    worldSpeeds.forEach(speed=>control.add(new Option(speed+'×',speed)))
    control.value=world.speed
    control.onchange=async()=>{
      const speed=Number(control.value)
      await save({speed})
      if(!store.db)world=setSpeed(world,Date.now(),speed)
      reveal()
    }
  }
  {
    const mode=byId('observer-style')
    for(const name of Object.keys(observerStyles))mode.add(new Option(name,name))
    mode.value=observer.style
    mode.onchange=()=>{
      observer.style=mode.value
      try{prefs?.setItem(styleKey,observer.style)}catch{}
      reveal()
    }
  }
  {
    const control=byId('lighting')
    LIGHTING_OPTIONS.forEach(([id,label])=>control.add(new Option(label,id)))
    control.value=lighting.mode
    control.onchange=()=>{
      lighting.set(control.value)
      savePreference(prefs,lighting.mode)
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
  byId('dev').hidden=!developer
  // The black bars around the picture answer a tap as the picture does.
  document.addEventListener('click',event=>{
    if(event.target===canvas||event.target===document.body||event.target===document.documentElement){
      if(nav.hidden)reveal()
      else hideControls()
    }
  })
  nav.addEventListener("pointermove",scheduleHide)
  nav.addEventListener("focusout",()=>{if(!nav.hidden)reveal()})
  document.addEventListener("fullscreenchange",()=>{
    byId("full").textContent=document.fullscreenElement?"Exit full screen":"Full screen"
    if(document.fullscreenElement)hideControls()
    else reveal()
  })
  byId('previous').onclick=()=>manual((observer.target+views.length-1)%views.length)
  byId('next').onclick=()=>manual((observer.target+1)%views.length)
  byId('auto').onclick=()=>{observer.resume();reveal()}
  byId('full').onclick=async()=>{
    try {
      if(document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      const label=byId('full')
      label.textContent='Fullscreen unavailable'
      setTimeout(()=>{label.textContent='Full screen'},3000)
    }
  }
  byId('export').onclick=()=>{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(advance(world,Date.now()))],{type:'application/json'}))
    link.download='Everloom-world.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),10000)
  }
  document.addEventListener('keydown',event=>{
    if(document.querySelector('dialog[open]'))return
    if(event.target.tagName==='SELECT' || event.altKey||event.ctrlKey||event.metaKey) return
    // The arrows wrap exactly as Previous and Next do.
    if(event.key==='ArrowLeft') manual((observer.target+views.length-1)%views.length)
    if(event.key==='ArrowRight') manual((observer.target+1)%views.length)
    // Down and Up step one level: landscape and the water below it.
    if(event.key==='ArrowDown'){
      const here=views[observer.target].id
      const child=views.findIndex(v=>v.water && v.parent===here)
      if(child>=0)manual(child)
    }
    if(event.key==='ArrowUp'){
      const here=views[observer.target]
      const up=here.water?here.parent:null
      if(up)manual(views.findIndex(v=>v.id===up))
    }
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
  const result=await store.save(setting,()=>world)
  if(result.world){
    world=result.world
    byId('speed').value=world.speed
    storage=result.status==='recovered'?'Recovered from backup':'Saved on this device'
  }else{
    storage=(result.blocked==='newer'?'Newer save protected':result.blocked?'Damaged saves protected':'Saving failed, retrying')+' · Session only'
    if(!world){
      world=createWorld(Date.now(),crypto.getRandomValues(new Uint32Array(1))[0])
      reveal()
    }
  }
  // Said on screen, not only in the menu. One missed save is not worth a notice.
  byId('caption').textContent=result.blocked||result.failures>1?'Everloom is not saving':''
  refresh()
}

async function start(){
  await save()
  // The paintings are toned for the world's season, so the world opens first.
  let season=seasonStep(observe(progress(world,Date.now())).plants[0].phase),retoning=false,retrySeasonAt=0
  let art=await loadPaintings(season)
  const travel=navigation()
  let draw=composeTrip(canvas,renderer(canvas,art))
  enableControls()
  const listen=ambience(byId('sound'))
  loading.hidden=true
  const diagnostics=installDiagnostics(canvas,views)
  let previous,frame,failures=0,needsRenderer=false
  function paint(ms){
    const dt=Math.min(.08,(ms-(previous??ms))/1000)
    previous=ms
    const current=progress(world,Date.now())
    // After a long absence the structures lag the era. Resolve what is owed and
    // keep the last picture meanwhile, so a stale state is never painted.
    if(owed(current)){
      world=settle(current)
      return
    }
    // Retain hourly results between checkpoints, even in session-only mode.
    // A clock set back is kept at once too, or every frame would rebase again.
    if(current.through<world.through||current.structures!==world.structures||current.clocks.civilization.history!==world.clocks.civilization.history)world=current
    const scene=observe(current)
    scene.borders=false
    // A turned season repaints quietly behind the picture on screen.
    const due=seasonStep(scene.plants[0].phase)
    if(due!==season&&!retoning&&performance.now()>=retrySeasonAt&&Number.isInteger(travel.current)){
      retoning=true
      loadPaintings(due,art).then(next=>{
        const nextDraw=composeTrip(canvas,renderer(canvas,next))
        art=next;season=due;draw=nextDraw
      }).catch(error=>{
        retrySeasonAt=performance.now()+30000
        console.error(error)
      }).finally(()=>{retoning=false})
    }
    const prior=observer.target
    observer.tick(dt,travel.current,scene)
    if(prior!==observer.target) refresh()
    const depth=travel.advance(dt,observer.target)
    const settled=Number.isInteger(depth)
    scene.lens=lensFor(depth,dt,observer.automatic,scene.composition??observer.framing())
    if(settled&&capturePending)scene.capture=capturePainting
    // Painters get the lighting the viewer chose; the world and the director keep the real scene.
    const look=lighting.scene(scene,dt)
    if(diagnostics.active){
      const begin=performance.now()
      draw(depth,look)
      diagnostics.record(ms,depth,performance.now()-begin)
    }else draw(depth,look)
    listen(depth,scene)
    canvas.dataset.view=Number.isInteger(depth)?views[depth].id:'transition'
  }
  // One bad frame must never stop an unattended display. A failed paint can
  // leave canvas state half-saved, so the painters are rebuilt before retrying.
  function tick(ms){
    try{
      // Restoration can fail under memory pressure. Keep the retry inside
      // the frame guard, and never resume with the lost renderer.
      if(needsRenderer&&failures%60===0){
        draw=composeTrip(canvas,renderer(canvas,art))
        needsRenderer=false
      }
      if(!needsRenderer){
        paint(ms)
        if(failures){failures=0;loading.hidden=true}
      }
    }catch(error){
      if(!failures)console.error(error)
      if(!needsRenderer&&failures%60===0){
        try{
          canvas.width=canvas.width
          draw=composeTrip(canvas,renderer(canvas,art))
        }catch(rebuild){console.error(rebuild);needsRenderer=true}
      }
      if(!needsRenderer)failures++
    }
    if(needsRenderer)failures++
    if(failures===180){
      loading.querySelector('span').textContent='The picture has stopped. Reload to try again.'
      loading.hidden=false
    }
    frame=requestAnimationFrame(tick)
  }
  canvas.addEventListener('contextlost',event=>{event.preventDefault();cancelAnimationFrame(frame)})
  canvas.addEventListener('contextrestored',()=>{
    cancelAnimationFrame(frame)
    previous=undefined
    failures=0
    needsRenderer=true
    frame=requestAnimationFrame(tick)
  })
  document.addEventListener('visibilitychange',()=>{
    previous=undefined
    save()
  })
  setInterval(()=>{if(!document.hidden) save()},30000)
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
