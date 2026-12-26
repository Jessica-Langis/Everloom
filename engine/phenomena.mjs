import {lightOffsetAt,skyHash} from './night.mjs'
import {toWorld,worldShift,dayLength} from './timeline.mjs'
import {shower} from './rainfall.mjs'
import {synoptic,weatherEase} from './weather.mjs'

// Optional Assignment 5 sky envelopes (lightning, rainbow, doubleRainbow,
// halo) derived from the weather actually present. Pure functions of seed and
// world time: nothing is stored, queued or replayed, so long sessions, tab
// suspension and offline absence need no catch-up. Eligibility is necessary
// but never sufficient: a seeded draw keeps each event a discovery.

// Sun height from the visible light clock: 0 at the dawn and dusk edges of
// full daylight, 1 at midday. Day spans light offsets 7.7 → 8 → -16 → -7.7.
// `...At` takes calendar seconds, the plain name physical seconds.
export const sunElevation=seconds=>sunElevationAt(toWorld(seconds))
export function sunElevationAt(world){
  const clock=(lightOffsetAt(world)-7.7+24)%24
  return clock<8.6?Math.sin(Math.PI*clock/8.6):0
}

// Lightning: only in a mature storm. One possible strike in each 17-second
// slot at an offset of 1-9 seconds, so two flashes are at least 9 s apart.
const lightningSlot=17
export function lightningAt(seed,t,storm){
  const level=weatherEase((storm-.5)/.35)
  if(!level)return 0
  const n=Math.floor(t/lightningSlot)
  let flash=0
  for(const slot of [n-1,n]){
    if(skyHash(seed^0x6c17,slot)>=.55*level)continue
    const dt=t-(slot*lightningSlot+1+8*skyHash(seed^0x3a51,slot))
    if(dt<0||dt>.9)continue
    // A bright return stroke and a weaker restrike, as in a real flash.
    const pulse=Math.exp(-dt/.08)+(dt>.17?.7*Math.exp(-(dt-.17)/.11):0)
    flash=Math.max(flash,Math.min(1,pulse)*(.55+.45*level)*weatherEase((.9-dt)/.2))
  }
  return flash
}

// Rainbows: the trailing edge of a passing shower while a low or moderate sun
// breaks through. Only some showers are drawn to produce one; a quarter of
// those carry a faint secondary bow. Spring and summer showers favour them.
function bowFrom(seed,index,t){
  const s=shower(seed,index)
  if(!s.strength)return null
  const phase=synoptic(seed,s.start).phase
  const season=.6+.6*weatherEase(1-Math.abs(phase-.3)/.3)
  if(skyHash(seed^0x7b0e,index)>=.22*season)return null
  const age=t-s.start
  const trailing=weatherEase((age-(s.duration-30))/14)*weatherEase((s.duration+50-age)/22)
  if(!trailing)return null
  return {level:trailing*(.55+.45*s.strength),double:skyHash(seed^0x0d0b,index)<.25}
}
export function rainbowAt(seed,t,rain,cover,shade){
  const elevation=sunElevation(t)
  const sun=(1-shade)*weatherEase((elevation-.05)/.12)*weatherEase((.72-elevation)/.15)
  // The observer needs sunlight: heavy rain overhead or full cloud hides it.
  const light=sun*weatherEase((.6-rain)/.3)*weatherEase((1.02-cover)/.22)
  if(light<=0)return {rainbow:0,doubleRainbow:false}
  const index=Math.floor(t/240)
  let rainbow=0,double=false
  for(const i of [index-1,index]){
    const bow=bowFrom(seed,i,t)
    if(!bow)continue
    const level=bow.level*light
    if(level>rainbow){rainbow=level;double=bow.double}
  }
  return {rainbow:Math.min(1,rainbow),doubleRainbow:rainbow>0&&double}
}

// Lunar halo: a bright, high moon seen through thin high cloud, usually as a
// front approaches. At most every other night; most eligible nights pass.
function haloNight(seed,day){
  return skyHash(seed^0x4a10,day)<.3
}
export function haloAt(seed,t,sky,rain,cover){
  const day=Math.floor((toWorld(t)+worldShift())/dayLength)
  if(!haloNight(seed,day)||haloNight(seed,day-1))return 0
  const veil=weatherEase(1-Math.abs(cover-.52)/.24)
  if(!veil||!sky.night)return 0
  const rising=weatherEase((synoptic(seed,t+1800).moisture-synoptic(seed,t).moisture)/.05)
  return Math.min(1,sky.night*weatherEase((sky.lit-.35)/.25)*weatherEase(sky.altitude/.5)*
    veil*(.45+.55*rising)*weatherEase((.04-rain)/.04))
}

export function skyEvents(scene){
  const {seed,seconds:t,rain=0,sky,environment:e}=scene
  const weather=e?.weather
  if(!sky||!weather||!Number.isFinite(t))return {lightning:0,rainbow:0,doubleRainbow:false,halo:0}
  const lightning=lightningAt(seed,t,weather.storm)*weatherEase(rain/.2)
  return {lightning,...rainbowAt(seed,t,rain,weather.cover,sky.shade),
    halo:haloAt(seed,t,sky,rain,weather.cover)}
}

// Destinations whose paintings show these events. Grove and underwater
// views have no open sky; only a distant lightning flash reaches the Grove.
export function showsSky(view){
  return Boolean(view) && !view.water && view.id!=='grove' && view.id!=='springShoreline'
}

// Bounded observer interest in an event under way. Lightning counts the storm,
// not individual flashes, so the observer watches weather rather than chasing.
export function phenomenonInterest(scene,view){
  const k=scene.sky,w=scene.environment?.weather
  if(!k||!w)return 0
  if(!showsSky(view))return view?.id==='grove'?.05*w.storm:0
  return Math.min(.24,.22*(k.rainbow??0)+(k.doubleRainbow?.05:0)+.16*(k.halo??0)+
    .1*weatherEase((w.storm-.4)/.4))
}
