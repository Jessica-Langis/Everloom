import {skyHash} from './night.mjs'
import {frameCount} from './animation.mjs'

// Castle activity (10D.1). Pure policy: it reads the existing era, life, hour
// and weather the population already resolves and keeps no state of its own.
// Positions are Kingdom plate units [x, ground, adult height], surveyed on the
// 800 x 450 plate. Ground is where the feet touch the terrace.

// Military presence by era. Prosperity stays restrained: one post and the
// gate attendant. Unrest adds the full garrison. Raids and falls keep only
// the gate. Empty eras never reach this code (no residents).
export const garrisonByEra=Object.freeze({
  prosperity:.25,unrest:.85,raid:.45,fall:.2,return:.3,restoration:.45,renaissance:.3
})
// Strain on the settlement (life.unrest, 0-1) raises presence. Each guard has
// its own stable threshold, so decline and recovery add or remove one at a time.
export function garrison(policy,life){
  const base=garrisonByEra[policy.era]??0
  return Math.min(1,base+.5*(life?.unrest??0))
}

export const posts=Object.freeze([
  {id:'post-a',at:[541,139,5.8],variant:'guardStand',frame:0,left:false,threshold:.1},
  {id:'post-b',at:[563,138,5.8],variant:'guardStand',frame:2,left:true,threshold:.45}
])

// A guard at a post stands still in all weather short of storm, and keeps to
// daylight hours handled by the population context.
export function post(entry,s,hour,stress,level){
  const spec=posts.find(q=>q.id===entry.p.id)
  if(!spec||level<spec.threshold||stress>=.7)return
  const [x,y,h]=spec.at
  const fade=Math.min(1,(hour-6.2)*3,(19.2-hour)*3,(.7-stress)*6)
  if(fade<=0)return
  return {x,y,h,animation:spec.variant,phase:spec.frame%frameCount(spec.variant),activity:'post',
    left:spec.left,destination:{x,y,h},opacity:fade}
}
