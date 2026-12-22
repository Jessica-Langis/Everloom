// 10G.12 Manual lighting override. Presentation only: it hands the painters a
// copy of the observed scene whose sky, light and lamps are computed for another
// hour. The world, its clocks, weather, seasons, schedules and saves are never
// touched, and the director and ambience keep reading the real scene.
import {nightSky} from './night.mjs'
import {skyEvents} from './phenomena.mjs'
import {relightEnvironment} from './environment.mjs'

export const LIGHTING_OPTIONS=[['natural','Natural cycle'],['sunrise','Sunrise'],['daylight','Daylight'],['sunset','Sunset'],['night','Night']]
// Clock hours (midnight 0). Sunrise and sunset sit on the amber peak of the
// existing light curve (light offset +/-5.87).
export const LIGHTING_HOURS={sunrise:5.9,daylight:12,sunset:18.1,night:0}
export const LIGHTING_KEY='everloom.lighting'
export const LIGHTING_RATE=8 // clock hours per second while changing between selections

export const validLighting=mode=>LIGHTING_OPTIONS.some(([id])=>id===mode)
// Stored preference, validated. Anything unreadable means the default.
export function loadPreference(storage){
  try{const v=storage?.getItem(LIGHTING_KEY);return validLighting(v)?v:'natural'}catch{return 'natural'}
}
export function savePreference(storage,mode){
  try{if(mode==='natural')storage?.removeItem(LIGHTING_KEY);else storage?.setItem(LIGHTING_KEY,mode)}catch{}
}
const signedGap=(from,to)=>((to-from+36)%24)-12

export function createLighting(mode='natural'){
  let shown=null // hour being shown while an override or a transition is active
  const state={
    get mode(){return mode},
    get hour(){return shown},
    set(next){if(validLighting(next))mode=next},
    // Returns the scene to paint. With Natural cycle settled this is the very
    // same object, so nothing changes for ordinary play.
    scene(scene,dt=0){
      const real=scene.environment?.hour
      if(real==null)return scene
      const target=mode==='natural'?real:LIGHTING_HOURS[mode]
      if(shown==null){
        if(mode==='natural')return scene
        shown=real
      }
      const gap=signedGap(shown,target),step=LIGHTING_RATE*Math.max(0,dt)
      if(Math.abs(gap)<=step||Math.abs(gap)<1e-6){
        shown=target
        if(mode==='natural'){shown=null;return scene}
      }else shown=(shown+Math.sign(gap)*step+24)%24
      return relight(scene,shown)
    }
  }
  return state
}

export function relight(scene,hour){
  const sky=nightSky(scene,hour)
  const look={...scene,sky,environment:relightEnvironment(scene.environment,scene,hour),lightHour:hour}
  Object.assign(sky,skyEvents(look))
  return look
}
