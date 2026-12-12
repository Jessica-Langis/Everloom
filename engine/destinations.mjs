import {heronPose} from './heron.mjs'
// The list orders manual arrow navigation only. All entries are selectable.
// Optional shared landmarks define alignment, never a required itinerary.
export const views=[
  {id:'tapestry',anchor:[446,291],zoom:1.28,level:1,landmark:'fold',scale:1,
    dwell:21,appeal:.54,activity:s=>.16*s.wind+.13*s.damp+.08*(1-s.rain)},
  {id:'coast',anchor:[536,271],zoom:1.88,level:2,landmark:'fold',scale:1.28,
    dwell:16,appeal:.53,activity:s=>{
      const bird=heronPose(s.seconds+2)
      return .15*s.rain+.07*s.wind+.04*(1-s.damp)+.19*bird.reach+.15*bird.dip+.1*bird.liftA
    }},
  {id:'homestead',anchor:[509,121],level:3,landmark:'fold',scale:2.41,
    dwell:16,appeal:.49,activity:s=>(s.hare?.to ? .19 : s.hare ? .12 : 0)+
      (s.leaf ? .12 : 0)+.08*s.rain+.06*Number(Boolean(s.insects?.length)),
    evidence:s=>Number(s.growth)+Number(s.roof)}
]
