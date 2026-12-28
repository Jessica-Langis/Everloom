import test from 'node:test'
import assert from 'node:assert/strict'
import {ecologyAt,ecologyFor,continuityDurable,continuityVersion,continuitySpecies} from './continuity.mjs'
import {memoryRecord,memoryRecordFields} from './memory.mjs'
import {createWorld,advance,progress,recover,observe,owed,settle} from './world.mjs'
import {views} from './destinations.mjs'
import {yardDoe,yardCompanion} from '../art/doe/visit.mjs'
import {hareLife} from './hare-life.mjs'
import {gateFox} from '../art/fox/visit.mjs'
import {meadowHorses} from './horses.mjs'
import {hillHerd} from '../art/doe/herd.mjs'
import {bankVisit} from './kingdom-life.mjs'
import {successionAt} from './succession.mjs'

const day=86400,hour=3600
const birth=seed=>seed%997
const lives={'homestead.doe':[yardDoe,yardCompanion],'homestead.hare':[hareLife],'homestead.fox':[gateFox],
  'tapestry.herd':[hillHerd],'kingdom.pasture':[meadowHorses],'kingdom.bank':[bankVisit]}
const habitatOf={'homestead.doe':2,'homestead.hare':2,'homestead.fox':2,'tapestry.herd':0,'kingdom.pasture':4,'kingdom.bank':4}
const recorded=(seed,t,habitat,field)=>{
  // End-of-hour value interpolated across the hour, as continuity reads it.
  const r=memoryRecord(seed,t),K=memoryRecordFields.length,F=memoryRecordFields.indexOf(field)
  const k=t/hour-r.start-1,i=Math.max(0,Math.min(r.end-r.start,Math.floor(k))),i1=Math.min(r.end-r.start,i+1)
  const at=j=>r.data[(j*6+habitat)*K+F]
  return at(i)+(at(i1)-at(i))*Math.min(1,Math.max(0,k-i))
}
function numbers(value,visit,path=''){
  if(typeof value==='number')return visit(value,path)
  if(Array.isArray(value))return value.forEach((v,i)=>numbers(v,visit,path+'['+i+']'))
  if(value&&typeof value==='object')for(const k in value)numbers(value[k],visit,path+'.'+k)
}

test('every footprint belongs to an actual planned pass on a suitable surface',()=>{
  let checked=0,surfaces=new Set()
  for(const seed of [1,42]){
    for(const d of [57.2,61.5,66.1,73.4,78.2,80.9]){
      const t=birth(seed)+d*day
      const e=ecologyAt(seed,t)
      for(const [route,list] of Object.entries(e.tracks)){
        assert.ok(list.length<=8)
        for(const x of list){
          // The pass exists in the species' own plan, already begun.
          const found=lives[route].some(life=>life.plan(seed,Math.floor(x.start/life.interval)).some(a=>a.start===x.start&&a.end===x.end&&!a.hidden))
          assert.ok(found,`${route} ${x.id} ${x.start}`)
          assert.ok(x.start<=t && x.age>=0 && x.age<=day)
          assert.ok(x.legibility>=.04 && x.legibility<=1)
          assert.ok([1,-1].includes(x.direction))
          assert.ok(x.stride===continuitySpecies[x.species].stride||x.stride===continuitySpecies[x.species].fast)
          // Mud and damp prints need wet ground, snow prints need lying snow.
          const h=habitatOf[route]
          if(x.surface==='snow')assert.ok(recorded(seed,x.start,h,'snow')>=1)
          if(x.surface==='mud')assert.ok(recorded(seed,x.start,h,'soil')>=.7)
          if(x.surface==='damp')assert.ok(recorded(seed,x.start,h,'soil')>=.48)
          if(x.surface==='dry')assert.equal(x.species,'horse')
          surfaces.add(x.surface)
          // Coordinates exist for every view that draws the route.
          for(const v of Object.keys(x.paths))assert.ok(x.paths[v].length>=2 && x.paths[v].flat().every(Number.isFinite))
          checked++
        }
      }
    }
  }
  assert.ok(checked>100,`${checked} tracks checked`)
  for(const s of ['mud','damp','snow'])assert.ok(surfaces.has(s),s)
})

test('prints fade with time and rain, and snow conceals them',()=>{
  const seed=1
  let compared=0,gone=0,weakened=0,rained=0,covered=0
  const all=t=>Object.values(ecologyAt(seed,t).tracks).flat()
  for(let d=56;d<84;d+=.5){
    const t=birth(seed)+d*day
    const now=all(t),next=all(t+3*hour)
    for(const x of now){
      // Rain softens mud and damp prints; fresh snow fills or hides them.
      if(x.surface!=='snow'){
        assert.ok(x.legibility<=Math.exp(-x.rainSince/.35)+1e-9)
        if(x.rainSince>.3)rained++
        if(x.snowSince>0){assert.ok(x.concealed>0);covered++}
      }
      if(!x.complete || x.surface==='snow')continue
      compared++
      const later=next.find(y=>y.key===x.key&&y.start===x.start)
      if(!later){gone++;continue}
      // Never more legible later: time, rain, snow and overprinting only remove.
      assert.ok(later.legibility<=x.legibility+1e-9,`${x.key} ${x.start}`)
      if(later.legibility<x.legibility*.5)weakened++
    }
  }
  assert.ok(compared>50 && gone>10 && weakened>5,`compared ${compared} gone ${gone} weakened ${weakened}`)
  assert.ok(rained+covered>0,`rained ${rained} covered ${covered}`)
})

test('trail wear accumulates from nothing, stays bounded and recovers without traffic',()=>{
  const seed=7
  const trail=(t,id)=>ecologyAt(seed,t).trails.find(x=>x.id===id)
  assert.equal(trail(birth(seed),'homestead.doe').intensity,0)
  const early=trail(birth(seed)+.5*day,'homestead.doe').intensity
  const later=trail(birth(seed)+4*day,'homestead.doe').intensity
  assert.ok(early>0 && later>early)
  // Recovery: across a stretch with no horse passes the pasture trail only recedes.
  let found=false
  for(let d=40;d<60 && !found;d+=.05){
    const t0=birth(seed)+d*day
    const quiet=[...Array(16)].every((_,k)=>!meadowHorses.plan(seed,Math.floor((t0+k*260)/260)).some(a=>!a.hidden&&a.from!==a.to))
    if(!quiet)continue
    const a=trail(t0+1800,'kingdom.pasture'),b=trail(t0+3600,'kingdom.pasture')
    // Sampled traffic beyond the quiet stretch can still enter; check the recent load did not grow.
    if(b.traffic<=a.traffic){assert.ok(b.intensity<=a.intensity+1e-9);found=true}
  }
  assert.ok(found,'found a quiet pasture interval')
  // Bounded and never permanent: busy lanes swing with the seasons.
  const doe=[]
  for(let d=56;d<84;d+=1)doe.push(trail(birth(seed)+d*day,'homestead.doe').intensity)
  assert.ok(Math.max(...doe)<=.8 && Math.min(...doe)>0)
  assert.ok(Math.max(...doe)-Math.min(...doe)>.1,'wear varies with season')
  for(const x of ecologyAt(seed,birth(seed)+70*day).trails){
    assert.ok(x.intensity>=0 && x.intensity<=.8 && x.vegetation>=.4 && x.vegetation<=1,x.id)
    assert.ok(x.disturbance>=0 && x.disturbance<=x.intensity+1e-9)
  }
})

test('grazing follows actual feeding stops and regrows; density never goes bare',()=>{
  const seed=1
  const e=ecologyAt(seed,birth(seed)+70*day)
  const at=id=>e.grazing.find(x=>x.id===id)
  // Horses graze on the open lawn only (stops at .28-.58); the ends are hidden.
  assert.equal(at('kingdom.pasture0').pressure,0)
  assert.equal(at('kingdom.pasture3').pressure,0)
  assert.equal(at('kingdom.pasture4').pressure,0)
  assert.ok(at('kingdom.pasture1').pressure>.3)
  for(const x of e.grazing)assert.ok(x.density>=.45 && x.density<=1 && x.available<=1)
  // Regrowth in the growing season: pressure lower in summer than in late winter.
  const p=d=>ecologyAt(seed,birth(seed)+d*day).grazing.find(x=>x.id==='kingdom.pasture1').pressure
  assert.ok(p(73)<p(80),'summer regrowth')
  // New worlds start ungrazed.
  for(const x of ecologyAt(seed,birth(seed)).grazing)assert.equal(x.pressure,0)
})

test('seasonal habitat behaviour: ferns, fungi, forage and nests follow the year',()=>{
  const seed=42
  const h=(d,name)=>ecologyAt(seed,birth(seed)+d*day).habitats[name]
  // Phase is about (d+seed%7)/28 within each year.
  const at=phase=>56+phase*28-(seed%7)
  assert.ok(h(at(.45),'grove').expression.fern>h(at(.9),'grove').expression.fern*2)
  assert.ok(h(at(.72),'grove').expression.fungi>=h(at(.3),'grove').expression.fungi)
  assert.equal(h(at(.3),'grove').expression.fungi,0)
  assert.ok(h(at(.6),'grove').forage.acornsOnTree>.5 && h(at(.2),'grove').forage.acornsOnTree===0)
  assert.ok(h(at(.53),'homestead').forage.berries>h(at(.1),'homestead').forage.berries)
  // Distinct habitats develop distinct patterns.
  const summer=ecologyAt(seed,birth(seed)+at(.4)*day).habitats
  assert.ok(summer.grove.expression.moss>summer.coast.expression.moss)
  assert.ok(summer.homestead.expression.ivyFlush>=summer.grove.expression.ivyFlush)
  // Nest occupancy only in the nesting season, with the hollow reused.
  const seen=new Set()
  for(let d=56;d<84;d+=.25){
    const n=ecologyAt(seed,birth(seed)+d*day).nesting
    seen.add(n.homestead.stage)
    if(['build','sit','feed'].includes(n.homestead.stage))assert.ok(n.homestead.occupancy>0)
    if(n.homestead.stage==='empty')assert.equal(n.homestead.occupancy,0)
    assert.equal(n.grove.stage!=='empty',n.grove.eligible)
    assert.ok(n.homestead.activity<=n.homestead.occupancy+1e-9)
    assert.ok(n.homestead.reuse && n.homestead.seasons>=2)
  }
  for(const s of ['empty','build','sit','feed','fledged'])assert.ok(seen.has(s),s)
})

test('growth, decay and reclamation are bounded over decades and keep the architecture legible',()=>{
  for(const seed of [0,1,996,0xffffffff]){
    let last=-1
    for(const days of [0,30,56,60,120,365,3650,40000]){
      const d=continuityDurable(seed,birth(seed)+days*day)
      numbers(d,(v,path)=>{
        if(/years|stage$|\.x$|\.y$|radius|pocket|version/.test(path))return
        assert.ok(v>=-.31 && v<=1,`${path} ${v}`)
      })
      assert.ok(d.reclamation.architectureVisible>=.88)
      assert.ok(d.reclamation.progress>=last);last=d.reclamation.progress
      for(const s of Object.values(d.slots).flat())assert.ok(s.size<=.6 && ['none','seedling','young','shrub'].includes(s.stage))
      if(days<56)assert.equal(d.reclamation.years,0)
    }
  }
  const e=ecologyAt(5,birth(5)+300*day)
  for(const h of Object.values(e.habitats))numbers(h,(v,path)=>{
    if(/years|\.x$|\.y$|radius|pocket/.test(path))return
    assert.ok(v>=0 && v<=1,`${path} ${v}`)
  })
})

test('durable ecology is frozen: pinned v1 values, independent of weather and wildlife',()=>{
  assert.equal(continuityVersion,1)
  // Recorded from the first v1 implementation. Never update these to pass.
  const pins=[[1,100,1.3928501663482467,0.20583582824972246,'softening'],[42,900,29.99445432961016,0.6996123038045022,'mature'],
    [77,10000,354.6071542879101,0.7,'mature']]
  for(const [seed,days,years,ivy,stage] of pins){
    const r=continuityDurable(seed,birth(seed)+days*day).reclamation
    assert.equal(r.years,years);assert.equal(r.ivyDensity,ivy);assert.equal(r.stageName,stage)
  }
  // The existing milestones keep their age rules (values pinned on main before 6A).
  assert.equal(successionAt(77,400*hour+birth(77),2).ivy,0.3948010692374527)
  // Same answer whatever the memory and plan caches hold.
  ecologyAt(3,birth(3)+50*day)
  assert.deepEqual(continuityDurable(42,birth(42)+900*day),continuityDurable(42,birth(42)+900*day))
})

test('parent and nested views share one ecological state',()=>{
  const seed=1,t=birth(seed)+70.3*day
  const e=ecologyAt(seed,t)
  const of=id=>ecologyFor(e,views.find(v=>v.id===id))
  const k=of('kingdom'),tour=of('tournament')
  assert.equal(k.habitat,tour.habitat)
  const pk=k.trails.find(x=>x.id==='kingdom.pasture'),pt=tour.trails.find(x=>x.id==='kingdom.pasture')
  assert.equal(pk,pt)
  assert.ok(pk.paths.kingdom && pk.paths.tournament)
  for(const x of tour.tracks)assert.ok(k.tracks.includes(x))
  assert.equal(of('grove').habitat,of('ancientSpring').habitat)
  for(const id of ['tapestry','overview','coast','homestead','east'])assert.equal(of(id).reclamation,e.reclamation)
  assert.equal(of('grove').reclamation,null)
  assert.equal(of('homestead').nest,e.nesting.homestead)
  for(const v of views){
    const f=ecologyFor(e,v)
    assert.ok(f,v.id)
    for(const x of [...f.tracks,...f.trails])assert.ok(x.paths[v.id],v.id)
  }
  assert.equal(ecologyFor(null,views[0]),null)
  assert.equal(ecologyFor(e,null),null)
})

test('returning after an absence follows the environment and leaves civilization paused; saves are unchanged',()=>{
  for(const seed of [1,996]){
    const start=createWorld(0,seed)
    for(const away of [2*hour,3*day,40*day,2*365*day]){
      // Closed for `away` seconds: a single gap, or the same gap taken as
      // several closed spans. Both must land on one identical world.
      const once=progress(start,away*1000)
      let pieces=start
      for(let i=1;i<=4;i++)pieces=progress(pieces,Math.round(away*1000*i/4))
      assert.equal(owed(once),false,'nothing is owed: closed time is never replayed')
      // Environment follows the closed time ...
      assert.equal(once.clocks.calendar.elapsed,start.clocks.calendar.elapsed+away*1000*(once.speed/4)/1)
      assert.equal(once.clocks.environment.elapsed,once.clocks.calendar.elapsed)
      // ... civilization, architecture and generations do not.
      for(const k of ['architecture','civilization'])assert.deepEqual(once.clocks[k],start.clocks[k],k+' paused')
      assert.deepEqual(once.structures,start.structures,'no restoration or aging while closed')
      assert.deepEqual(pieces.clocks,once.clocks,`seed ${seed} after ${away}: splitting the absence changes nothing`)
      assert.deepEqual(observe(pieces).environment.ecology,observe(once).environment.ecology)
      // First paint is never stale: the arrival world is already resolved.
      assert.equal(JSON.stringify(settle(once)),JSON.stringify(once))
      // Repeated reloads at the same instant add nothing.
      assert.equal(progress(once,once.through),once)
    }
  }
  const primary=advance(createWorld(1000,9),60*day*1000)
  const saved=JSON.stringify(primary)
  const restored=recover('corrupt',saved)
  assert.equal(restored.status,'recovered')
  assert.deepEqual(observe(restored.world).environment.ecology,observe(primary).environment.ecology)
  assert.deepEqual(Object.keys(primary).sort(),['age','clocks','seed','speed','structures','through','version'])
  assert.equal(JSON.stringify(primary),saved,'observing never writes the save')
})

test('watching continuously and arriving cold agree where both are active',()=>{
  // With the whole span active (tools, preview), history is owed in a cold
  // arrival and settled before drawing: the result equals watching it in steps.
  for(const seed of [1,996]){
    const start=createWorld(0,seed)
    for(const away of [3*day,40*day]){
      let later=advance(start,away*1000)
      while(owed(later))later=settle(later)
      let walk=start
      for(let s=away-600;s<=away;s+=37)walk=advance(walk,s*1000)
      walk=advance(walk,later.through)
      while(owed(walk))walk=settle(walk)
      assert.deepEqual(observe(later).environment.ecology,observe(walk).environment.ecology,`seed ${seed} after ${away}`)
    }
  }
})

test('invalid input falls back safely',()=>{
  for(const [seed,t] of [[-1,5],[1.5,100],[NaN,NaN],[3,-1e9],[3,Infinity]]){
    const e=ecologyAt(seed,t)
    assert.equal(e.version,1)
    numbers(e,v=>assert.ok(Number.isFinite(v)))
  }
  assert.ok(continuityDurable(-4,NaN).reclamation.years===0)
})

test('reconstruction cost and caches stay bounded over years',()=>{
  const seed=11
  let t=birth(seed)+300*day
  let started=performance.now()
  ecologyAt(seed,t)
  const cold=performance.now()-started
  let hourly=0
  for(let k=1;k<=24;k++){
    observe({version:1,seed,age:(t-birth(seed)+k*hour)*1000,through:0})
    started=performance.now()
    ecologyAt(seed,t+k*hour)
    hourly+=performance.now()-started
  }
  started=performance.now()
  for(let k=0;k<2000;k++)ecologyAt(seed,t+24*hour+k/60)
  const frame=(performance.now()-started)/2000
  for(const jump of [day,30*day,365*day,3650*day]){t+=jump;ecologyAt(seed,t)}
  // Generous ceilings for shared test machines; the measured values are in HANDOFF.
  assert.ok(cold<1500,`cold ${cold.toFixed(0)} ms`)
  assert.ok(hourly/24<300,`hourly ${(hourly/24).toFixed(1)} ms`)
  assert.ok(frame<1,`per frame ${frame.toFixed(3)} ms`)
  const e=ecologyAt(seed,t)
  assert.ok(Object.values(e.tracks).flat().length<=6*8)
  assert.ok(e.foraging.length<=12 && e.regulars.length<=16 && e.trails.length<40)
})

test('rest impressions stay bounded, local and outside saved history',()=>{
  const w=advance(createWorld(0,0),4*864e5),before=JSON.stringify(w)
  const eco=observe(w).environment.ecology
  assert.ok(eco.bedding.length>0&&eco.bedding.length<=12)
  assert.equal(new Set(eco.bedding.map(m=>m.place)).size,eco.bedding.length)
  for(const v of views)for(const mark of ecologyFor(eco,v)?.bedding??[]){
    assert.ok(mark.at[v.id].every(Number.isFinite))
    assert.ok(mark.age>=0&&mark.freshness>0&&mark.freshness<=1)
  }
  assert.equal(JSON.stringify(w),before)
})
