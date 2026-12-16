import {hareLife} from './hare-life.mjs'
import {rainfall} from './rainfall.mjs'
import {coastalWeather} from '../study/weather.js'
import {synoptic} from './weather.mjs'

function variation(seed,window) {
  let v=seed ^ Math.imul(window+1,0x9e3779b1)
  v=Math.imul(v^(v>>>16),0x7feb352d)
  v=Math.imul(v^(v>>>15),0x846ca68b)
  return (v^(v>>>16))>>>0
}

export function wildlife(seed,seconds) {
  const hare=hareLife.sample(seed,seconds)
  return {
    ...rainfall(seed,seconds),
    leaf:fallingLeaf(seed,seconds),
    hare,
    // The shared gust, scaled by the air mass and kept within its old range.
    wind:Math.min(1.56,coastalWeather(seconds).gust(552)*synoptic(seed,seconds).wind)
  }
}

// A leaf from the right-hand canopy. Sample the gust at release so that
// opening the yard mid-flight never changes its landing point.
export function fallingLeaf(seed,seconds) {
  const n=Math.floor(seconds/28)
  const bits=variation(seed^0x7162,n)
  const start=n*28+1+bits%8
  const wind=coastalWeather(start).gust(710)
  const elapsed=seconds-start
  if(wind<.18 || elapsed<0 || elapsed>15) return null
  const fall=5+((bits>>>8)%3)
  const x=715+((bits>>>16)%42)
  const progress=Math.min(1,elapsed/fall)
  const drift=Math.min(1,(1-progress)*5)
  const floating=Math.max(0,elapsed-fall)
  return {
    x:x+drift*(14*Math.sin(elapsed*3)-wind*35*(1-progress))+floating*.7,
    y:58+progress*358+drift*4*Math.sin(elapsed*5),
    rotation:Math.sin(elapsed*3)*drift+.15,
    opacity:Math.min(1,elapsed*2,(15-elapsed)/3),
    floating
  }
}
