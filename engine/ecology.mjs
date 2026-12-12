import {rainfall} from './rainfall.mjs'
import {coastalWeather} from '../study/weather.js'

// Each window has room for an entire crossing including both offscreen ends.
// Address windows directly so a long absence costs the same as a short one.
const windowSeconds=44
function variation(seed,window) {
  let v=seed ^ Math.imul(window+1,0x9e3779b1)
  v=Math.imul(v^(v>>>16),0x7feb352d)
  v=Math.imul(v^(v>>>15),0x846ca68b)
  return (v^(v>>>16))>>>0
}

export function crossing(seed,window) {
  const bits=variation(seed,window)
  const approach=window*windowSeconds+2+bits%16
  const gust=coastalWeather(approach).gust(280)
  const wet=rainfall(seed,approach).rain>.45
  const exposed=gust>.66 || wet
  const start=approach+(wet?9:exposed?4:0)
  const pause=exposed?0:4+((bits>>>8)%6)
  const stop=6+((bits>>>16)%5)
  const pace=exposed?.51:.56+((bits>>>20)%7)*.01
  // Address quiet intervals without scanning back through previous visits.
  const choice=bits%100
  const quiet=choice>=30 && choice<68
  const reverse=Boolean(bits&0x80000)
  const lane=(bits>>>25)%3
  const listen=.8+((bits>>>12)%30)*.1
  return {start,wet,pause,stop,pace,quiet,reverse,lane,listen,end:start+17*pace+pause}
}

export function wildlife(seed,seconds) {
  const window=Math.floor(seconds/windowSeconds)
  const visit=crossing(seed,window)
  const active=!visit.quiet && seconds>=visit.start && seconds<visit.end
  const next=seconds<visit.end?visit:crossing(seed,window+1)
  return {
    ...rainfall(seed,seconds),
    leaf:fallingLeaf(seed,seconds),
    hare:active?{...visit,elapsed:seconds-visit.start}:null,
    arrival:next.quiet ? Infinity : next.start-seconds,
    wind:coastalWeather(seconds).gust(552)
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
