import {toWorld,worldShift,worldLunar,worldRate,dayLength,hourLength} from './timeline.mjs'
// The existing world starts at 08:00. Every evening and its following
// morning share a date. Calendar boundaries fall in full daylight.
const duskEase=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function skyHash(seed,i){
  let k=seed^Math.imul(i+1,0x9e3779b1)
  k=Math.imul(k^(k>>>16),0x85ebca6b)
  k=Math.imul(k^(k>>>13),0xc2b2ae35)
  return ((k^(k>>>16))>>>0)/4294967296
}
// Pure lighting phase shared by planners and the painter. No clock mutation.
// A light cycle is one 24-hour world day. `...At` takes calendar seconds; the
// plain names take physical seconds and read the installed timeline.
export const lightOffsetAt=w=>((w+worldShift())%dayLength)/hourLength-16
export const lightOffset=seconds=>lightOffsetAt(toWorld(seconds))
export const visibleNightAt=w=>duskEase((5.55-Math.abs(lightOffsetAt(w)))/1.61)
export const visibleNight=seconds=>visibleNightAt(toWorld(seconds))
// Calendar date and hour (0-24, midnight 0) of a physical instant.
// Real seconds since the civil day began, at the current world speed.
export const dayTime=seconds=>(((toWorld(seconds)+worldShift()+dayLength/3)%dayLength)+dayLength)%dayLength/worldRate()
export const civilDay=seconds=>Math.floor((toWorld(seconds)+worldShift()+dayLength/3)/dayLength)
export const hourOfDay=seconds=>(lightOffset(seconds)+24)%24
// Visual lighting override (10G.12): a clock hour (0-24, midnight 0) may stand in
// for the simulated hour when the sky is painted. Date, moon phase, weather and
// every schedule keep reading the real clock.
export const offsetOfHour=hour=>{const x=((hour%24)+24)%24;return x<8?x:x-24}
export const visibleNightOfOffset=h=>duskEase((5.55-Math.abs(h))/1.61)
export function nightSky(scene,shownHour=null){
  const {seconds:t,seed,environment:e}=scene
  // One light cycle per world day. Light, moon and nightly events follow the
  // calendar; the shimmer of cloud edges stays on physical time.
  const w=toWorld(t)
  const day=Math.floor((w+worldShift())/dayLength),h=shownHour==null?lightOffsetAt(w):offsetOfHour(shownHour)
  const random=i=>skyHash(seed^Math.imul(day+1,7117),i)
  const edge=Math.abs(h)
  const shade=duskEase((7.7-edge)/3.55)
  const amber=duskEase(1-Math.abs(edge-5.87)/1.61)
  const night=shownHour==null?visibleNightAt(w):visibleNightOfOffset(h)
  const phase=((w/dayLength+seed%28+4.4+worldLunar())%28)/28
  const lit=.5-.5*Math.cos(phase*Math.PI*2)
  const arc=h-3.8*Math.sin((phase-.5)*Math.PI*2)
  const altitude=duskEase((5.4-Math.abs(arc))/2.4)
  // Synoptic cover sets the mean. A missing air mass reproduces the old mean.
  const cover=e.weather?.cover??.48
  const cloud=duskEase(.06+.48*cover+.18*Math.sin(t/61)+.13*Math.sin(t/17)+.87*scene.rain+.22*scene.damp)
  const clear=1-cloud
  const moon=lit*altitude*clear*shade
  const warmth=duskEase((e.sites[2].temperature-7)/9)
  // Fireflies: warm early-summer nights, humid and calm, never in rain.
  const season=scene.plants?.[0]?.phase??.375
  const summer=duskEase(1-Math.abs(season-.4)/.2)
  const calm=1-.55*Math.min(1,e.sites[2].wind)
  const flies=night*warmth*(1-scene.rain)*duskEase((6.1-edge)/1.6)*duskEase((2.4-h)/3.4)*
    summer*calm*(.75+.25*Math.min(1,scene.damp+e.history.soil))
  // Each night draws its own events. Aurora and meteor showers may span
  // consecutive nights, as real geomagnetic storms and showers do.
  const event=(i,chance,width)=>random(i)<chance?duskEase(1-Math.abs(h-(random(i+1)-.5)*6)/width):0
  // Aurora favours the long nights either side of midwinter. Meteor
  // showers favour two annual windows, late summer and early winter.
  // The earlier year-round chances remain the baseline.
  const dark=.055+.035*duskEase(1-Math.abs(season-.875)/.3)
  const meteors=.075+.2*duskEase(1-Math.abs(season-.55)/.05)+.16*duskEase(1-Math.abs(season-.93)/.04)
  const aurora=night*clear*event(0,dark,.62)*(1-.66*moon)
  const shower=night*clear*event(2,meteors,.42)
  const plankton=night*warmth*(1-scene.rain)*event(4,.14,1.3)*(1-.7*moon)
  const mist=shade*(.15+.62*e.history.soil+.2*scene.damp)*(1-.65*scene.rain)
  const veil=moon*event(6,.12,.88)*mist
  return {shade,amber,night,phase,lit,arc,moon,altitude,clear,flies,aurora,shower,plankton,mist,veil}
}

export function nocturnalInterest(s,i){
  if(!s.sky)return 0
  const {amber,moon,flies,night,aurora,plankton,shower,veil}=s.sky
  const sky=i<2
  return Math.min(.29,.06*amber+.036*moon+.045*night*(1-night)+
    (sky?.29*aurora+.25*shower:.086*flies)+(i===1?.37*plankton:0)+.22*veil)
}
