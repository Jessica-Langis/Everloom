import {coastalWeather,cloudShadow} from './weather.js'
import {load,rafters} from './layers.js'
import {createPainter} from './paint.js'
import {monitor} from './pacing.js'

const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d',{alpha:false})
const output = document.querySelector('output')
const byId = id=>document.getElementById(id)
const key = 'everloom.study.v1'
const state = {weather:location.search!=='?review',roof:false,growth:false,cloud:false,rig:true,depth:false,pause:false}
const warning = ()=>document.querySelector('footer span').textContent='Storage unavailable · changes are temporary'
try {
  const saved = JSON.parse(localStorage.getItem(key))
  for (const id of ['roof','growth']) state[id]=saved?.[id]===true
} catch { warning() }

const [yard,coast,atlas,sheet,verge,aged] = await Promise.all(['yard','coast','atlas','hare','verge','aged'].map(load))
  .catch(error=>{output.textContent='A study layer failed to load'; throw error})
const {paint,assets}=createPainter(ctx,state,{yard,coast,atlas,sheet,verge,aged})

if(document.documentElement.hasAttribute('data-gallery')){
  // Use a neutral reference state without overwriting the owner's study.
  state.growth=state.roof=false
  const {startGallery}=await import('../gallery/gallery.js')
  const fold=new Image()
  fold.src=new URL('../gallery/fold.png',import.meta.url)
  await fold.decode()
  startGallery({ctx,canvas,paint,coast,fold,cloudShadow,coastalWeather})
} else {
  startStudy()
}

function startStudy(){
  // Prime both views before timing animation.
  paint(0,1,0)
  paint(0,0,0)
  let t=0, depth=0, shade=0, previous
  for(const id of Object.keys(state)){
    const button=byId(id)
    const sync=()=>button.setAttribute('aria-pressed',String(state[id]))
    sync()
    button.onclick=()=>{
      state[id]=!state[id]
      sync()
      byId('pause').textContent=state.pause?'Resume':'Pause'
      byId('depth').textContent=state.depth?'Homestead':'Tapestry'
      if(id==='roof'||id==='growth'){
        try {localStorage.setItem(key,JSON.stringify({roof:state.roof,growth:state.growth}))}
        catch {warning()}
      }
      if(state.pause) paint(t,depth=Number(state.depth),shade=Number(state.cloud))
    }
  }
  byId('full').onclick=()=>canvas.requestFullscreen()
  document.onkeydown=e=>{
    if(e.repeat || e.target.tagName==='BUTTON' && e.code==='Space') return
    if(e.code==='Space'){e.preventDefault();byId('pause').click()}
    if(e.code==='KeyD') byId('depth').click()
  }
  const measure=monitor(byId('test'),output,()=>byId('depth').click())
  const approach=(value,target,step)=>Math.max(value-step,Math.min(value+step,Number(target)))
  function tick(now){
    const dt=Math.min(.07,(now-(previous??now))/1000)
    previous=now
    measure(now,state.pause)
    if(!state.pause){
      t+=dt
      depth=approach(depth,state.depth,dt/1.8)
      shade=approach(shade,state.cloud,dt/2)
      paint(t,depth,shade)
    }
    requestAnimationFrame(tick)
  }
  if(location.search==='?review'){
    window.review={paint,state,assets,alternate:rafters(yard,26)}
    paint(0,0,0)
  } else requestAnimationFrame(tick)
}
