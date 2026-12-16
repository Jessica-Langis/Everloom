import {compositions} from './navigation.mjs'
import {skyHash} from './night.mjs'
import {waderVisit,wingVisit} from './kingdom-life.mjs'
import {poolLife} from '../art/grove/pool.mjs'

// Director choice among the established Assignment 5C framings. Returns 0
// (original) or a one-based index into compositions[id]; never a new preset.
// Each named framing lists what it shows well. Unknown names score neutrally,
// so a renamed or added preset stays valid without changes here.
const traits={
  'Cliff breakers':{wind:.32,sky:true},
  'Mill and estuary':{calm:.22,built:true,low:.12},
  'Meadow flowers':{bloom:.34},
  'Pond edge':{wet:.3,leaf:.2},
  'Woodland pool':{pool:.42},
  'Falls through the leaves':{autumn:.24,wet:.12},
  'Mill race':{built:true,wet:.14},
  'Heron bank':{heron:.55},
  'Oak and pasture':{calm:.14},
  'Castle roofs':{built:true,sky:true,low:.26},
  'Flowering verge':{bloom:.26,wings:.3},
  'Lily roots':{calm:.12},
  'Spring bed':{},
  'Open channel':{calm:.08},
  'Sunken arches':{built:true}
}

// The heron's strike at the bank, with time to settle into the framing.
function heronFishing(seed,t){
  const h=waderVisit(seed,t)
  return h.fishing && h.age>h.strike-25 && h.age<h.strike+6
}

// context: {scene, encounter (bonus of unlocated wildlife), style, history, visit}
export function chooseFraming(id,{scene,encounter=0,style='Contemplative',history=[],visit=0}){
  const options=compositions[id]
  if(!options?.length)return undefined
  const e=scene.environment,k=scene.sky??{}
  const t=scene.seconds,seed=scene.seed>>>0
  const local=e?.sites?.[id==='grove'?3:id==='homestead'?2:1]
  const wind=Math.min(1,local?.wind??scene.wind??0)
  const bloom=Math.max(scene.plants?.[0]?.bloom??0,e?.thorn?.flower??0)
  const wet=Math.min(1,(scene.rain??0)+.5*(scene.damp??0))
  const lowSun=k.amber??0
  // An event in the sky, or wildlife at an unknown spot, keeps the whole view.
  const skyEvent=Math.max(k.rainbow??0,k.halo??0,k.aurora??0,k.shower??0,
    Math.min(1,Math.max(0,((e?.weather?.storm??0)-.45)*3)))
  const located={
    heron:id==='kingdom'&&heronFishing(seed,t)?1:0,
    pool:id==='grove'&&(poolLife.frog.sample(seed,t)||poolLife.dragonfly.sample(seed,t))?1:0,
    wings:(id==='tournament'||id==='kingdom')&&wingVisit({seed},t)?1:0,
    leaf:id==='homestead'&&scene.leaf?1:0
  }
  const wide=(style==='Contemplative'?.06:0)+(encounter>.12?.4*Math.min(1,encounter/.3):0)+.5*skyEvent
  let best=0,high=-Infinity
  for(let i=0;i<=options.length;i++){
    const f=i?traits[options[i-1][0]]??{}:null
    let score=i?.24:.3+wide
    if(f){
      score+=(f.wind??0)*wind+(f.calm??0)*(1-wind)*(1-wet)+(f.bloom??0)*bloom+(f.wet??0)*wet+
        (f.autumn??0)*(e?.oak?.gold??0)+(f.low??0)*lowSun+
        (f.heron??0)*located.heron+(f.pool??0)*located.pool+(f.wings??0)*located.wings+(f.leaf??0)*located.leaf
      if(f.sky)score+=.25*skyEvent
      if(style==='Historian'&&f.built)score+=.1
      if(style==='Naturalist'&&(f.heron||f.pool||f.wings||f.bloom))score+=.08
      if(style==='Curious')score+=.06
    }
    // Recent framings of this destination are less likely to repeat.
    const last=history.lastIndexOf(i)
    if(last>=0)score-=last===history.length-1?.22:.1
    score+=.14*skyHash(seed^0x1f7a,visit*7+i)
    if(score>high){high=score;best=i}
  }
  return best
}
