// What a structure looks like now (10H.4D/E). A pure reading of the existing
// structural history and settlement life: no state, clock or event of its own,
// so every view and every reload agree and nothing new is saved.
import {registry} from './structures.mjs'
import {ownerOf} from './settlements.mjs'

const clamp=x=>x<0?0:x>1?1:x
// A stable order among buildings, so decline and recovery reach them one at a
// time instead of switching a whole village together.
export function turnOf(key){
  let h=2166136261
  for(const ch of key)h=Math.imul(h^ch.charCodeAt(0),16777619)
  h^=h>>>15
  return (Math.imul(h,2246822519)>>>0)/2**32
}
// How far `level` has reached this building: 0 before its turn, 1 after.
const reached=(level,key)=>clamp((level-turnOf(key)*.7)/.3)

// Damage dealt to a component that completed repairs have not yet made good.
function harm(c){
  let sum=0
  for(const e of c.events??[]){
    if(e.kind==='damage')sum+=e.amount
    else if(e.kind==='completed')sum=Math.max(0,sum-e.amount)
  }
  // A sound component shows no hole, whatever its record.
  return clamp(sum/.28)*clamp((1-c.condition)/.1)
}
export function workDone(c,hour){
  if(!c?.work||!c.base)return 0
  return clamp(((hour??c.base.hour)-c.base.hour)/c.work.hours)
}

export function structureCondition(s,id){
  const b=s?.buildings?.[id]
  if(!b||!registry[id])return null
  const district=registry[id].district,life=s.life?.[district],era=s.eras?.[district]??'prosperity'
  const unit=s.settlements?.[ownerOf(id)]
  const reclaim=clamp((life?.reclaim??0)/.25)
  const remnant=!!b.remnant
  // Unrest and attack close a settlement up; an emptied one stays shut.
  const closing=era==='raid'?1:era==='unrest'?.55+.45*(life?.unrest??0):era==='fall'?.75:
    era==='abandonment'||era==='rediscovery'?.5:0
  const fallen=era==='raid'||era==='fall'||era==='abandonment'||era==='rediscovery'
  const parts={}
  let work=0,history=0,attacked=0
  for(const [name,c] of Object.entries(b.components)){
    const hurt=Math.max(harm(c),remnant?.8:0)
    const wear=clamp((.86-c.condition)/.3)
    const progress=workDone(c,s.structureHour)
    const repaired=(c.repairs??0)+c.generation-1
    parts[name]={wear,hurt,work:c.work&&!remnant?progress:null,repaired,generation:c.generation,condition:c.condition}
    if(c.work&&!remnant)work=Math.max(work,1-progress*.35)
    history=Math.max(history,repaired)
    attacked=Math.max(attacked,hurt)
  }
  const vacant=remnant||!b.occupied
  const weather=clamp(Math.max(...Object.values(parts).map(p=>p.wear))*.7+reclaim*.8+(remnant?.5:0))
  return {
    id,era,remnant,vacant,reclaim,weather,
    moss:clamp(reclaim*1.05+weather*.25+(remnant?.5:0)-(vacant?0:.3)),
    boarded:remnant?0:reached(closing,id+'.board'),
    scorch:fallen?clamp(attacked*1.4):0,
    collapse:remnant?1:fallen?reached(clamp(reclaim*.6+attacked*.8),id+'.fall'):0,
    work,history:Math.min(3,history),parts,generation:unit?.generation??1
  }
}

// Banner life. Cloth follows the people who fly it: it is furled or torn as
// they leave, weathers or vanishes while they are gone, and returns banner by
// banner as they resettle. Heraldry never changes.
export const bannerStates=['intact','renewed','weathered','faded','torn','severe','furled','absent']
export function bannerState(s,id,key=id){
  const c=structureCondition(s,id)
  if(!c)return 'intact'
  const life=s.life?.[registry[id].district],era=c.era,turn=turnOf(key+'.banner')
  if(c.remnant)return turn<.5?'absent':'severe'
  if(era==='raid')return turn<.45?'torn':turn<.7?'furled':'intact'
  if(era==='fall')return turn<.35?'torn':turn<.6?'severe':'furled'
  if(era==='abandonment'||era==='rediscovery'){
    const gone=c.reclaim*.9+(era==='rediscovery'?.15:0)
    return turn<gone-.35?'absent':turn<gone?'severe':turn<gone+.45?'torn':'faded'
  }
  const unit=s.settlements?.[ownerOf(id)]
  if(era==='return'){
    const back=unit?.occupancy??life?.residents??0
    return turn<back*.8?'renewed':turn<.6?'furled':turn<.8?'absent':'severe'
  }
  if(era==='restoration'){
    const done=.35+.65*(unit?.progress??.5)
    return turn<done?'renewed':turn<done+.2?'faded':'furled'
  }
  if(era==='renaissance')return 'renewed'
  const worn=c.parts.banner?.condition??1
  return worn<.52&&turn<.4?'weathered':'intact'
}

// Planting. Neglect grows in with reclamation and is cleared as people return.
export function gardenState(s,id){
  const c=structureCondition(s,id)
  if(!c)return null
  const winter=s.plants?.[0]?.winter??0
  const dry=clamp(1-(s.damp??.4)*2.5)
  const cleared=c.era==='return'?.35:c.era==='restoration'?.7:c.era==='renaissance'?1:0
  const wild=clamp(Math.max(c.reclaim,c.remnant?1:0,c.parts.beds?.wear??0)*(1-cleared*.55))
  const neglect=clamp(Math.max(wild,c.vacant?.35:0,c.era==='unrest'?.2:c.era==='raid'||c.era==='fall'?.4:0))
  return {neglect,wild,soil:cleared&&cleared<1?clamp(c.reclaim*2+.45-cleared*.4):0,winter,dry}
}
