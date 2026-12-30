import {civilization} from './population.mjs'
import {rainfall} from './rainfall.mjs'
import {synopticAt} from './weather.mjs'
import {airTemperature} from './memory.mjs'
import {sunElevationAt} from './phenomena.mjs'

// Anchors are in native pixels unless the view has its own logical survey.
// One panorama anchor also covers both crops, subject to their clip bounds.
const cottage={roof:'tile',chimney:'stone',masonry:'stone',timber:'oak',windows:'oak',door:'oak',foundation:'stone'}
const house={...cottage,shutters:'pine'}
const fort={masonry:'stone',foundation:'stone',battlements:'stone'}
const bridge={arch:'stone',parapet:'stone',foundation:'stone',deck:'gravel'}
const rail={posts:'oak',rails:'pine'}
const road={surface:'gravel',verge:'earth'}
export const registry={}
function register(id,district,limit,parts,anchors){
  if(!civilization(district)||Object.hasOwn(registry,id))throw Error('Invalid structural district or ID')
  registry[id]={district,limit,parts,anchors}
}
register('fold.cottage','homestead',.94,cottage,{panorama:[700,497],coast:[513,275],homestead:[419,166]})
register('fold.garden','homestead',.91,{wall:'stone',gate:'oak'},{homestead:[690,221]})
register('fold.lane','homestead',1,road,{panorama:[457,474],coast:[235,298],homestead:[170,351]})
register('fold.mill','coast',.82,{roof:'tile',masonry:'stone',timber:'oak',wheel:'oak'},{panorama:[387,367],coast:[212,202]})
register('fold.crossing','coast',.69,bridge,{panorama:[357,402],coast:[160,223]})
register('valley.mill','kingdom',.84,{...house,wheel:'oak'},{kingdom:[1490,466],tournament:[338,450]})
register('valley.windmill','panorama',.87,{masonry:'stone',sails:'linen',shaft:'oak'},{panorama:[2104,207]})
register('valley.crossing','kingdom',.68,bridge,{panorama:[1657,415],kingdom:[1128,549]})
register('village.crossing','kingdom',.76,bridge,{panorama:[1538,332],tournament:[581,454]})
register('keep.tower','kingdom',.51,{...fort,windows:'oak',banner:'linen'},{panorama:[1695,156],kingdom:[1389,133],tournament:[1343,112]})
register('keep.turret','kingdom',.59,{roof:'tile',masonry:'stone',windows:'oak'},{panorama:[1664,176],kingdom:[1226,190],tournament:[1280,135]})
register('keep.curtain','kingdom',.62,fort,{panorama:[1726,202],kingdom:[1432,230],tournament:[1190,232]})
register('keep.gate','kingdom',.72,{arch:'stone',doors:'oak'},{panorama:[1703,202],kingdom:[1187,230],tournament:[1469,234]})
register('keep.garden','kingdom',1,{terrace:'stone',beds:'earth'},{kingdom:[1026,305],tournament:[1140,410]})
register('lists.gallery','tournament',1,{posts:'oak',benches:'pine',canopy:'linen',trim:'linen'},{panorama:[1861,328],kingdom:[1127,432],tournament:[852,533]})
register('lists.rail','tournament',1,rail,{panorama:[1854,355],kingdom:[957,493],tournament:[919,620]})
register('lists.approach','tournament',.93,road,{panorama:[1776,400],kingdom:[1155,484],tournament:[1162,769]})
register('lists.fence','tournament',1,rail,{tournament:[441,722]})
// Hearths one and two are common village landmarks. The third regional
// hearth belongs to the watermill, not the panorama's downstream cottage.
register('village.one','kingdom',.89,house,{panorama:[1416,280],kingdom:[194,388],tournament:[417,389]})
register('village.two','kingdom',.92,house,{panorama:[1355,297],kingdom:[213,395],tournament:[233,384]})
register('village.bank','kingdom',.96,house,{panorama:[1496,402]})

export function structuresFor(history,view){
  const id=view?.id
  if(view?.water||!['tapestry','overview','east','coast','homestead','kingdom','tournament'].includes(id))return {}
  return Object.fromEntries(Object.entries(history.buildings).filter(([key])=>{
    const a=registry[key]?.anchors
    if(id==='overview')return !!a?.panorama
    if(id==='tapestry'||id==='east'){
      const x=a?.panorama?.[0]*1350/2172
      return id==='east'?x>=550:x<=800
    }
    return !!a?.[id]
  }))
}

// Hourly dose in a seeded representative seasonal year. Prefix sums keep
// catch-up independent of elapsed years. Samples use the shared weather rules.
const year=28*24
const fields=['moisture','rain','thaw','sun','wind','storm','vegetation']
let climateSeed,sums
function climate(seed,hour){
  if(seed!==climateSeed){
    climateSeed=seed
    sums=[fields.map(()=>0)]
  }
  const cycles=Math.floor(hour/year),tail=hour%year
  while(sums.length<=(cycles?year:tail)){
    const t=seed%997+(sums.length-.5)*3600
    const {rain,damp}=rainfall(seed,t,synopticAt),w=synopticAt(seed,t)
    const temp=airTemperature(seed,t,rain)
    const thaw=Number(temp>0&&airTemperature(seed,t-3600)<=0)
    const samples=[damp+w.moisture,rain,thaw,sunElevationAt(t)*(1-w.cover),w.wind,w.storm,
      Math.min(1,Math.max(0,temp)/15)*(.25+damp)]
    sums.push(samples.map((n,i)=>sums.at(-1)[i]+Math.round(100*Math.max(0,n))))
  }
  return Object.fromEntries(fields.map((f,i)=>[f,((cycles?sums[year][i]*cycles:0)+sums[tail][i])/100]))
}

// Coefficients per exposure channel in fields order, followed by ordinary use.
const wear={
  stone:[.2,.2,9,.02,.04,2,.3,.2], tile:[.2,.5,6,.3,.4,7,.2,.1],
  oak:[.9,.6,1,.6,.2,4,.8,.6], pine:[1.3,.8,2,.9,.4,6,1,1],
  linen:[.7,.3,.2,4,2,9,.3,.4], gravel:[.2,2,3,0,.1,3,1,2], earth:[.1,2,1,.3,.4,2,3,1]
}
export function stage(condition){
  return ['maintained','weathered','neglected','damaged','ruined'][Math.min(4,Math.floor((1-condition)*5+1e-9))]
}
function initialBuildings(established){
  const buildings={}
  for(const [id,{district,parts}] of Object.entries(registry)){
    // A new world starts every settlement, the Homestead included, in the shared era.
    const {occupied,maintenance}=civilization(district,established?'prosperity':undefined)
    const components={}
    for(const [part,material] of Object.entries(parts)){
      components[part]={material,condition:1,generation:1,exposure:{},maintenance:0,damage:0,
        repair:0,events:[],work:null}
    }
    buildings[id]={occupied,resources:Number(maintenance),components}
  }
  return buildings
}
function note(c,hour,kind,amount){
  c.events=[...c.events.slice(-11),{hour,kind,amount,generation:c.generation}]
}
function sensitivity(seed,name){
  for(const ch of name)seed=Math.imul(seed^ch.charCodeAt(0),16777619)
  return .85+(seed>>>0)/2**32*.3
}
function dose(c,exposure,hour,building,salt){
  const coefficients=wear[c.material]
  const stress=fields.reduce((sum,f,i)=>sum+exposure[f]*coefficients[i],0)
  const use=building.occupied?hour*coefficients.at(-1):0
  return salt*(.4*hour+stress+use)/12000
}
// `established` starts the Homestead repaired and occupied (a new world); saves
// made before 10G.1 keep their original ruin.
export function structuralHistory(seed,hour,previous,established=false){
  if(previous?.hour===hour)return previous
  const buildings=previous?structuredClone(previous.buildings):initialBuildings(established)
  const exposure=climate(seed,hour)
  for(const [id,b] of Object.entries(buildings)){
    const care=b.occupied&&!b.remnant?b.resources:0
    for(const [part,c] of Object.entries(b.components)){
      // Re-evaluate from the last policy/event boundary, never from the last
      // rendered frame or checkpoint. No compounding or save-cadence drift.
      const base=c.base
      const elapsed=hour-(base?.hour??0)
      const salt=sensitivity(seed,id+part)
      const gross=dose(c,exposure,hour,b,salt)-(base?.dose??0)
      const raw=gross*(b.occupied?1:2.6)
      const work=c.work?c.work.amount*Math.min(1,elapsed/c.work.hours):0
      // A legacy ruin still reaches both seeded milestones. A household
      // with upkeep can counter the additional loss, as on village roofs.
      let milestone=0
      if(id==='fold.cottage'&&!base){
        if(part==='roof')milestone=.6*Math.min(1,hour/(168+seed%72))
        if(part==='masonry')milestone=.2*Math.min(1,hour/(24+seed%24))
      }
      const upkeep=care*(raw*.91+elapsed/120000+Math.max(0,milestone-raw))
      const loss=1-(base?.condition??1)+Math.max(raw,milestone)-upkeep-(work+(base?.restored??0))
      c.condition=1-Math.min(registry[id].limit,Math.max(0,loss))
      c.exposure={...exposure,use:(base?.use??0)+(b.occupied?elapsed:0),vacant:(base?.vacant??0)+(b.occupied?0:elapsed)}
      c.damage=(base?.damage??0)+Math.max(raw,milestone)
      c.maintenance=(base?.maintenance??0)+care*elapsed
      c.repair=(base?.repair??0)+work
      if(c.work&&elapsed>=c.work.hours){
        note(c,base.hour+c.work.hours,'completed',work)
        c.repairs=(c.repairs??0)+1
        // Retain the completed contribution in the same calculation interval.
        base.repair+=work
        base.restored=(base.restored??0)+work
        c.work=null
      }
    }
  }
  return {version:1,hour,buildings}
}

// Call on an advanced world, inside the same transaction as a future policy
// decision. No autonomous era transitions or human events in this module.
export function intervene(world,id,action){
  return interveneAll(world,[[id,action]])
}
// Apply several interventions to one copy of the history, in order. Each is
// validated as in a single call; a failure leaves the original untouched.
export function interveneAll(world,list){
  const history=structuredClone(world.structures)
  for(const [id,action] of list)apply(history,world.seed,id,action)
  return {...world,structures:history}
}
function apply(history,seed,id,action){
  if(!Object.hasOwn(registry,id))throw RangeError('Unknown structure')
  const b=history.buildings[id],h=history.hour
  const {part,kind,amount,hours}=action
  const policy=kind==='policy',remnant=kind==='remnant'
  // A preserved remnant is a permanent ruin. Ordinary policy, upkeep and repair
  // never revive it. Only damage and weather still act on it.
  if(b.remnant&&(policy||remnant||['repair','restore','rebuild'].includes(kind)))return
  if(remnant){
    b.remnant=true
    b.occupied=false
    b.resources=0
  }else if(policy){
    if(typeof action.occupied!=='boolean'||!(Number.isFinite(action.resources)&&action.resources>=0&&action.resources<=1))throw RangeError('Invalid policy')
    b.occupied=action.occupied
    b.resources=action.resources
  }else if(!Object.hasOwn(b.components,part)||!['damage','repair','restore','rebuild'].includes(kind)||
    !(Number.isFinite(amount)&&amount>0&&amount<=1)||kind!=='damage'&&!(Number.isSafeInteger(hours)&&hours>0))throw RangeError('Invalid intervention')
  for(const [name,c] of Object.entries(b.components)){
    if(!policy&&!remnant&&name!==part)continue
    const pending=c.work
    if(pending){
      const left=Math.max(0,pending.hours-(h-c.base.hour))
      c.work=left?{...pending,hours:left,amount:pending.amount*left/pending.hours}:null
    }
    if(remnant)c.work=null
    if(kind==='damage'){
      c.condition=Math.max(1-registry[id].limit,c.condition-amount)
      c.damage+=amount
    }else if(!policy&&!remnant){
      if(kind==='rebuild'){
        c.generation++
        // The settlement generation that raised it, so later generations can
        // tell what they inherited from what they built.
        c.built=action.generation??c.built??1
      }
      c.work={hours,amount:Math.min(1-c.condition,amount),kind}
    }
    note(c,h,kind,policy?Number(b.occupied)*b.resources:remnant?0:amount)
    rebase(c,b,h,seed,id+name)
  }
}

function rebase(c,b,h,seed,key){
  c.base={hour:h,condition:c.condition,damage:c.damage,maintenance:c.maintenance,repair:c.repair,
    use:c.exposure.use,vacant:c.exposure.vacant,dose:dose(c,c.exposure,h,b,sensitivity(seed,key))}
}

// Immediate owner intervention. Keep the material, lineage, exposure and
// accumulated wear. Future wear starts at this hour under the new policy.
export function restoreBuildings(world){
  const structures=structuredClone(world.structures)
  const established=initialBuildings(true)
  for(const [id,b] of Object.entries(structures.buildings)){
    if(b.remnant)continue
    const ready=established[id]
    b.occupied=ready.occupied
    b.resources=ready.resources
    for(const [name,c] of Object.entries(b.components)){
      const repaired=ready.components[name].condition-c.condition
      if(repaired>0){
        c.repair+=repaired
        c.repairs=(c.repairs??0)+1
      }
      c.condition=ready.components[name].condition
      c.work=null
      rebase(c,b,structures.hour,world.seed,id+name)
    }
  }
  return structures
}

// Provenance of a component. Remnants and abandoned parts are permanent.
// Everything else says how its present fabric came about.
export function provenance(c,b){
  if(b?.remnant)return stage(c.condition)==='ruined'?'abandoned':'remnant'
  if(c.generation>1)return 'rebuilt'
  if(c.repairs>0)return 'repaired'
  if(c.maintenance>0)return 'maintained'
  return 'original'
}
// The stable interface for painted states. `state` is what to draw, from the
// physical condition and pending work. `inherited` marks fabric raised by an
// earlier settlement generation than `generation`. It replaces an unremarkable
// original or weathered state, so a later generation's survivors read as old.
export const visualStates=['original','weathered','damaged','ruined','rebuilding','restored','inherited']
export function visualState(c,b,generation=1){
  const s=stage(c.condition),inherited=(c.built??1)<generation
  let state=c.work&&!b?.remnant?'rebuilding':s==='ruined'?'ruined':s==='damaged'?'damaged'
    :s==='maintained'?(c.generation>1||c.repairs>0?'restored':'original'):'weathered'
  if(inherited&&(state==='original'||state==='weathered'))state='inherited'
  return {state,provenance:provenance(c,b),inherited,permanent:!!b?.remnant}
}

// The buildings and parts every save has always had. One of these missing means
// damage. Anything added to the registry later is new content and is filled in.
const founding={'fold.cottage':'roof chimney masonry timber windows door foundation','fold.garden':'wall gate',
  'fold.lane':'surface verge','fold.mill':'roof masonry timber wheel','fold.crossing':'arch parapet foundation deck',
  'valley.mill':'roof chimney masonry timber windows door foundation shutters wheel','valley.windmill':'masonry sails shaft',
  'valley.crossing':'arch parapet foundation deck','village.crossing':'arch parapet foundation deck',
  'keep.tower':'masonry foundation battlements windows banner','keep.turret':'roof masonry windows',
  'keep.curtain':'masonry foundation battlements','keep.gate':'arch doors','keep.garden':'terrace beds',
  'lists.gallery':'posts benches canopy trim','lists.rail':'posts rails','lists.approach':'surface verge','lists.fence':'posts rails',
  'village.one':'roof chimney masonry timber windows door foundation shutters',
  'village.two':'roof chimney masonry timber windows door foundation shutters',
  'village.bank':'roof chimney masonry timber windows door foundation shutters'}
// Fit a saved history to the current registry before it is validated. New
// content starts sound at the saved hour; content no longer registered is set
// aside in `retired`, never discarded, and returns if it is registered again.
export function adoptStructures(s,seed,retired){
  if(s?.version!==1||!s.buildings||!Number.isSafeInteger(s.hour)||s.hour<0)return s
  const next=structuredClone(s),all=next.buildings,shelf=retired.buildings??={},loose=retired.parts??={}
  const fresh=initialBuildings(true)
  let changed=false
  for(const id of Object.keys(all))if(!Object.hasOwn(registry,id)){
    shelf[id]=all[id]
    delete all[id]
    changed=true
  }
  for(const [id,{parts}] of Object.entries(registry)){
    const had=founding[id]?.split(' ')??[]
    if(!all[id]){
      if(shelf[id])all[id]=shelf[id]
      else if(had.length)continue
      else all[id]={occupied:fresh[id].occupied,resources:fresh[id].resources,components:{}}
      delete shelf[id]
      changed=true
    }
    const b=all[id]
    if(!b.components)continue
    for(const name of Object.keys(b.components))if(!Object.hasOwn(parts,name)){
      loose[id+'/'+name]=b.components[name]
      delete b.components[name]
      changed=true
    }
    for(const name of Object.keys(parts)){
      if(b.components[name])continue
      const kept=loose[id+'/'+name]
      if(!kept&&had.includes(name))continue
      const c=b.components[name]=kept??fresh[id].components[name]
      if(!kept){
        c.exposure={...climate(seed,next.hour),use:0,vacant:0}
        rebase(c,b,next.hour,seed,id+name)
      }
      delete loose[id+'/'+name]
      changed=true
    }
  }
  return changed?next:s
}

export function validStructures(s,hour){
  const positive=n=>Number.isFinite(n)&&n>=0
  const unit=n=>positive(n)&&n<=1
  if(s?.version!==1||s.hour!==hour||!s.buildings)return false
  if(Object.keys(s.buildings).some(id=>!Object.hasOwn(registry,id)))return false
  for(const [id,{parts}] of Object.entries(registry)){
    const b=s.buildings[id]
    if(b?.remnant!==undefined&&b.remnant!==true)return false
    if(typeof b?.occupied!=='boolean'||!unit(b.resources)||!b.components||Object.keys(b.components).some(k=>!Object.hasOwn(parts,k)))return false
    for(const [part,material] of Object.entries(parts)){
      const c=b.components?.[part]
      if(c?.material!==material||!unit(c.condition)||!Number.isSafeInteger(c.generation)||c.generation<1||
        ![c.damage,c.maintenance,c.repair].every(positive)||
        ![...fields,'use','vacant'].every(k=>positive(c.exposure?.[k]))||
        !Array.isArray(c.events)||c.events.length>12||!c.events.every(e=>positive(e?.hour)&&e.hour<=hour&&positive(e.amount)&&typeof e.kind==='string'))return false
      const a=c.base
      if(a&&(!unit(a.condition)||![a.hour,a.damage,a.maintenance,a.repair,a.use,a.vacant,a.dose,a.restored??0].every(positive)||a.hour>hour))return false
      if(c.repairs!==undefined&&!(Number.isSafeInteger(c.repairs)&&c.repairs>=0))return false
      if(c.built!==undefined&&!(Number.isSafeInteger(c.built)&&c.built>=1))return false
      if(c.work&&(!a||!unit(c.work.amount)||!Number.isSafeInteger(c.work.hours)||c.work.hours<1))return false
    }
  }
  return true
}
