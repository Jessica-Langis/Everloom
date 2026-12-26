import {sunkenSanctuary} from './sanctuary.mjs'
import {ancientSpringSurvey} from './spring-survey.mjs'
import {railInterest} from './kingdom-life.mjs'
import {horseInterest} from './horses.mjs'
import {hareLife} from './hare-life.mjs'
import {hillHerd} from '../art/doe/herd.mjs'
import {gateFox} from '../art/fox/visit.mjs'
import {yardBird} from '../art/bird/visit.mjs'
import {yardCompanion} from '../art/doe/visit.mjs'
import {heronPose} from './heron.mjs'
import {tit,red} from '../art/animals/visitors.mjs'
import {duskOwl} from '../art/grove/owl.mjs'
import {poolLife} from '../art/grove/pool.mjs'
import {panoramaInterest} from './panorama-life.mjs'

const residents=[tit,red,duskOwl,...Object.values(poolLife)]
function groveInterest(scene,lead=2.4){
  // Ignore visits likely to finish before the dissolve completes.
  let score=0
  for(const species of residents){
    const visitor=species.sample(scene.seed,scene.seconds+lead)
    if(visitor && visitor.end>scene.seconds+lead+1.1)score+=visitor.gather || (species===tit && visitor.frame===2) ? .19 : .115
  }
  return Math.min(.22,score)+.05*scene.wind+.035*scene.damp
}
// The list orders manual arrow navigation only. All entries are selectable.
// Optional shared landmarks define alignment, never a required itinerary.
export const territories={
  coast:{era:null,region:'coast',habitats:['meadow','woodland','tidepool']},
  kingdom:{era:'prosperity',region:'kingdom',habitats:['river','pasture','castle']}
}
export const views=[
  {id:'tapestry',territory:'coast',art:'panorama',border:'hem',offset:0,anchor:[450,283],zoom:1.28,level:1,landmark:'fold',scale:1,
    dwell:21,appeal:.54,activity:(s,lead=2.4)=>.16*s.wind+.13*s.damp+.08*(1-s.rain)+(hillHerd.sample(s.seed,s.seconds+lead)?.herd.length>=2?.17:0)+panoramaInterest(s.seed,s.seconds+lead,0,800)},
  {id:'coast',parent:'tapestry',territory:'coast',art:'fold',border:'garland',anchor:[575,237],zoom:1.88,level:2,landmark:'fold',scale:1.28,
    dwell:16,appeal:.53,activity:(s,lead=2.4)=>{
      const bird=heronPose(s.seconds+lead)
      return .15*s.rain+.07*s.wind+.04*(1-s.damp)+.19*bird.reach+.15*bird.dip+.1*bird.liftA
    }},
  {id:'homestead',parent:'coast',territory:'coast',art:'yard',border:'garland',anchor:[570,54],level:3,landmark:'fold',scale:2.41,
    dwell:16,appeal:.49,activity:(s,lead=2.4)=>{
      const hare=lead?hareLife.sample(s.seed,s.seconds+lead):s.hare
      return (hare?.to ? .19 : hare ? .12 : 0)+
        (gateFox.sample(s.seed,s.seconds+lead)?.frame ? .18 : 0)+birdInterest(s,lead)+
        (s.leaf ? .12 : 0)+(yardCompanion.sample(s.seed,s.seconds+lead)?.kind==='listen'?.15:0)+.08*s.rain+.06*Number(Boolean(s.insects?.length))
    },
    evidence:s=>Number(s.growth)+Number(s.roof)},
  {id:'grove',parent:'coast',territory:'coast',art:'hollow',border:'groveFrame',level:3,landmark:'grove',scale:2.41,
    dwell:22,appeal:.51,activity:groveInterest},
  // Upper keep faces after each viewport crop. Inside edges retain full
  // frame coverage for both consecutive and direct approaches.
  {id:'east',territory:'kingdom',art:'panorama',border:'hem',offset:550,anchor:[504,94],level:1,landmark:'keep',scale:1,
    climate:0,dwell:21,appeal:.51,activity:(s,lead=2.4)=>.13*s.wind+.1*s.damp+panoramaInterest(s.seed,s.seconds+lead,550,1350)},
  {id:'kingdom',parent:'east',territory:'kingdom',art:'kingdom',border:'royalFrame',crop:[64,18,672],anchor:[705,55],level:2,landmark:'keep',scale:1.4,
    climate:1,dwell:19,appeal:.52,activity:(s,lead=0)=>horseInterest(s,lead)+railInterest(s,lead)+.12*s.wind+.11*s.damp+.1*(s.sky?.amber??0)+(poolLife.dragonfly.sample((s.seed^781)>>>0,s.seconds+lead)?.dip?.14:0)},
  {id:'tournament',parent:'kingdom',territory:'kingdom',art:'tournament',border:'royalFrame',anchor:[642,48],level:3,landmark:'keep',scale:2.4,
    climate:2,dwell:16,appeal:.5,activity:(s,lead)=>horseInterest(s,lead)+railInterest(s,lead)+.14*s.wind+.1*(1-s.rain)+.09*(s.sky?.moon??0)},
  {id:'overview',level:1,art:'panorama',border:'hem',offset:0,span:1350,climate:0,
    scale:800/1350,dwell:20,appeal:.43,activity:(s,lead=2.4)=>.17*(s.sky?.amber??0)+.07*s.wind+.8*panoramaInterest(s.seed,s.seconds+lead)},
  // The two shorelines (shorelineViews in shoreline.mjs) are left out by owner
  // decision: their painted base does not match the rest of the world.
  ancientSpringSurvey(),sunkenSanctuary()
]

function birdInterest(scene,lead){
  const visit=yardBird.sample(scene.seed,scene.seconds+lead)
  if(visit?.young)return .22
  return visit?.carrying ? .14 : 0
}
