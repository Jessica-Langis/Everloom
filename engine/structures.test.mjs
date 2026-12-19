import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,changeRate,createWorld,observe,recover,historyRates} from './world.mjs'
import {registry,structuresFor,stage,intervene} from './structures.mjs'
import {views} from './destinations.mjs'

const H=3600000,D=24*H
const start=createWorld(0,41)
const parts=(world,id='fold.cottage')=>world.structures.buildings[id].components
const load=w=>recover(JSON.stringify(w),null).world

test('all perspectives share world components and protected views fail closed',()=>{
  const forView=id=>structuresFor(start.structures,views.find(v=>v.id===id))
  for(const id of ['tapestry','overview','coast','homestead'])
    assert.equal(forView(id)['fold.cottage'].components,parts(start))
  for(const id of ['tapestry','overview','coast'])
    assert.equal(forView(id)['fold.mill'].components.wheel,parts(start,'fold.mill').wheel)
  for(const id of ['east','overview','kingdom','tournament'])
    assert.equal(forView(id)['keep.tower'].components,parts(start,'keep.tower'))
  for(const v of [...views.filter(v=>v.water||v.id==='grove'),{id:'ocean'},{id:'kingdom',water:true}]){
    assert.deepEqual(structuresFor(start.structures,v),{})
    assert.throws(()=>intervene(start,v.id,{kind:'policy',occupied:true,resources:1}))
  }
  assert.equal(new Set(views.flatMap(v=>Object.keys(forView(v.id)))).size,Object.keys(registry).length)
})

test('v1 milestones migrate, corrupt components recover and future records are protected',()=>{
  const old={version:1,age:230*H,through:240*H,seed:41}
  const w=load(old)
  assert.equal(w.age,old.age)
  assert.equal(w.through,old.through)
  assert.ok(observe(w).roof&&observe(w).growth)
  assert.deepEqual(load(w),w)
  const backup=JSON.stringify(w)
  parts(w).roof.condition=null
  assert.equal(recover(JSON.stringify(w),backup).status,'recovered')
  w.structures.version++
  assert.equal(recover(JSON.stringify(w),backup).status,'newer')
})

test('material wear, maintenance, vacancy, exposure and structural limits',()=>{
  const id='village.one'
  const occupied=advance(start,28*D)
  const vacant=advance(intervene(start,id,{kind:'policy',occupied:false,resources:1}),28*D)
  const a=parts(occupied,id),b=parts(vacant,id)
  assert.ok(a.roof.condition>b.roof.condition)
  assert.ok(a.roof.maintenance>0&&b.roof.maintenance===0)
  assert.ok(b.shutters.condition<b.foundation.condition)
  assert.ok(b.timber.exposure.vacant===672&&a.timber.exposure.use===672)
  for(const f of ['moisture','rain','sun','wind','vegetation','thaw','storm'])assert.ok(a.roof.exposure[f]>0,f)
  assert.deepEqual([1,.8,.6,.4,.2].map(stage),['maintained','weathered','neglected','damaged','ruined'])
  // This test is about structural limits, so freeze the civilization clock.
  // With 9D running, a resettled Fold would be mended (see settlements.test.mjs).
  const frozen=changeRate(start,0,'civilization',0)
  const far=advance(frozen,10**13)
  assert.equal(stage(parts(far).roof.condition),'ruined')
  assert.ok(parts(far,'keep.tower').foundation.condition>.4)
  assert.deepEqual(far,advance(load(advance(frozen,28*D)),far.through))
})

test('repair, restoration and rebuilding span checkpoints with bounded records',()=>{
  const act=(w,kind,amount)=>intervene(w,'fold.cottage',{kind,part:'roof',hours:20,amount})
  const broken=act(start,'damage',.75)
  const job=act(broken,'repair',.3)
  const halfway=load(advance(job,10*H))
  const done=advance(halfway,24*H)
  assert.ok(parts(halfway).roof.condition>parts(broken).roof.condition)
  assert.ok(parts(done).roof.condition>parts(halfway).roof.condition)
  assert.deepEqual(advance(load(done),72*H),advance(job,72*H))
  const restored=advance(act(done,'restore',.3),44*H)
  assert.ok(parts(restored).roof.repair>=.6)
  assert.ok(!observe(restored).roof)
  let next=advance(act(restored,'rebuild',1),64*H)
  assert.equal(parts(next).roof.generation,2)
  for(let i=0;i<20;i++)next=act(next,'damage',.01)
  assert.equal(parts(next).roof.events.length,12)
  assert.ok(parts(next).roof.damage>.94)
  assert.deepEqual(load(next),next)
})

test('independent prospective rates, frozen domains, live sky and offline catch-up',()=>{
  for(const rate of historyRates){
    const w=changeRate(start,2*D,'architecture',rate)
    const end=advance(load(w),4*D)
    assert.equal(end.clocks.architecture.elapsed,(2+2*rate)*D)
    assert.equal(end.clocks.environment.elapsed,4*D)
    assert.equal(end.clocks.civilization.elapsed,4*D)
    assert.deepEqual(observe(end).sky,observe(advance(start,4*D)).sky)
    assert.deepEqual(observe(end).plants,observe(advance(start,4*D)).plants)
  }
  const frozen=changeRate(start,D,'architecture',0)
  const rapid=changeRate(frozen,D,'environment',30)
  const future=advance(load(changeRate(rapid,D,'civilization',.25)),5*D)
  assert.deepEqual(future.structures,frozen.structures)
  assert.equal(future.clocks.civilization.elapsed,2*D)
  assert.ok(observe(future).environment.history.sapling>.9)
  assert.equal(observe(future).environment.ecology.reclamation.progress,0)
  const still=advance(changeRate(start,0,'environment',0),120*D)
  assert.equal(observe(still).environment.history.sapling,0)
  assert.ok(observe(still).environment.ecology.reclamation.progress>0)
  assert.throws(()=>changeRate(start,1,'architecture',3))
})
