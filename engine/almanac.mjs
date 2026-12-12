import {createWorld,advance,observe} from './world.mjs'
import {seasonFor} from './meadow.mjs'
import {renderer,loadPaintings} from './renderer.mjs'

const canvas=document.querySelector('canvas')
const slider=document.querySelector('input')
const play=document.querySelector('#play')
const label=document.querySelector('output')
const draw=renderer(canvas,await loadPaintings())
const reference=createWorld(0,0)
let day=2,playing=true,last,seconds=0
let depth=1
let condition=observe(reference)
function choices(attribute,select){
  const buttons=document.querySelectorAll('[data-'+attribute+']')
  for(const button of buttons) button.onclick=()=>{
    for(const item of buttons) item.setAttribute('aria-pressed',String(item===button))
    select(Number(button.dataset[attribute]))
  }
}
choices('depth',value=>{depth=value})
choices('age',days=>{
  hold(day)
  condition=observe(advance(reference,days*86400000))
})
function hold(value){
  day=value
  playing=false
  play.textContent='Play year'
}
slider.oninput=()=>hold(slider.valueAsNumber)
for(const b of document.querySelectorAll('[data-day]')) b.onclick=()=>hold(Number(b.dataset.day))
play.onclick=()=>{
  playing=!playing
  play.textContent=playing?'Hold season':'Play year'
}
function tick(now){
  const dt=Math.min(.1,(now-(last??now))/1000)
  last=now
  seconds+=dt
  if(playing) day=(day+dt*.7)%28
  slider.value=day
  label.textContent='DAY '+(Math.floor(day)%28+1)+' / 28'
  // Replay the same dry interval on the normal motion clock. Only the
  // plants advance on the slider, independent of the user's saved world.
  const scene=observe(advance(reference,Math.round(1000*(seconds%110+130))))
  Object.assign(scene,seasonFor(scene,0,day*86400))
  scene.growth=condition.growth
  scene.roof=condition.roof
  draw(depth,scene)
  requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
