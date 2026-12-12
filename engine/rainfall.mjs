// Each four-minute interval has space for a shower and a dry margin.
// A wetter or drier air mass persists across many intervals.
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

function shower(seed,index) {
  const hour=index/15
  const band=Math.floor(hour)
  const wet=chance(seed^3571,band)*(1-ease(hour-band))
    +chance(seed^3571,band+1)*ease(hour-band)
  const start=index*240+20+chance(seed,index)*58
  const duration=52+wet*52
  const strength=chance(seed^817,index)<.28+.62*wet ? .42+.58*wet : 0
  return {start,duration,strength}
}

export function rainfall(seed,seconds) {
  const index=Math.floor(seconds/240)
  let rain=0,damp=0
  for(let i=index-1;i<=index;i++){
    const {start,duration,strength}=shower(seed,i)
    const age=seconds-start
    rain+=strength*ease(age/15)*ease((duration-age)/20)
    damp=Math.max(damp,strength*ease(age/38)*ease((duration+130-age)/130))
  }
  return {rain,damp}
}
