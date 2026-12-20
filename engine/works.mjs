import {routine} from './routines.mjs'

// Construction and restoration (10E). Specs only; they use the 10D.3 routine
// machinery, so every view and reload agrees and nothing is saved. Workers are
// ordinary roster identities (occupation 'laborer'), never duplicates of an
// existing resident, and have their own small cap so a shrinking village crowd
// does not hide a crew.
//
// Effort follows the era's policy and the settlement's life, never a separate
// clock: no work before habitation returns, none during raid, fall or
// abandonment, most in return and restoration, ordinary upkeep otherwise.
const eraEffort={prosperity:.2,unrest:.08,return:.9,restoration:1,renaissance:.3}
export const effort=(life,policy)=>life&&policy.occupied?(eraEffort[life.era]??0)*Math.min(1,life.residents*1.2):0

export const crewCap={kingdom:4,coast:2,panorama:3,tournament:3,homestead:1}

const clearing=(id,district,path,variant,key,start,threshold,at)=>({
  id,district,variant:'stoneWalk',occupation:'laborer',speed:2.2,strides:1.25,key,
  path,stays:[{at:1,secs:1100,animation:variant,rate:.9,pong:true,activity:'clear'}],
  start,threshold,gain:1.4,maxStress:.4,share:effort,seasons:15,crew:true,job:'clear'
})
export const works=Object.freeze([
  // Land clearance (10E.1). Workers come from the lane end to a neglected yard
  // and cut back brush or weed the beds, then walk home. Brush clearing is the
  // return-era job; weeding continues as ordinary upkeep.
  clearing('clear-brush','kingdom',[[176,229,7],[148,227,7]],'brushClear',41,[7.5,10],.3),
  clearing('clear-weeds','kingdom',[[232,229,6.2],[203,227,6.2]],'weed',42,[8,11],.15)
])
export function labor(entry,s,hour,stress,life,policy){
  const spec=works.find(q=>q.id===entry.p.id)
  return spec&&routine(spec,entry,s,hour,stress,life,policy)
}
