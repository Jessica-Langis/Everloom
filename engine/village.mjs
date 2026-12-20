import {routine,ordinary} from './routines.mjs'

// Everyday civilization (10D.3): who does what, where and when. Specs only.
// Routes are on the same plates as population.mjs routes. Presence follows
// `ordinary` (residents, reduced by unrest) unless a spec overrides it.
const produce=[[827,215,5],[858,215,5],[885,213,5],[913,213,5]]
export const village=Object.freeze([
  // Agriculture. Sacks go from the field edge to the village barn during harvest
  // and summer; the carrier is not seen again until the next day.
  {id:'harvest-carrier',district:'panorama',variant:'millCarry',occupation:'farmer',speed:1.5,strides:1.25,
    path:produce,oneway:true,left:true,start:[7,9.5],threshold:.35,gain:1.6,maxStress:.4,seasons:6,
    share:(life)=>life?life.farming:0}
])
export function everyday(entry,s,hour,stress,life,policy){
  const spec=village.find(q=>q.id===entry.p.id)
  return spec&&routine(spec,entry,s,hour,stress,life,policy)
}
