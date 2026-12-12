import {coastalWeather,cloudShadow} from './weather.js'
import {load, sprite, silhouette, rafters, patch} from './layers.js'
import {createHare} from './hare.js'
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
const hare = createHare(sheet)
const grass = sprite(atlas,22,615,610,561)
const shadow = silhouette(grass)
const assets = {
  damage:patch(aged,373,104,80,60,'M378 151 L397 127 414 122 420 114 451 110 447 126 419 145Z'),
  growth:patch(aged,262,166,110,110,'M265 236 L280 215 293 181 341 170 345 184 334 190 334 218 368 218 359 246 319 272 287 250Z')
}
const water = new Path2D('M639 413 Q685 406 738 395 L800 388 V440 L737 443Z')

function pool(t,gust) {
  ctx.save()
  ctx.clip(water)
  for(let i=0;i<18;i++){
    const y=391+3*i
    const offset = (1+.55*gust)*(1.4*Math.sin(t*2.1+i*.83)+.55*Math.sin(i+t*3.2))
    ctx.drawImage(yard,620*2.09,y*2.09,180*2.09,6.27,620+offset,y,180,3)
  }
  ctx.restore()
}

function clump(x,y,w,h,t,shade,gust) {
  const wind = gust*.04+.027*Math.sin(t*1.8-x*.02)+.012*Math.sin(t*3.4+x)
  ctx.save()
  ctx.translate(x,y)
  ctx.save()
  ctx.globalAlpha = .42-.24*shade
  ctx.transform(1,0,-.58,-.17,0,0)
  ctx.drawImage(shadow,-w/2,-h,w,h)
  ctx.restore()
  ctx.transform(1,0,-wind,1,0,0)
  ctx.drawImage(grass,-w/2,-h,w,h)
  ctx.restore()
}

function paint(t,depth,shade) {
  ctx.setTransform(2.4,0,0,2.4,0,0)
  const front=state.weather ? coastalWeather(t) : null
  const gust=x=>front?.gust(x) ?? 0
  const shadowAt=(x,y)=>shade+(1-shade)*(front?.cover(x,y) ?? 0)
  const mix = depth*depth*(3-2*depth)
  if (mix<1) {
    ctx.drawImage(yard,0,0,800,450)
    if(state.roof) ctx.drawImage(assets.damage,373,104,80,60)
    if(state.growth) {
      ctx.drawImage(assets.growth,262,166,110,110)
      clump(363,290,42,27,t,shadowAt(363,290),gust(363))
    }
    pool(t,gust(740))
    hare(ctx,t,state.rig,shadowAt)
    ctx.save()
    // Keep faint stray alpha above the tallest seed head off the walls.
    ctx.beginPath()
    ctx.rect(0,295,800,155)
    ctx.clip()
    ctx.translate(0,455)
    const breeze=.034*gust(552)+.021*Math.sin(1.37*t)+.009*Math.sin(t*3.17)
    ctx.transform(1,0,-breeze,1,0,0)
    ctx.drawImage(verge,-6,-293,812,293)
    ctx.restore()
  }
  if (mix>0) {
    ctx.save()
    ctx.globalAlpha = mix
    // Hold the roof break in register while the surrounding weave recedes.
    const scale = 1+1.10*(1-mix)
    ctx.translate(446+63*(1-mix),291-170*(1-mix))
    ctx.scale(scale,scale)
    ctx.drawImage(coast,-446,-291,800,450)
    if(state.roof) ctx.drawImage(assets.damage,-25,-4,17,13)
    if(state.growth) ctx.drawImage(assets.growth,-40,6,13,9)
    ctx.restore()
  }
  if(front) cloudShadow(ctx,front.centre)
  if(shade>0){
    const wash=ctx.createLinearGradient(0,0,650,450)
    wash.addColorStop(0,'#a8b7c633')
    wash.addColorStop(.6,'#26355366')
    wash.addColorStop(1,'#13263f88')
    ctx.globalAlpha=shade
    ctx.fillStyle=wash
    ctx.fillRect(0,0,800,450)
    ctx.globalAlpha=1
  }
}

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
