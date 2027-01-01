import {milling} from './hearth.mjs'
import {routine,ordinary} from './routines.mjs'
import {household} from './household.mjs'

// Everyday civilization (10D.3): who does what, where and when. Specs only.
// Routes are on the same plates as population.mjs routes. Presence follows
// `ordinary` (residents, reduced by unrest) unless a spec overrides it.
const ledge=[[582,138,6.5],[600,136.5,6.5],[626,133.5,6.5]]
const nobility=(life,policy)=>life&&policy.festivals?life.residents*(1-life.unrest):0
const produce=[[827,215,5],[858,215,5],[885,213,5],[913,213,5]]
export const village=Object.freeze([
  ...household,
  // Agriculture. Sacks go from the field edge to the village barn during harvest
  // and summer; the carrier is not seen again until the next day.
  {id:'harvest-carrier',district:'panorama',variant:'millCarry',occupation:'farmer',speed:1.5,strides:1.25,
    path:produce,oneway:true,left:true,start:[7,9.5],threshold:.35,gain:1.6,maxStress:.4,seasons:6,
    share:(life)=>life?life.farming:0},
  // Village life. Two neighbours leave opposite ends of the lane on the same
  // day clock (shared `key`), meet at the same spot and talk before going home.
  {id:'gossip-a',district:'kingdom',variant:'stroll',occupation:'villager',speed:3,key:11,meeting:true,
    path:[[175,232,7],[191,231,7]],stays:[{at:1,secs:45,animation:'talk',rate:.5,activity:'converse'}],
    start:[10,14],threshold:.3,maxStress:.35},
  {id:'gossip-b',district:'kingdom',variant:'walk',occupation:'villager',speed:3,key:11,meeting:true,
    path:[[213,229,7],[197,230,7]],stays:[{at:1,secs:45,animation:'reply',rate:.45,activity:'converse',left:true}],
    start:[10,14],threshold:.3,maxStress:.35,left:true},
  // A child comes out to play in the square after the lessons of the morning.
  {id:'child-b',district:'kingdom',variant:'child',occupation:'child',speed:4,
    path:[[206,229,4.5],[186,232,4.5]],stays:[{at:1,secs:90,animation:'play',rate:1.6,activity:'play'}],
    start:[11,15],threshold:.45,maxStress:.3,left:true},
  // Mill worker at the shore mill: carries a sack of flour out along the mill path
  // while the wheel turns (life.mill), mornings only. No smith: the only smith art
  // has a fixed forge baked in (10E).
  {id:'mill-hand',district:'coast',variant:'millCarry',occupation:'miller',speed:2.2,strides:1.25,
    path:[[239,250,7],[213,266,8],[201,281,9],[232,299,10],[282,318,11]],oneway:true,left:false,
    start:[7.5,11],threshold:.3,gain:1.6,maxStress:.4,share:(life)=>life?life.mill*life.residents:0},
  // 10F.2C. Rediscovery: travellers come over the bridge and look along the
  // empty lane, then leave. They exist only while the valley is unoccupied, so
  // resettlement never has strangers in residents' places.
  {id:'traveller-bridge',district:'kingdom',variant:'walk',occupation:'visitor',speed:2.6,strides:1.25,
    path:[[425,251,9],[465,245,9],[509,243,9],[555,245,9],[586,248,9]],left:false,start:[9,15],threshold:.12,gain:2,maxStress:.4,
    share:(life,policy)=>policy.occupied?0:life?.visitors??0},
  {id:'traveller-lane',district:'kingdom',variant:'stroll',occupation:'visitor',speed:2.2,strides:1.3,
    path:[[212,228,6],[195,230,6],[184,232,7],[164,231,7]],left:true,start:[10,16],threshold:.45,gain:2,maxStress:.35,
    share:(life,policy)=>policy.occupied?0:life?.visitors??0},
  // 10F.1. The hand walks back empty-handed in the afternoon, so the lane has
  // purposeful traffic in both directions rather than a single vanishing trip.
  {id:'mill-hand-home',district:'coast',variant:'walk',occupation:'miller',speed:2.2,strides:1.25,
    path:[[282,318,11],[232,299,10],[201,281,9],[213,266,8],[239,250,7]],oneway:true,left:true,
    start:[14,17.5],threshold:.3,gain:1.6,maxStress:.4,share:(life)=>life?life.mill*life.residents:0},
  // Merchants. On market days a stall hand carries a basket of goods from the
  // stall along the lane to the houses. Trade, not just residents, sets how often.
  {id:'market-delivery',district:'kingdom',variant:'servantWalk',occupation:'merchant',speed:2.6,strides:1.2,
    path:[[181,225,7],[151,229,7],[126,228,7],[97,229,7]],oneway:true,left:true,market:true,
    start:[9,11],threshold:.3,gain:1.6,maxStress:.35,share:(life)=>life?Math.min(life.trade,life.residents):0},
  // Castle life. The household promenades the grass ledge east of the gate in
  // fine afternoons: lord and lady together, a servant a few seconds behind.
  // Nobility keeps to its own court when the realm is not at ease (no festivals
  // policy) and thins as unrest grows.
  {id:'lord',district:'kingdom',variant:'lordWalk',occupation:'noble',speed:1.3,strides:1.3,key:21,
    path:ledge,left:false,start:[14,16],threshold:.35,gain:1.6,maxStress:.2,share:nobility},
  {id:'lady',district:'kingdom',variant:'ladyWalk',occupation:'noble',speed:1.3,strides:1.3,key:21,lag:4,
    path:ledge,left:false,start:[14,16],threshold:.35,gain:1.6,maxStress:.2,share:nobility},
  {id:'castle-servant',district:'kingdom',variant:'servantWalk',occupation:'servant',speed:1.5,strides:1.2,key:21,lag:14,
    path:ledge,oneway:true,left:false,start:[14,16],threshold:.35,gain:1.6,maxStress:.3,share:nobility},
  // Social gathering on market days: two villagers meet in front of the stall and talk.
  {id:'gather-a',district:'kingdom',variant:'walk',occupation:'villager',speed:2.8,key:31,meeting:true,market:true,
    path:[[164,231,7],[175,232,7]],stays:[{at:1,secs:70,animation:'talk',rate:.45,activity:'converse'}],
    start:[9.5,12],threshold:.3,maxStress:.35},
  {id:'gather-b',district:'kingdom',variant:'stroll',occupation:'villager',speed:2.8,key:31,meeting:true,market:true,
    path:[[192,231,7],[181,232,7]],stays:[{at:1,secs:70,animation:'reply',rate:.4,activity:'converse',left:true}],
    start:[9.5,12],threshold:.3,maxStress:.35,left:true}
])
export function everyday(entry,s,hour,stress,life,policy,event){
  const spec=entry.familySpec??village.find(q=>q.id===entry.p.id)
  if((spec?.id==='mill-hand'||spec?.id==='mill-hand-home')&&!milling(policy,s))return
  if(spec?.market&&!event?.market)return
  return spec&&routine(spec,entry,s,hour,stress,life,policy)
}
