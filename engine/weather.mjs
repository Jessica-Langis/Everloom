import {meadowAt} from './meadow.mjs'
import {toWorld} from './timeline.mjs'

// Synoptic weather shared by every destination. A pure function of seed and
// world time: no stored state, catch-up loop or camera input. The existing
// four-minute shower schedule in rainfall.mjs reads it, so wildlife plans,
// ground history, sound and painting all follow the same air mass.
//
// Moisture drifts through irregular smooth weatherNoise on two timescales (about two
// hours and forty minutes), giving clear, cloudy, overcast and rainy spells of
// varying length without a repeating cycle. Storms are separate rare episodes:
// at most one in a three-hour epoch and never in consecutive epochs, so each
// storm is followed by calm. Season shifts moisture and storm likelihood.
// All timings are provisional, like the other accelerated clocks.
export const stormEpoch=10800
const weatherSlowKnot=7200,weatherFastKnot=2100

function weatherHash(seed,i){
  let x=(seed>>>0)^Math.imul(i+1,0x9e3779b1)
  x=Math.imul(x^(x>>>16),0x85ebca6b)
  x=Math.imul(x^(x>>>13),0xc2b2ae35)
  return ((x^(x>>>16))>>>0)/4294967296
}
const weatherClamp=x=>x<0?0:x>1?1:x
export const weatherEase=x=>{const u=weatherClamp(x);return u*u*(3-2*u)}
const weatherBump=(phase,centre,width)=>{
  const d=Math.abs(phase-centre),wrap=Math.min(d,1-d)
  return weatherEase(1-wrap/width)
}

// Catmull-Rom through hashed knots: continuous slope, no plateaus at knots.
function weatherNoise(seed,x){
  const i=Math.floor(x),f=x-i
  const p0=weatherHash(seed,i-1),p1=weatherHash(seed,i),p2=weatherHash(seed,i+1),p3=weatherHash(seed,i+2)
  return .5*(2*p1+(-p0+p2)*f+(2*p0-5*p1+4*p2-p3)*f*f+(-p0+3*p1-3*p2+p3)*f*f*f)
}

// Season: 0 early spring, .375 midsummer, .625 autumn, .875 midwinter,
// matching the temperature curve in environment.mjs.
export function seasonalClimate(phase){
  return {
    // Wetter autumn and winter, drier early summer.
    moisture:.015+.09*Math.cos(2*Math.PI*(phase-.7)),
    // Summer convection and autumn gales. Winter storms are uncommon.
    storm:.05+.13*weatherBump(phase,.42,.2)+.14*weatherBump(phase,.68,.14),
    // Still, humid autumn and winter air favours fog.
    fog:.55+.45*weatherBump(phase,.8,.3)
  }
}

function stormIn(seed,epoch){
  const mid=(epoch+.5)*stormEpoch
  const chance=seasonalClimate(meadowAt(seed,mid).phase).storm
  return weatherHash(seed^0x5f0d,epoch)<chance
}

// The episode for one epoch, or null. Never two epochs in a row.
export function stormEpisode(seed,epoch){
  if(!stormIn(seed,epoch) || stormIn(seed,epoch-1))return null
  const r=i=>weatherHash(seed^0x2c1b,epoch*8+i)
  const start=epoch*stormEpoch+1200+4800*r(0)
  const build=900+600*r(1),mature=600+900*r(2),decay=900+300*r(3)
  return {start,build,mature,decay,end:start+build+mature+decay,peak:.7+.3*r(4)}
}

function stormLevel(seed,t){
  const epoch=Math.floor(t/stormEpoch)
  let storm=0,after=0,front=0
  for(const e of [epoch-1,epoch]){
    const s=stormEpisode(seed,e)
    if(!s)continue
    const age=t-s.start
    const level=weatherEase(age/s.build)*weatherEase((s.end-t)/s.decay)*s.peak
    storm=Math.max(storm,level)
    // The front's cloud and moisture arrive before the storm and linger
    // after it, so overcast skies form and break gradually.
    front=Math.max(front,weatherEase((age+900)/(s.build+900))*weatherEase((s.end+1800-t)/(s.decay+1800)))
    // Clearer air follows the front for about forty minutes.
    const since=t-(s.end-s.decay*.5)
    if(since>0)after=Math.max(after,weatherEase(1-since/2400)*weatherEase(since/1200))
  }
  return {storm,after,front}
}

// Assignment 6C: how strongly foliage answers the shared gusts. Synoptic
// wind runs from 0.8 in clear calm spells through 1.05 in rainy air to
// about 1.55 at a storm's peak. The drive is 0.75 (gentle), 1 (the motion
// tuned before 6C) and 1.6 (gale). Bounded, so nothing whips or flips.
export function windDrive(weather){
  const w=weather?.wind
  if(!Number.isFinite(w))return 1
  return w<1.05?.75+(Math.max(.8,w)-.8):1+1.2*Math.min(.5,w-1.05)
}

// `synopticAt` takes calendar seconds; `synoptic` takes physical seconds.
export const synoptic=(seed,t)=>synopticAt(seed,toWorld(t))
export function synopticAt(seed,t){
  const phase=meadowAt(seed,t).phase
  const climate=seasonalClimate(phase)
  const raw=.62*weatherNoise(seed^0x41c3,t/weatherSlowKnot)+.38*weatherNoise(seed^0x1d8f,t/weatherFastKnot)
  const {storm,after,front}=stormLevel(seed,t)
  let moisture=weatherClamp(raw+climate.moisture-.2*after)
  // An approaching storm draws the air mass towards saturation, continuously.
  moisture=Math.max(moisture,moisture+(.6+.4*storm-moisture)*front)
  const cover=weatherEase((moisture-.2)/.5)
  const precipitation=weatherEase((moisture-.5)/.28)
  // Humid but not raining, mostly in calm spells. Storm winds clear it.
  const fog=climate.fog*weatherEase(1-Math.abs(moisture-.55)/.16)*(1-storm)
  const wind=.8+.25*weatherEase((moisture-.35)/.45)+.5*storm
  const state=storm>.45?'storm':precipitation>.45?'rain':cover>.68?'overcast':cover>.32?'cloudy':'clear'
  return {moisture,cover,precipitation,storm,after,fog,wind,state,phase}
}
