import {memoryRecord,memoryRecordFields,memoryHabitats} from './memory.mjs'
import {meadowAt as meadow} from './meadow.mjs'
import {yardDoe,yardCompanion,yardStep} from '../art/doe/visit.mjs'
import {hareLife} from './hare-life.mjs'
import {gateFox} from '../art/fox/visit.mjs'
import {meadowHorses,paddocks,hoofPoint} from './horses.mjs'
import {hillHerd,herdGround} from '../art/doe/herd.mjs'
import {bankVisit,bankGround} from './kingdom-life.mjs'
import {oakNest} from '../art/bird/visit.mjs'
import {toWorld,toReal} from './timeline.mjs'
import {yardSites,trails} from './habitat.mjs'

// Ecological continuity (Assignment 6B). The traces living things leave:
// footprints, worn trails, grazed grass, forage, nesting, growth, decay and
// the slow reclamation of the Forgotten Homestead. Simulation only; the
// rendering contract is in engine/ENVIRONMENT.md ("Ecological continuity").
//
// Three memory categories, as in Assignment 6A:
//   temporary - footprints and fresh foraging marks, reconstructed from the
//               actual wildlife plans of the last day (every block);
//   seasonal  - trail wear, grazing, forage, nest stage, seasonal expression
//               and decomposition, from hourly samples of the same plans and
//               the 28-day hourly record of environmental memory;
//   durable   - multi-year vegetation development and Homestead
//               reclamation: closed-form functions of seed and world age under
//               frozen rules (continuityVersion), independent of weather,
//               wildlife and memory, so later rule changes cannot rewrite them.
// Everything is a pure function of the v1 seed and world seconds. Nothing is
// saved; returning after any absence gives the same state as watching.
export const continuityVersion=1
const ecoHour=3600,ecoDay=86400,ecoYear=28*ecoDay
const ecoTrackSpan=24*ecoHour
const ecoSeasonHours=672
const ecoClamp=x=>x<0?0:x>1?1:x
const ecoEase=x=>{const u=ecoClamp(x);return u*u*(3-2*u)}
const ecoPulse=(phase,centre,radius)=>{const d=Math.abs(phase-centre);return ecoEase(1-Math.min(d,1-d)/radius)}
const ecoField=Object.fromEntries(memoryRecordFields.map((f,i)=>[f,i]))
const ecoWidth=memoryRecordFields.length,ecoSites=memoryHabitats.length
const ecoHabitatIndex=Object.fromEntries(memoryHabitats.map((h,i)=>[h.id,i]))
function ecoHash(seed,n){
  let v=(seed^Math.imul(n+1,0x2c1b3c6d))>>>0
  v=Math.imul(v^(v>>>16),0x297a2d39)
  v=Math.imul(v^(v>>>15),0x5bd1e995)
  return ((v^(v>>>16))>>>0)/4294967296
}

// Track metadata per species. print: print length in cm; stride: distance
// between successive prints (or hop groups) in metres for the usual gait,
// fast: the same at a trot or sprint; body: body length in metres, so a
// renderer can convert to pixels from the drawn sprite; wear: relative
// footfall weight on trails and grazed ground.
export const continuitySpecies={
  deer:{print:6,stride:.8,fast:1.4,body:1.5,pattern:'paired slots',wear:1},
  fawn:{print:3.5,stride:.5,fast:.9,body:.9,pattern:'paired slots',wear:.45},
  buck:{print:7,stride:.9,fast:1.5,body:1.7,pattern:'paired slots',wear:1.2},
  hare:{print:5,stride:1.1,fast:2.6,body:.55,pattern:'bounding groups of four',wear:.2},
  fox:{print:5,stride:.6,fast:1,body:.7,pattern:'single file',wear:.25},
  horse:{print:13,stride:1.6,fast:2.6,body:2.4,pattern:'paired hoofprints',wear:2.5}
}

// Existing routes. Coordinates are the ones the wildlife modules already
// use for each painting: Homestead 800 x 450 ground contacts, tapestry
// 1920 x 1080 survey, Kingdom and Tournament paddock coordinates.
const ecoLines=(f,n=7)=>Array.from({length:n},(_,i)=>{const p=f(i/(n-1));return [Math.round(p.x*10)/10,Math.round(p.y*10)/10]})
function ecoRoutePath(route,from,to,extra={}){
  const at=u=>from+(to-from)*u
  if(route==='homestead.doe')return {homestead:ecoLines(u=>yardStep({kind:'walk',from,to,role:extra.role},u))}
  if(route==='homestead.fox')return {homestead:[[from,267],[to,267]]}
  if(route==='tapestry.herd')return {tapestry:ecoLines(u=>herdGround(extra.sign??1,at(u),{phase:0,lane:0}))}
  if(route==='kingdom.pasture'){
    const open=u=>Math.min(.84,Math.max(.18,at(u)))
    return {kingdom:ecoLines(u=>hoofPoint(paddocks[0],open(u))),tournament:ecoLines(u=>hoofPoint(paddocks[1],open(u)))}
  }
  if(route==='kingdom.bank')return {kingdom:[[from,bankGround(from)],[to,bankGround(to)]]}
  if(route==='homestead.hare')return {homestead:[[extra.a.x+(extra.b.x-extra.a.x)*from,extra.a.y+(extra.b.y-extra.a.y)*from],
    [extra.a.x+(extra.b.x-extra.a.x)*to,extra.a.y+(extra.b.y-extra.a.y)*to]]}
}
const ecoEdgeKey=(a,b)=>[a.name,b.name].sort().join('-')
let ecoGeometry
function ecoStatic(){
  if(ecoGeometry)return ecoGeometry
  const edges=[]
  trails.forEach((list,i)=>list.forEach(b=>{
    const a=yardSites[i],key=ecoEdgeKey(a,b)
    if(!edges.some(e=>e.key===key))edges.push({key,a,b})
  }))
  const trailList=[
    {id:'homestead.doe',route:'homestead.doe',habitat:'homestead',length:932,
      paths:{homestead:[ecoRoutePath('homestead.doe',-60,872).homestead]}},
    {id:'homestead.fox',route:'homestead.fox',habitat:'homestead',length:128,paths:{homestead:[ecoRoutePath('homestead.fox',166,294).homestead]}},
    ...edges.map(e=>({id:'homestead.hare:'+e.key,route:'homestead.hare',edge:e.key,habitat:'homestead',length:1,
      paths:{homestead:[ecoRoutePath('homestead.hare',0,1,e).homestead]}})),
    {id:'tapestry.herd',route:'tapestry.herd',habitat:'tapestry',length:640,paths:{tapestry:[ecoRoutePath('tapestry.herd',0,640).tapestry]}},
    {id:'kingdom.pasture',route:'kingdom.pasture',habitat:'valley',length:1,
      paths:Object.fromEntries(Object.entries(ecoRoutePath('kingdom.pasture',0,1)).map(([k,v])=>[k,[v]]))},
    {id:'kingdom.bank',route:'kingdom.bank',habitat:'valley',length:115,paths:{kingdom:[ecoRoutePath('kingdom.bank',33,148).kingdom]}}
  ]
  const doeGlade=yardStep({kind:'walk',from:342,to:342},0)
  const grazing=[
    {id:'homestead.glade',route:'homestead.doe',habitat:'homestead',at:{homestead:[doeGlade.x,doeGlade.y]}},
    ...yardSites.filter(s=>s.food>0).map(s=>({id:'homestead.'+s.name,route:'homestead.hare',habitat:'homestead',site:s.name,at:{homestead:[s.x,s.y]}})),
    ...[0,1,2,3,4].map(k=>{
      const d=(k+.5)/5,a=hoofPoint(paddocks[0],d),b=hoofPoint(paddocks[1],d)
      return {id:'kingdom.pasture'+k,route:'kingdom.pasture',habitat:'valley',at:{kingdom:[a.x,a.y],tournament:[b.x,b.y]}}
    }),
    {id:'kingdom.bank',route:'kingdom.bank',habitat:'valley',at:{kingdom:[136,bankGround(136)]}}
  ]
  ecoGeometry={edges,trails:trailList,grazing,length:new Map(trailList.map(r=>[r.id,r.length]))}
  return ecoGeometry
}

// Events from one block of an existing plan. Only kinds with a ground
// consequence: passes (footfall along a route), graze, rest and dig stops.
const ecoLives=[
  {life:yardDoe,route:'homestead.doe',every:1},
  {life:yardCompanion,route:'homestead.doe',every:1},
  {life:hareLife,route:'homestead.hare',every:2},
  {life:gateFox,route:'homestead.fox',every:1},
  {life:hillHerd,route:'tapestry.herd',every:1},
  {life:meadowHorses,route:'kingdom.pasture',every:1},
  {life:bankVisit,route:'kingdom.bank',every:1}
]
function ecoExtract(n,seed,block){
  const {life,route}=ecoLives[n]
  const out=[]
  for(const a of life.plan(seed,block)){
    if(a.hidden)continue
    const base={route,start:a.start,end:a.end}
    if(n===0||n===1){
      const species=n===0?'deer':a.role
      const id=n===0?'homestead/doe':'homestead/'+a.role
      if(a.kind==='walk')out.push({...base,kind:'pass',species,id,role:a.role,from:a.from,to:a.to,dir:Math.sign(a.to-a.from),key:route+(a.to<a.from?':return':':out')})
      else if(a.kind==='graze'||a.kind==='rest')out.push({...base,kind:a.kind,species,id,place:a.kind==='graze'?'homestead.glade':'homestead.lie',at:a.from})
    }else if(n===2){
      const id='homestead/hare'
      if(a.to)out.push({...base,kind:'pass',species:'hare',id,from:0,to:1,a:a.site,b:a.to,dir:Math.sign(a.to.x-a.site.x)||1,
        fast:a.kind==='sprint',key:route+':'+ecoEdgeKey(a.site,a.to)})
      else if(a.kind==='graze'||a.kind==='dig'||a.kind==='rest'||a.kind==='hide')
        out.push({...base,kind:a.kind==='hide'?'rest':a.kind,species:'hare',id,place:'homestead.'+a.site.name,site:a.site})
    }else if(n===3){
      if(a.from!==a.to)out.push({...base,kind:'pass',species:'fox',id:'homestead/fox',from:a.from,to:a.to,dir:Math.sign(a.to-a.from),key:route})
    }else if(n===4){
      // One pass for the group: the leader's 640-unit walk, every member treading it.
      out.push({...base,kind:'pass',species:'deer',id:'tapestry/herd',count:a.members.length,sign:a.sign,
        from:0,to:640,dir:a.sign,speed:a.speed,key:route})
    }else if(n===5){
      const id='pasture-'+a.coat
      // Horse plans count distance from the entry end; ecology needs track position.
      const from=a.reverse?1-a.from:a.from,to=a.reverse?1-a.to:a.to
      if(from!==to)out.push({...base,kind:'pass',species:'horse',id,from,to,dir:Math.sign(to-from),fast:a.gait==='trot',key:route})
      else if(a.gait==='graze'||a.gait==='rest')out.push({...base,kind:a.gait,species:'horse',id,
        place:a.gait==='graze'?'kingdom.pasture'+Math.min(4,Math.floor(from*5)):'kingdom.pasture.rest',at:from})
    }else if(n===6){
      if(a.species==='bird')continue
      const id='kingdom/bank/'+a.species
      const species=a.species
      if(a.from!==a.to)out.push({...base,kind:'pass',species,id,from:a.from,to:a.to,dir:Math.sign(a.to-a.from),key:route})
      else if(species!=='fox')out.push({...base,kind:'graze',species,id,place:'kingdom.bank',at:a.from})
    }
  }
  return out
}

// Bounded caches, cleared on a seed change and pruned to their spans.
let ecoSeed
const ecoBlocks=new Map(),ecoSamples=new Map()
function ecoReset(seed){
  if(ecoSeed===seed)return
  ecoSeed=seed;ecoBlocks.clear();ecoSamples.clear();ecoTrackCache=null;ecoSeasonCache=null;ecoFrame=null;ecoResult=null
}
function ecoBlockEvents(n,seed,block){
  const key=n*1e9+block
  let v=ecoBlocks.get(key)
  if(!v){v=ecoExtract(n,seed,block);ecoBlocks.set(key,v)}
  return v
}
function ecoPrune(map,keep){
  if(map.size<=keep)return
  const drop=map.size-keep
  let i=0
  for(const key of map.keys()){if(i++>=drop)break;map.delete(key)}
}

// Prefix sums over the hourly record, so any interval's rain, snowfall,
// melt, growth or decay is two lookups. Hour j's amount is spread evenly
// over [start+j, start+j+1) hours, so sums are continuous in time.
const ecoPrefix=new WeakMap()
function ecoSums(record){
  let p=ecoPrefix.get(record)
  if(p)return p
  const n=record.end-record.start+1
  const make=()=>Array.from({length:ecoSites},()=>new Float64Array(n+1))
  const sums={rain:make(),fall:make(),melt:make(),active:make(),growth:make(),decay:make(),wood:make(),leaf:make(),
    soil:make(),temp:make(),frost:make()}
  const value=(i,j,f)=>record.data[(i*ecoSites+j)*ecoWidth+ecoField[f]]
  for(let j=0;j<ecoSites;j++)for(let i=0;i<n;i++){
    const soil=value(i,j,'soil'),temp=value(i,j,'temp'),cover=1-Math.exp(-value(i,j,'snow')/4)
    const step={rain:value(i,j,'rain'),fall:value(i,j,'fall'),melt:value(i,j,'melt'),
      // Footprints age four times more slowly in frozen ground.
      active:temp>0?1:.25,
      // Growth: warmth above 4 degC, soil water and no snow cover (0-1 per hour).
      growth:ecoEase((temp-4)/10)*ecoEase((soil-.15)/.4)*(1-cover),
      // Decomposition rate, the same moisture and warmth law as litter rot.
      decay:(.25+soil)*(.15+Math.max(0,temp)/14)*(1-.8*cover),
      // Fractional loss of fallen wood (memory debris) and of leaf litter.
      wood:.0042*(1+soil),leaf:value(i,j,'rot'),soil,temp,frost:temp<0?1:0}
    for(const f in sums)sums[f][j][i+1]=sums[f][j][i]+step[f]
  }
  // Acorns on the ground: mast-season drop with wind, taken or buried with
  // a six-day time constant. A recurrence over the record, read per hour.
  const acorns=new Float64Array(n+1),keep=Math.exp(-1/144)
  for(let i=0;i<n;i++)acorns[i+1]=acorns[i]*keep+Math.max(0,1-Math.abs(record.phase[i]-.595)/.14)*(1+2*record.wind[i])
  p={record,n,sums,value,acorns}
  ecoPrefix.set(record,p)
  return p
}
function ecoSum(p,f,j,x){
  const k=x/ecoHour-p.record.start
  if(k<=0)return 0
  if(k>=p.n)return p.sums[f][j][p.n]
  const i=Math.floor(k)
  return p.sums[f][j][i]+(k-i)*(p.sums[f][j][i+1]-p.sums[f][j][i])
}
// A recorded value at time x: end-of-hour states interpolated across the hour.
function ecoState(p,f,j,x){
  const k=x/ecoHour-p.record.start-1
  const i=Math.max(0,Math.min(p.n-1,Math.floor(k))),i1=Math.min(p.n-1,i+1)
  const u=ecoClamp(k-i)
  return p.value(i,j,f)+(p.value(i1,j,f)-p.value(i,j,f))*u
}

// ---------- Temporary: footprints ----------
const ecoRouteHabitat={'homestead.doe':2,'homestead.hare':2,'homestead.fox':2,'tapestry.herd':0,'kingdom.pasture':4,'kingdom.bank':4}
function ecoSurface(p,habitat,x,species){
  const snow=ecoState(p,'snow',habitat,x),soil=ecoState(p,'soil',habitat,x),temp=ecoState(p,'temp',habitat,x)
  if(snow>=1)return {surface:'snow',depth:ecoClamp(snow/6),start:.95}
  if(temp<-1.5)return null
  if(soil>=.7)return {surface:'mud',depth:ecoClamp((soil-.55)/.35),start:1}
  if(soil>=.48)return {surface:'damp',depth:.25+.3*ecoClamp((soil-.48)/.22),start:.55}
  if(species==='horse')return {surface:'dry',depth:.12,start:.22}
  return null
}
// `t` is physical time (when the animal walked); the ground ages in world time,
// so rain, snow and thaw between the pass and now are read from the calendar.
function ecoLegibility(p,habitat,pass,t){
  const wt=toWorld(t),ww=toWorld(Math.min(t,pass.end)),age=(wt-ww)/ecoHour
  const rain=ecoSum(p,'rain',habitat,wt)-ecoSum(p,'rain',habitat,ww)
  const fall=ecoSum(p,'fall',habitat,wt)-ecoSum(p,'fall',habitat,ww)
  let v=pass.start0
  let concealed=0
  if(pass.surface==='snow'){
    const melt=ecoSum(p,'melt',habitat,wt)-ecoSum(p,'melt',habitat,ww)
    v*=Math.exp(-age/40-fall/1.2-melt/1)*ecoEase(ecoState(p,'snow',habitat,wt)/1)
  }else{
    const active=ecoSum(p,'active',habitat,wt)-ecoSum(p,'active',habitat,ww)
    const tau={mud:30,damp:12,dry:5}[pass.surface]
    concealed=1-Math.exp(-fall/.8)
    v*=Math.exp(-active/tau-rain/.35)*(1-concealed)
  }
  return {legibility:v*ecoEase(1-age*ecoHour/ecoTrackSpan),age:age*ecoHour,rain,snowfall:fall,concealed}
}
// Candidate passes newest first: rebuilt only when a new plan block starts.
let ecoTrackCache
function ecoCandidates(seed,t,p,birth){
  // Passes happen in physical time. How far back they still read is a span of
  // world time (24 h of weathering), so it is mapped back to physical seconds.
  const back=toReal(Math.max(0,toWorld(t)-ecoTrackSpan)),back6=toReal(Math.max(0,toWorld(t)-6*ecoHour))
  const blocks=ecoLives.map(({life})=>Math.floor(t/life.interval))
  const key=blocks.join(',')+'/'+ecoLives.map(({life})=>Math.floor(back/life.interval)).join(',')+'/'+Math.floor(back6)
  if(ecoTrackCache?.key===key && ecoTrackCache.record===p.record)return ecoTrackCache
  const byKey=new Map(),filled=new Map(),feeding=[],bedding=[]
  ecoLives.forEach(({life},n)=>{
    const first=Math.max(0,Math.floor(back/life.interval))
    for(let b=blocks[n];b>=first;b--){
      if((b+1)*life.interval<birth)break
      for(const e of ecoBlockEvents(n,seed,b)){
        if(e.kind==='rest'&&e.start>=birth&&e.end>=back6-life.interval)bedding.push(e)
        if((e.kind==='graze'||e.kind==='dig') && e.start>=birth && e.end>=back6-life.interval)feeding.push(e)
        if(e.kind!=='pass' || e.start<birth || e.end<back)continue
        // Each life scans newest first; nine passes per lane are enough.
        const count=filled.get(n+e.key)??0
        if(count>=9)continue
        const habitat=ecoRouteHabitat[e.route]
        // Ground as the animal set out: fixed for the pass, whenever it is read.
        const surface=ecoSurface(p,habitat,toWorld(e.start),e.species)
        if(!surface)continue
        const item={...e,surface:surface.surface,depth:surface.depth,start0:surface.start,habitat}
        filled.set(n+e.key,count+1)
        const list=byKey.get(e.key)
        if(list)list.push(item)
        else byKey.set(e.key,[item])
      }
    }
  })
  // Keep the nine most recent per lane: each later pass overprints older ones.
  const list=[]
  for(const group of byKey.values()){
    group.sort((a,b)=>b.start-a.start)
    list.push(...group.slice(0,9))
  }
  ecoPrune(ecoBlocks,ecoLives.length*900)
  ecoTrackCache={key,record:p.record,list,feeding,bedding,paths:new WeakMap()}
  return ecoTrackCache
}
function ecoTracks(seed,t,p,birth){
  const lanes=new Map()
  const cache=ecoCandidates(seed,t,p,birth)
  for(const pass of cache.list){
    if(pass.start>t)continue
    const done=ecoClamp((t-pass.start)/(pass.end-pass.start))
    const lane=lanes.get(pass.key)??[]
    // Overprinting: each later pass on the same lane weakens older prints.
    const covered=.6**lane.length
    const read=ecoLegibility(p,pass.habitat,pass,t)
    lane.push({pass,done,read,covered})
    lanes.set(pass.key,lane)
  }
  const out={}
  for(const lane of lanes.values())for(const {pass,done,read,covered} of lane){
    const legibility=read.legibility*covered
    if(legibility<.04)continue
    const to=pass.from+(pass.to-pass.from)*done
    let extent=[pass.from,to]
    if(pass.route==='tapestry.herd')extent=[0,Math.min(640,(t-pass.start)*pass.speed)]
    const meta=continuitySpecies[pass.species]
    // Geometry of a finished pass never changes; cache it.
    let paths=done>=1?cache.paths.get(pass):null
    if(!paths){
      paths=ecoRoutePath(pass.route,extent[0],extent[1],{role:pass.role,sign:pass.sign,a:pass.a,b:pass.b})
      if(done>=1)cache.paths.set(pass,paths)
    }
    const entry={species:pass.species,id:pass.id,route:pass.route,key:pass.key,start:pass.start,end:pass.end,
      direction:pass.dir,surface:pass.surface,depth:pass.depth,legibility,age:read.age,
      concealed:read.concealed,rainSince:read.rain,snowSince:read.snowfall,complete:done>=1,count:pass.count??1,
      stride:pass.fast?meta.fast:meta.stride,print:meta.print,body:meta.body,pattern:meta.pattern,
      gait:pass.fast?'fast':'walk',extent,paths}
    ;(out[pass.route]??=[]).push(entry)
  }
  // At most eight per route, the most legible first.
  for(const k in out)out[k]=out[k].sort((a,b)=>b.legibility-a.legibility).slice(0,8)
  return out
}
// Fresh foraging marks in the last six hours: graze stops and hare digs.
function ecoForaging(seed,t,p,birth,source='feeding'){
  const out=[]
  {
    for(const e of ecoCandidates(seed,t,p,birth)[source]){
      if(e.start>t || toWorld(t)-toWorld(e.end)>6*ecoHour)continue
      const habitat=ecoRouteHabitat[e.route]
      // Fresh marks follow the real stop; they weather in world time.
      const when=Math.min(t,e.end),age=toWorld(t)-toWorld(when)
      const rain=ecoSum(p,'rain',habitat,toWorld(t))-ecoSum(p,'rain',habitat,toWorld(when))
      const freshness=Math.exp(-age/(2*ecoHour)-rain/.5)*ecoEase(1-age/(6*ecoHour))*ecoEase((t-e.start)/20)
      if(freshness<.05)continue
      let at
      if(e.site)at={homestead:[e.site.x,e.site.y]}
      else if(e.route==='homestead.doe'){const q=yardStep({kind:'walk',from:e.at,to:e.at},0);at={homestead:[q.x,q.y]}}
      else if(e.route==='kingdom.pasture'){const a=hoofPoint(paddocks[0],e.at),b=hoofPoint(paddocks[1],e.at);at={kingdom:[a.x,a.y],tournament:[b.x,b.y]}}
      else at={kingdom:[e.at,bankGround(e.at)]}
      out.push({kind:e.kind,species:e.species,id:e.id,route:e.route,place:e.place,age,freshness,at})
    }
  }
  out.sort((a,b)=>b.freshness-a.freshness)
  if(source==='feeding')return out.slice(0,12)
  // Keep the freshest impression per resting site before limiting the list.
  const places=new Set()
  return out.filter(m=>{
    if(places.has(m.place))return false
    places.add(m.place)
    return true
  }).slice(0,12)
}

// ---------- Seasonal: trails, grazing, forage, habitat use ----------
// One sampled plan block per hour (every second hour for the costlier
// hare planner), weighted by the blocks it stands for.
function ecoSampled(n,seed,hour){
  const {life,every}=ecoLives[n]
  if(hour%every)return null
  const key=n*1e9+hour
  let v=ecoSamples.get(key)
  if(!v){v=ecoExtract(n,seed,Math.floor((hour*ecoHour+1800)/life.interval));ecoSamples.set(key,v)}
  return v
}
const ecoForage={
  tapestry:{grass:1,seeds:1,berries:.7,acorns:.6},coast:{grass:.6,seeds:.5,berries:.2,acorns:0},
  homestead:{grass:.9,seeds:.5,berries:.45,acorns:.7},grove:{grass:.3,seeds:.2,berries:.3,acorns:1},
  valley:{grass:1,seeds:.8,berries:.4,acorns:.3}
}
// Seasonal character of each habitat's ground flora (relative strengths).
const ecoFlora={
  tapestry:{moss:.35,fern:.3,fungi:.25,ivy:.1,shrubs:.4,seedlings:.4,groundCover:1},
  coast:{moss:.25,fern:.15,fungi:.15,ivy:.05,shrubs:.25,seedlings:.2,groundCover:.75},
  homestead:{moss:.75,fern:.6,fungi:.5,ivy:1,shrubs:.6,seedlings:.7,groundCover:.85},
  grove:{moss:1,fern:1,fungi:1,ivy:.25,shrubs:.35,seedlings:.5,groundCover:.6},
  valley:{moss:.4,fern:.35,fungi:.3,ivy:.15,shrubs:.4,seedlings:.4,groundCover:1}
}
const ecoLiving=['tapestry','coast','homestead','grove','valley']

function ecoMean(p,f,j,from,to){
  // Mean of a recorded hourly value over [from,to] world seconds.
  const a=Math.max(from,p.record.start*ecoHour)
  if(to-a<ecoHour){
    // Under an hour of history (a newborn world): the latest hourly value.
    const i=Math.max(0,Math.min(p.n-1,Math.floor(to/ecoHour)-p.record.start))
    return p.sums[f][j][i+1]-p.sums[f][j][i]
  }
  return (ecoSum(p,f,j,to)-ecoSum(p,f,j,a))/((to-a)/ecoHour)
}
// Both hour boundaries share one pass over the sampled plans.
function ecoSeasonal(seed,Ts,p,birth){
  const last=Math.floor(Ts.at(-1)/ecoHour)
  const first=Math.max(Math.floor(Ts[0]/ecoHour)-ecoSeasonHours,Math.ceil(birth/ecoHour))
  // Accumulate wear, grazing and visits from the sampled plans.
  const acc=Ts.map(T=>({T,wear:{},graze:{},visits:{},rests:{},recent:{},
    grown:memoryHabitats.map((_,j)=>ecoSum(p,'growth',j,T))}))
  const geo=ecoStatic()
  for(let h=first;h<last;h++){
    for(let n=0;n<ecoLives.length;n++){
      const events=ecoSampled(n,seed,h)
      if(!events)continue
      const {life,every}=ecoLives[n]
      const w=every*ecoHour/life.interval
      for(const a of acc){
        const {T,wear,graze,visits,rests,recent,grown}=a
        for(const e of events){
          if(e.end>T || e.start<birth)continue
          const age=T-e.end
          if(age>28*ecoDay)continue
          const habitat=ecoRouteHabitat[e.route]
          const G=grown[habitat]-ecoSum(p,'growth',habitat,e.end)
          const fade=ecoEase(1-age/(28*ecoDay))
          // One visit per identity per sampled block.
          const v=visits[e.id]??={id:e.id,species:e.species,route:e.route,days3:0,days28:0,last:-1}
          if(v.last!==h){
            v.last=h
            v.days28+=w
            if(age<3*ecoDay)v.days3+=w
          }
          const meta=continuitySpecies[e.species]
          if(e.kind==='pass'){
            const trail=e.route==='homestead.hare'?e.key:e.route
            const share=Math.abs(e.to-e.from)/geo.length.get(trail)*(e.count??1)*meta.wear*w
            // Recovery runs on growth (regrowth hours) and, more slowly, on time.
            wear[trail]=(wear[trail]??0)+share*Math.exp(-G/72-age/(10*ecoDay))*fade
            if(age<2*ecoDay)recent[trail]=(recent[trail]??0)+share
          }else if(e.kind==='graze'){
            const minutes=(e.end-e.start)/60*meta.wear*w
            graze[e.place]=(graze[e.place]??0)+minutes*Math.exp(-G/120-age/(14*ecoDay))*fade
          }else if(e.kind==='rest'){
            rests[e.place]=(rests[e.place]??0)+(e.end-e.start)/60*w*fade
          }
        }
      }
    }
  }
  ecoPrune(ecoSamples,ecoLives.length*(ecoSeasonHours+40))
  return acc.map(a=>ecoSeasonFinish(seed,a,p,birth))
}
function ecoSeasonFinish(seed,{T,wear,graze,visits,rests,recent},p,birth){
  const geo=ecoStatic()
  const {phase,seedheads}=meadow(seed,T)

  // Habitat state from the hourly record.
  const habitats={}
  ecoLiving.forEach(name=>{
    const j=ecoHabitatIndex[name]
    const snow=ecoState(p,'snow',j,T),cover=1-Math.exp(-snow/4)
    const soil=ecoState(p,'soil',j,T)
    const moist7=ecoEase((ecoMean(p,'soil',j,T-7*ecoDay,T)-.25)/.5)
    const moist3=ecoEase((ecoMean(p,'soil',j,T-3*ecoDay,T)-.25)/.5)
    const warm3=ecoEase((ecoMean(p,'temp',j,T-3*ecoDay,T)-3)/12)
    const growth7=ecoClamp((ecoSum(p,'growth',j,T)-ecoSum(p,'growth',j,T-7*ecoDay))/(7*24*.55))
    const frost3=ecoMean(p,'frost',j,T-3*ecoDay,T)
    const acorns=p.acorns[Math.max(0,Math.min(p.n,Math.floor(T/ecoHour)-p.record.start))]
    const f=ecoForage[name],fl=ecoFlora[name]
    const ground=1-cover
    const summerDry=1-ecoEase((.55-ecoMean(p,'soil',j,T-14*ecoDay,T))/.3)
    const forage={
      grass:f.grass*(.2+.8*growth7)*ground,
      seeds:f.seeds*ecoClamp(seedheads)*ground,
      berries:f.berries*ecoPulse(phase,.527,.14)*(.55+.45*summerDry)*(1-.6*frost3),
      acorns:f.acorns*ecoClamp(1-Math.exp(-acorns/30))*ground,
      acornsOnTree:f.acorns*Math.max(0,1-Math.abs(phase-.595)/.14)
    }
    // Seasonal expression: multiply onto existing or developed coverage.
    const fernSeason=ecoEase((phase-.08)/.14)*(1-.85*ecoEase((phase-.68)/.16))
    const expression={
      moss:fl.moss*(.55+.45*moist7)*(1-.25*frost3)*(1-cover),
      fern:fl.fern*(.15+.85*fernSeason)*(.7+.3*moist7)*(1-.8*cover),
      fernBronze:ecoEase((phase-.62)/.12)*(1-ecoEase((phase-.95)/.04)),
      fungi:fl.fungi*ecoClamp(ecoPulse(phase,.7,.16)*moist3*warm3*1.4),
      seedlings:fl.seedlings*ecoPulse(phase,.22,.16)*(.4+.6*growth7)*(1-cover),
      shrubLeaf:ecoEase((phase-.1)/.1)*(1-ecoEase((phase-.72)/.12)),
      ivyFlush:fl.ivy*ecoPulse(phase,.2,.12)*(.5+.5*growth7),
      ivyTint:fl.ivy*ecoPulse(phase,.84,.16),
      groundCover:fl.groundCover*(.3+.7*growth7)*(1-cover),
      growth:growth7
    }
    // Decomposition of what memory says fell: weighted stage of the wood
    // and leaves still lying, from fresh (0) to crumbling (1).
    const n=p.n,k=Math.min(n,Math.max(0,Math.floor(T/ecoHour)-p.record.start))
    let wi=0,ws=0,li=0,ls=0,gone=0
    const S=p.sums
    for(let i=Math.max(0,k-ecoSeasonHours);i<k;i++){
      const branch=p.value(i,j,'branch'),drop=p.value(i,j,'drop')
      if(branch<=0 && drop<=0)continue
      const decay=S.decay[j][k]-S.decay[j][i+1]
      if(branch>0){
        const left=Math.exp(-(S.wood[j][k]-S.wood[j][i+1]))
        wi+=branch*left;ws+=branch*left*ecoClamp(decay/150);gone+=4*branch*(1-left)
      }
      if(drop>0){
        const left=Math.exp(-(S.leaf[j][k]-S.leaf[j][i+1]))
        li+=drop*left;ls+=drop*left*ecoClamp(decay/250);gone+=drop*(1-left)
      }
    }
    const woodStage=wi>1e-6?ws/wi:0,leafStage=li>1e-6?ls/li:0
    const wood=ecoState(p,'debris',j,T)
    const decomposition={
      wood,woodStage,litter:ecoState(p,'litter',j,T),litterStage:leafStage,
      rate:ecoClamp((S.decay[j][k]-S.decay[j][Math.max(0,k-24)])/24/1.1),
      fungiOnWood:ecoClamp(wood*3)*ecoEase((woodStage-.15)/.3)*(1-ecoEase((woodStage-.85)/.15))*(.3+.7*moist3)*(.4+.6*warm3),
      enrichment:ecoClamp(1-Math.exp(-gone/6))
    }
    habitats[name]={id:name,snowCover:cover,soil,forage,expression,decomposition}
  })

  const trailsOut=geo.trails.map(r=>{
    const j=ecoHabitatIndex[r.habitat],h=habitats[r.habitat]
    const load=wear[r.id]??0
    // Scale set from surveyed loads (seeds 1, 7, 42): the busiest lanes sit
    // near 0.4-0.6 and swing with the season; hare and fox lanes stay faint.
    const intensity=.8*(1-Math.exp(-load/2500))
    const longRate=load>0?load:0,recentRate=(recent[r.id]??0)
    return {id:r.id,route:r.route,edge:r.edge,habitat:r.habitat,intensity,load,
      vegetation:1-.75*intensity,
      disturbance:intensity*(.35+.65*ecoEase((ecoState(p,'soil',j,T)-.45)/.35))*(1-h.snowCover),
      snowTrampled:h.snowCover*ecoClamp(recentRate/40),
      traffic:recentRate/2,
      recovery:longRate>0?ecoClamp(1-recentRate/Math.max(1e-6,.3*longRate)):1,
      paths:r.paths}
  })
  const grazingOut=geo.grazing.map(g=>{
    const h=habitats[g.habitat]
    const pressure=1-Math.exp(-(graze[g.id]??0)/600)
    const density=1-.55*pressure
    return {id:g.id,route:g.route,habitat:g.habitat,site:g.site,load:graze[g.id]??0,pressure,density,
      available:h.forage.grass*density,at:g.at}
  })
  const lived=(T-birth)/ecoDay
  const regulars=Object.values(visits).map(v=>({id:v.id,species:v.species,route:v.route,
    perDay3:v.days3/Math.max(.25,Math.min(3,lived)),perDay28:v.days28/Math.max(.25,Math.min(28,lived))}))
    .map(v=>({...v,trend:v.perDay28>0?Math.min(3,v.perDay3/v.perDay28):0}))
    .sort((a,b)=>a.id<b.id?-1:1)
  const restTotal=Object.values(rests).reduce((a,b)=>a+b,0)
  const resting=Object.entries(rests).map(([place,m])=>({place,use:m/restTotal})).sort((a,b)=>a.place<b.place?-1:1)
  return {habitats,trails:trailsOut,grazing:grazingOut,regulars,resting}
}

// ---------- Durable: frozen v1 rules, seed and age only ----------
// Do not change these numbers. A future rule set must keep v1 values for
// every age already reached (gate any change on age) and bump the version.
export function continuityVigor(seed,year){return .7+.6*ecoHash(seed^0x51ed,year)}
// Growing years between two world times, each seasonal year weighted by its
// seeded vigour. Continuous in time; at most 48 years are summed exactly and
// older ones count at the mean vigour of 1.
function ecoYears(seed,from,to){
  if(to<=from)return 0
  const shift=(seed%7)*ecoDay
  const a=(from+shift)/ecoYear,b=(to+shift)/ecoYear
  let total=0,y=Math.floor(b)
  const floor=Math.max(Math.floor(a),y-48)
  for(;y>=floor;y--){
    const overlap=Math.min(b,y+1)-Math.max(a,y)
    if(overlap>0)total+=overlap*continuityVigor(seed,y)
  }
  if(floor>Math.floor(a))total+=floor-a
  return total
}
const ecoGrowFrom=35*ecoDay,ecoReclaimFrom=56*ecoDay
// The ground pockets ground.mjs already draws, in ground-layer units
// (multiply by 0.75 for 800 x 450 painting units). Odd pockets already
// carry the existing saplings.
const ecoPockets={
  homestead:[[83,309,29],[313,285,16],[513,289,35],[610,287,23],[720,280,19]],
  grove:[[166,485,37],[268,530,46],[383,485,57],[625,271,25],[485,562,45]]
}
const ecoDevelopment={
  tapestry:{moss:.3,fern:.2,fungi:.2,shrubs:.25,groundCover:.6},
  coast:{moss:.2,fern:.1,fungi:.1,shrubs:.15,groundCover:.4},
  homestead:{moss:.75,fern:.6,fungi:.5,shrubs:.5,groundCover:.7},
  grove:{moss:.9,fern:.85,fungi:.7,shrubs:.35,groundCover:.5},
  valley:{moss:.3,fern:.2,fungi:.2,shrubs:.25,groundCover:.6}
}
export function continuityDurable(seed,t){
  if(!Number.isSafeInteger(seed)||seed<0)seed=0
  const birth=seed%997
  if(!Number.isFinite(t)||t<birth)t=birth
  const Y=ecoYears(seed,birth+ecoGrowFrom,t),R=ecoYears(seed,birth+ecoReclaimFrom,t)
  const curve=(years,tau)=>1-Math.exp(-years/tau)
  const development={}
  for(const [name,c] of Object.entries(ecoDevelopment))development[name]={
    years:Y,moss:c.moss*curve(Y,2),fern:c.fern*curve(Y,1.5),fungi:c.fungi*curve(Y,2),
    shrubs:c.shrubs*curve(Y,8),groundCover:c.groundCover*curve(Y,3)}
  // Seedling slots in the existing pockets: most establish within a few
  // growing years, grow to a small shrub and stop. Never a tree.
  const slots={}
  for(const [name,pockets] of Object.entries(ecoPockets)){
    slots[name]=pockets.map(([x,y,radius],i)=>{
      const salt=(name==='grove'?40:0)+i
      const viable=ecoHash(seed^0x7a11,salt)>.3
      const at=.4+7*ecoHash(seed^0x3c5,salt)
      const max=.35+.25*ecoHash(seed^0x9e1,salt)
      const age=viable?Y-at:-1
      const stage=age<0?'none':age<1?'seedling':age<4?'young':'shrub'
      const size=age<0?0:age<1?.1+.15*age:age<4?.25+(max-.25)*(age-1)/3:max
      return {pocket:i,x,y,radius,size:Math.min(.6,size),stage,existingSapling:i%2===1}
    })
  }
  // Homestead reclamation after both existing milestones complete
  // (ivy by day 38, tiles by day 52 for every seed).
  const ivyDensity=.7*curve(R,4),mossRoof=.55*curve(R,3)
  const days=(t-birth)/ecoDay
  const stage=days<1?0:days<56?1:R<1?2:R<4?3:R<10?4:5
  const {year}=meadow(seed,t)
  const reclamation={
    stage,stageName:['new','weathering','reclaiming','softening','established','mature'][stage],
    years:R,progress:curve(R,5),
    ivyDensity,mossRoof,mossWall:.5*curve(R,5),mossSteps:.6*curve(R,2.5),
    yardReclaim:.5*curve(R,6),
    // The defining architecture always stays legible.
    architectureVisible:1-(.12*ivyDensity+.06*mossRoof),
    yearVariation:continuityVigor(seed,year)-1,
    seedlings:slots.homestead}
  return {version:continuityVersion,development,slots,reclamation}
}

// ---------- Nesting ----------
function ecoNesting(seed,t,p){
  const j=ecoHabitatIndex.homestead
  const rain=ecoState(p,'rain',j,t),temp=ecoState(p,'temp',j,t)
  const weather=(1-ecoClamp(rain/.2)*.75)*(.4+.6*ecoEase((temp-2)/8))
  const nest=oakNest(seed,t)
  const {phase,year}=meadow(seed,t)
  const birthYear=meadow(seed,seed%997).year
  const span={build:[nest.build,nest.sit],sit:[nest.sit,nest.feed],feed:[nest.feed,nest.launch]}[nest.stage]
  const progress=span?ecoClamp((t-span[0])/(span[1]-span[0])):0
  const fledged=nest.stage==='empty' && t>=nest.launch && t-nest.launch<ecoDay
  const occupancy={build:.4+.4*progress,sit:1,feed:1}[nest.stage]??(fledged?1-ecoEase((t-nest.launch)/ecoDay):0)
  // Nesting seasons this hollow has seen since the world began (reuse).
  const seasons=Math.min(999,year-birthYear)
  const eligible=phase>.08 && phase<.32
  // Grove tit hollow: the existing plan only gates on the nesting window;
  // stages here are provisional metadata (build, sit, feed thirds).
  const u=ecoClamp((phase-.08)/.24)
  const tit=eligible?(u<.25?'build':u<.6?'sit':'feed'):'empty'
  const gj=ecoHabitatIndex.grove
  const gWeather=(1-ecoClamp(ecoState(p,'rain',gj,t)/.2)*.75)*(.4+.6*ecoEase((ecoState(p,'temp',gj,t)-2)/8))
  const titOccupancy=eligible?{build:.5,sit:1,feed:1}[tit]:0
  return {
    homestead:{site:'oak hollow',species:'chickadee',stage:fledged?'fledged':nest.stage,progress,lining:nest.lining,
      occupancy,activity:occupancy*weather,eligible,vacant:nest.stage==='empty'&&!fledged,
      seasons,reuse:seasons>0,launch:nest.launch},
    grove:{site:'tit hollow',species:'blue tit',stage:tit,progress:eligible?u:0,occupancy:titOccupancy,
      activity:titOccupancy*gWeather,eligible,vacant:!eligible,provisional:true}
  }
}

// ---------- Assembly ----------
let ecoSeasonCache,ecoFrame
// Blend two seasonal states of the same shape. Entries of lists pair by
// id (or place); geometry is fixed and taken as is.
const ecoKey=x=>x?.id??x?.place
function ecoBlend(a,b,u){
  if(typeof b==='number')return typeof a==='number'?a+(b-a)*u:b
  if(Array.isArray(b)){
    if(!Array.isArray(a))return b
    return b.map((x,i)=>{
      const key=ecoKey(x)
      const y=key===undefined||ecoKey(a[i])===key?a[i]:a.find(z=>ecoKey(z)===key)
      return y===undefined?x:ecoBlend(y,x,u)
    })
  }
  if(b&&typeof b==='object'){
    if(!a||typeof a!=='object')return b
    const r={}
    for(const key in b)r[key]=key==='paths'||key==='at'?b[key]:ecoBlend(a[key],b[key],u)
    return r
  }
  return b
}
// Ecological state at world second t. Seasonal state is computed at the
// two surrounding hour boundaries and blended (in 15-second steps); tracks
// and fresh foraging marks use full time. See engine/ENVIRONMENT.md.
let ecoResult
// `t` is the world (calendar) time that drives weather, ground and growth.
// `now` is physical time, the clock of every animal: passes and stops are
// found, and footprints placed, along it, so accelerated world speed never
// moves a footprint ahead of its animal. Without `now` the two are the same.
export function ecologyAt(seed,t,natural=t,built=t,roof=1,wall=1,garden=1,lane=1,now=t){
  if(!Number.isSafeInteger(seed)||seed<0)seed=0
  const birth=seed%997
  if(!Number.isFinite(t)||t<birth)t=birth
  // Half-second resolution: one evaluation serves every frame in the step.
  t=Math.max(birth,Math.floor(t*2)/2)
  now=Number.isFinite(now)?Math.max(birth,Math.floor(now*2)/2):t
  ecoReset(seed)
  const growthStep=Math.floor(natural/15),buildingStep=Math.floor(built/15)
  const stamp=[growthStep,buildingStep,roof,wall,garden,lane,now].join('/')
  if(ecoResult?.t===t&&ecoResult.stamp===stamp)return ecoResult.value
  const record=memoryRecord(seed,t)
  const p=ecoSums(record)
  const hour=Math.floor(t/ecoHour)
  if(ecoSeasonCache?.hour!==hour||ecoSeasonCache.record!==record){
    const [a,b]=ecoSeasonal(seed,[Math.max(birth,hour*ecoHour),(hour+1)*ecoHour],p,birth)
    ecoSeasonCache={hour,record,a,b}
  }
  const step=Math.floor(t/15)
  if(ecoFrame?.step!==step||ecoFrame.hour!==hour||ecoFrame.stamp!==stamp){
    const u=ecoClamp((step*15-hour*ecoHour)/ecoHour)
    const durable=continuityDurable(seed,growthStep*15)
    if(buildingStep!==growthStep)durable.reclamation=continuityDurable(seed,buildingStep*15).reclamation
    const r=durable.reclamation
    r.mossRoof*=roof
    r.ivyDensity*=wall
    r.mossGarden=r.mossWall*garden
    r.mossWall*=wall
    r.mossSteps*=wall
    r.yardReclaim*=lane
    r.architectureVisible=1-(.12*r.ivyDensity+.06*r.mossRoof)
    ecoFrame={step,hour,stamp,seasonal:ecoBlend(ecoSeasonCache.a,ecoSeasonCache.b,u),durable}
  }
  const {seasonal,durable}=ecoFrame
  const nesting=ecoNesting(seed,t,p)
  const habitats={}
  for(const name of ecoLiving)habitats[name]={...seasonal.habitats[name],development:durable.development[name],
    slots:durable.slots[name]??[]}
  const value={version:continuityVersion,habitats,
    tracks:ecoTracks(seed,now,p,birth),foraging:ecoForaging(seed,now,p,birth),
    trails:seasonal.trails,grazing:seasonal.grazing,regulars:seasonal.regulars,resting:seasonal.resting,
    bedding:ecoForaging(seed,now,p,birth,'bedding'),nesting,reclamation:durable.reclamation}
  ecoResult={t,stamp,value}
  return value
}

// Which ecological state a destination reads. Nested and parent views of
// one place share the same objects; points are given per view id.
const ecoViews={
  tapestry:{habitat:'tapestry',routes:['tapestry.herd'],homestead:true},
  overview:{habitat:'tapestry',routes:[],homestead:true},
  coast:{habitat:'coast',routes:[],homestead:true},
  homestead:{habitat:'homestead',routes:['homestead.doe','homestead.hare','homestead.fox'],homestead:true,nest:'homestead'},
  grove:{habitat:'grove',routes:[],nest:'grove'},
  ancientSpring:{habitat:'grove',routes:[]},
  east:{habitat:'tapestry',routes:[],homestead:true},
  kingdom:{habitat:'valley',routes:['kingdom.pasture','kingdom.bank']},
  tournament:{habitat:'valley',routes:['kingdom.pasture']},
  sunkenSanctuary:{habitat:'coast',routes:[]},
  oceanShoreline:{habitat:'coast',routes:[]},
  springShoreline:{habitat:'grove',routes:[]}
}
export function ecologyFor(ecology,view){
  if(!ecology||!view)return null
  const v=ecoViews[view.id]
  if(!v)return null
  const visible=x=>v.routes.includes(x.route)
  return {habitat:ecology.habitats[v.habitat],
    tracks:v.routes.flatMap(r=>ecology.tracks[r]??[]).filter(x=>x.paths[view.id]),
    trails:ecology.trails.filter(x=>visible(x)&&x.paths[view.id]),
    grazing:ecology.grazing.filter(x=>visible(x)&&x.at[view.id]),
    foraging:ecology.foraging.filter(x=>visible(x)&&x.at[view.id]),
    bedding:(ecology.bedding??[]).filter(x=>visible(x)&&x.at[view.id]),
    nest:v.nest?ecology.nesting[v.nest]:null,
    reclamation:v.homestead?ecology.reclamation:null}
}
