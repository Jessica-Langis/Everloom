import {renderer,loadPaintings} from './renderer.mjs'
import {hareLife} from './hare-life.mjs'
import {wildlife} from './ecology.mjs'
import {seasonFor} from './meadow.mjs'

const canvas=document.querySelector('canvas')
const draw=renderer(canvas,await loadPaintings())
const label=document.querySelector('output')
const slider=document.querySelector('input')
const byId=id=>document.getElementById(id)
const layer=byId('layer'), action=byId('action'), play=byId('play')
let depth=1, time=0, block=0, last, running=true
function playback(active){
  running=active
  play.textContent=running?'Pause':'Play'
}
function selectSite(value){
  depth=value
  layer.hidden=depth!==1
  action.hidden=depth!==2
  byId('coast').setAttribute('aria-pressed',depth===1)
  byId('yard').setAttribute('aria-pressed',depth===2)
  byId('note').textContent=depth===1?'Select a layer to isolate its movement. Drag the timeline to hold a moment.':
    'These are real intervals from one seeded world. Select a behavior to pause just as it begins.'
  block=0
  time=depth===2?76:0
  layer.value=action.value=''
  playback(true)
}
byId('coast').onclick=()=>selectSite(1)
byId('yard').onclick=()=>selectSite(2)
play.onclick=()=>playback(!running)
slider.oninput=()=>{time=block*330+slider.valueAsNumber; playback(false)}
action.onchange=()=>{
  if(!action.value)return
  for(let i=0;i<100;i++){
    const found=hareLife.plan(2,i).find(a=>a.kind===action.value)
    if(found){
      time=found.start+.08
      block=i
      playback(false)
      action.value=''
      break
    }
  }
}
function tick(now){
  if(running)time+=Math.min(.1,(now-(last??now))/1000)
  last=now
  block=Math.floor(time/330)
  slider.value=time%330
  const scene={seconds:time,...wildlife(2,time)}
  Object.assign(scene,seasonFor(scene,0,8*86400))
  if(depth===1 && layer.value){
    scene.coastLayer=layer.value
    scene.rain=scene.damp=0
    scene.isolate=true
  }
  label.textContent=(depth===1?'Untamed Coast':scene.hare?.kind??'Out of sight')+' · '+time.toFixed(1)+' s'
  draw(depth,scene)
  requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
