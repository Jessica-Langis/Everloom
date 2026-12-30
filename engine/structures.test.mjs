import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,progress,setSpeed,createWorld,observe,recover} from './world.mjs'
import {registry,structuresFor,stage,intervene,structuralHistory} from './structures.mjs'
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
  // Structure wear alone, over 28 days: the settlement policy is not applied here.
  const aged=w=>({structures:structuralHistory(41,28*24,w.structures,true)})
  const occupied=aged(start)
  const vacant=aged(intervene(start,id,{kind:'policy',occupied:false,resources:1}))
  const a=parts(occupied,id),b=parts(vacant,id)
  assert.ok(a.roof.condition>b.roof.condition)
  assert.ok(a.roof.maintenance>0&&b.roof.maintenance===0)
  assert.ok(b.shutters.condition<b.foundation.condition)
  assert.ok(b.timber.exposure.vacant===672&&a.timber.exposure.use===672)
  for(const f of ['moisture','rain','sun','wind','vegetation','thaw','storm'])assert.ok(a.roof.exposure[f]>0,f)
  assert.deepEqual([1,.8,.6,.4,.2].map(stage),['maintained','weathered','neglected','damaged','ruined'])
  // This test is about structural limits, so age the structures alone: the
  // settlement policy (which would mend a resettled Fold) is not applied.
  const left=['fold.cottage','keep.tower'].reduce((w,b)=>intervene(w,b,{kind:'policy',occupied:false,resources:0}),start)
  const far={structures:structuralHistory(41,Math.floor(10**13/H),left.structures)}
  assert.equal(stage(parts(far).roof.condition),'ruined')
  assert.ok(parts(far,'keep.tower').foundation.condition>.4)
  assert.deepEqual(far.structures,structuralHistory(41,Math.floor(10**13/H),load(left).structures))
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

test('one world speed drives every clock, closed time pauses the built world, and the sky stays live',()=>{
  for(const speed of [1,4,8,16,32]){
    const w=setSpeed(advance(start,2*D),2*D,speed),k=speed/4
    const end=advance(load(w),4*D)
    // The same real time passes, so every domain moves by the same world time.
    for(const key of ['calendar','environment','architecture','civilization'])
      assert.equal(end.clocks[key].elapsed,2*D+2*D*k,key+' at '+speed)
  }
  // Speed changes are continuous: the past keeps the speed it had.
  const mixed=advance(setSpeed(advance(setSpeed(start,0,8),D),D,1),2*D)
  assert.equal(mixed.clocks.calendar.elapsed,2.25*D)
  assert.equal(mixed.clocks.architecture.elapsed,mixed.clocks.calendar.elapsed)
  assert.throws(()=>setSpeed(start,1,3))
  // Closed time: environment and calendar follow, the built world waits.
  const closed=progress(load(advance(start,D)),40*D)
  assert.equal(closed.clocks.environment.elapsed,40*D)
  assert.equal(closed.clocks.architecture.elapsed,D)
  assert.equal(closed.clocks.civilization.elapsed,D)
  assert.deepEqual(closed.structures,advance(start,D).structures)
  assert.ok(observe(closed).environment.ecology.reclamation.progress>=0)
})

test('maintained cottage resists legacy roof loss without rewriting vacant history',()=>{
  const w=createWorld(0,7)
  const aged=advance(w,163*H)
  assert.ok(parts(aged).roof.condition>.95)
  assert.ok(parts(aged).masonry.condition>.95)
  assert.deepEqual(load(aged),aged)
  assert.deepEqual(advance(load(advance(w,91*H)),163*H),aged)
  const old=load({version:1,age:240*H,through:240*H,seed:7})
  assert.ok(parts(old).roof.condition<=.4)
})

import {shelterReady} from './hearth.mjs'
test('promised repairs do not supply shelter until the roof is sound',()=>{
  for(const id of ['fold.cottage','village.one','village.two','village.bank']){
    const roof={condition:.19,work:{amount:.8}}
    const b={occupied:true,components:{roof}}
    const s={buildings:{[id]:b}}
    assert.equal(shelterReady(s,id),false)
    roof.condition=.7
    assert.equal(shelterReady(s,id),true)
    b.occupied=false
    assert.equal(shelterReady(s,id),false)
  }
})
