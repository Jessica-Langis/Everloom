import {visibleNight,lightOffset} from './night.mjs'
import {toWorld} from './timeline.mjs'
// Seasonal time is separate from the much faster local weather cycle.
// A year is 112 world days (four seasons of 28). In calendar seconds, which pass
// four per world-second-per-real-second at the default 4x speed, that is 28 units
// of 86,400. Roots survive winter and regrow the next spring.
const daySeconds=86400
const yearSeconds=28*daySeconds
function abundance(seed,year){
  let x=seed^Math.imul(year+1,0x45d9f3b)
  x=Math.imul(x^(x>>>16),0x45d9f3b)
  return .72+.28*((x^(x>>>16))>>>0)/4294967296
}

// `meadowAt` takes calendar seconds; `meadow` takes physical seconds.
export const meadow=(seed,seconds)=>meadowAt(seed,toWorld(seconds))
export function meadowAt(seed,seconds) {
  const shifted=seconds+(seed%7)*daySeconds
  const year=Math.floor(shifted/yearSeconds)
  const phase=shifted/yearSeconds-year
  const pulse=(centre,width)=>{
    const distance=Math.abs(phase-centre)
    return Math.max(0,1-Math.min(distance,1-distance)/width)**2*
      (1+2*Math.min(distance,1-distance)/width)
  }
  const vigor=abundance(seed,year)
  const bloom=pulse(.28,.26)*vigor
  const seedheads=pulse(.61,.27)*vigor
  const foliage=pulse(.18,.18)
  const winter=pulse(.875,.22)
  return {year,phase,bloom,seedheads,foliage,winter}
}

// Tiny visitors move between flowering umbels. A bounding hare briefly
// scatters them. All movements can be reconstructed from a saved instant.
export function visitors(meadow,seconds,rain,wind,hare) {
  const hour=(lightOffset(seconds)+24)%24
  const daylight=Math.max(0,Math.min(1,hour-5,20-hour))
  const light=1-visibleNight(seconds)
  const activity=light*daylight*Math.max(0,Math.min(1,(meadow.bloom-.08)*2))
    *Math.max(0,1-3*rain)*Math.max(0,1-.85*wind)
  if(!activity) return []
  const answer=[]
  const height=j=>patches[j].y-patches[j].h*.84
  for(let i=0;i<3;i++){
    const t=seconds/(5+i*.7)+i*.365
    const phase=t%1
    const from=Math.floor(t)%3
    const a=Math.min(1,phase*1.75)
    const progress=a*a*(3-2*a)
    const x=patches[from].x+progress*(patches[(from+1)%3].x-patches[from].x)
    let alarm=0
    if(hare){
      const distance=Math.hypot(x-hare.x,height(from)-hare.y)
      alarm=Math.max(0,1-distance/86)
    }
    const y=height(from)+progress*(height((from+1)%3)-height(from))
    answer.push({y,x:x+4*Math.sin(t*15),rise:32*4*progress*(1-progress)+23*alarm,
      opacity:activity*Math.max(0,Math.min(1,meadow.bloom*4-i))})
  }
  return answer
}

// Uniform local scale keeps the root coordinates and aspect ratios intact.
const vergeScale=.86
export const patches=[
  {x:155,y:404,w:117,h:64,delay:0},
  {x:300,y:396,w:78,h:53,delay:-1},
  {x:553,y:386,w:111,h:44,delay:1.2}
].map(p=>({...p,w:p.w*vergeScale,h:p.h*vergeScale}))

export function seasonFor(scene,seed,seasonSeconds){
  const plants=patches.map(p=>meadowAt(seed,toWorld(seasonSeconds)-p.delay*daySeconds))
  return {plants,insects:visitors(plants[0],scene.seconds,scene.rain,scene.wind,scene.hare)}
}
