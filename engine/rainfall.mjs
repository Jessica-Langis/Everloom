import {synoptic} from './weather.mjs'

// Each four-minute interval has space for a shower and a dry margin.
// A wetter or drier air mass persists across many intervals. The shared
// synoptic state decides whether showers form at all, so calm spells last
// hours and storms bring sustained, heavier rain that overlaps windows.
function chance(seed,index) {
  let x=seed ^ Math.imul(index+1,0x9e3779b1)
  x=Math.imul(x^(x>>>16),0x85ebca6b)
  x=Math.imul(x^(x>>>13),0xc2b2ae35)
  return ((x^(x>>>16))>>>0)/4294967296
}

function ease(x) {
  x=Math.max(0,Math.min(1,x))
  return x*x*(3-2*x)
}

// Every window ends its rain and wet margin before the window after next,
// so two windows always suffice: start <= 78, duration <= 214, wet <= 344.
export function shower(seed,index,synopticFor=synoptic) {
  const hour=index/15
  const band=Math.floor(hour)
  const local=chance(seed^3571,band)*(1-ease(hour-band))
    +chance(seed^3571,band+1)*ease(hour-band)
  const air=synopticFor(seed,index*240+120)
  const wet=Math.min(1,.45*local+.55*air.precipitation+.3*air.storm)
  const start=index*240+20+chance(seed,index)*58
  const duration=52+wet*52+110*air.storm
  const likely=Math.min(.97,air.precipitation*(.45+.55*local)+.95*air.storm)
  const strength=chance(seed^817,index)<likely ? Math.min(1,.42+.58*wet+.2*air.storm) : 0
  return {start,duration,strength,storm:air.storm}
}

// Pass `synopticAt` as the third argument when `seconds` is calendar time.
export function rainfall(seed,seconds,synopticFor=synoptic) {
  const index=Math.floor(seconds/240)
  let rain=0,damp=0
  for(let i=index-1;i<=index;i++){
    const {start,duration,strength}=shower(seed,i,synopticFor)
    const age=seconds-start
    rain+=strength*ease(age/15)*ease((duration-age)/20)
    damp=Math.max(damp,strength*ease(age/38)*ease((duration+130-age)/130))
  }
  return {rain:Math.min(1,rain),damp}
}
