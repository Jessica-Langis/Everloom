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
    share:(life)=>life?life.farming:0},
  // Village life. Two neighbours leave opposite ends of the lane on the same
  // day clock (shared `key`), meet at the same spot and talk before going home.
  {id:'gossip-a',district:'kingdom',variant:'stroll',occupation:'villager',speed:3,key:11,
    path:[[97,229,7],[135,228,7]],stays:[{at:1,secs:45,animation:'talk',rate:.5,activity:'converse'}],
    start:[10,14],threshold:.3,maxStress:.35},
  {id:'gossip-b',district:'kingdom',variant:'walk',occupation:'villager',speed:3,key:11,
    path:[[174,226,7],[137,228,7]],stays:[{at:1,secs:45,animation:'reply',rate:.45,activity:'converse',left:true}],
    start:[10,14],threshold:.3,maxStress:.35,left:true},
  // A child comes out to play in the square after the lessons of the morning.
  {id:'child-b',district:'kingdom',variant:'child',occupation:'child',speed:4,
    path:[[150,224,4.5],[121,224,4.5]],stays:[{at:1,secs:90,animation:'play',rate:1.6,activity:'play'}],
    start:[11,15],threshold:.45,maxStress:.3,left:true}
])
export function everyday(entry,s,hour,stress,life,policy){
  const spec=village.find(q=>q.id===entry.p.id)
  return spec&&routine(spec,entry,s,hour,stress,life,policy)
}
