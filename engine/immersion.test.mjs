import test from 'node:test'
import assert from 'node:assert/strict'
import {headlandCycle} from './coast-motion.mjs'
import {hearthState,shoreWheel} from './hearth.mjs'
import {roofCoverage} from './homestead-art.mjs'
import {createWorld,observe,advance,setSpeed,worldSpeeds,restoreProsperity} from './world.mjs'
import {views} from './destinations.mjs'

test('breakers advance monotonically even on old clocks at every world speed',()=>{
  for(const speed of worldSpeeds){
    const w=setSpeed(createWorld(0,45),0,speed)
    const s=observe(advance(w,5000))
    assert.equal(s.seconds,50)
    for(const t of [0,s.seconds,89000,86400*365])for(let i=0;i<6;i++){
      const phase=headlandCycle(t,i)
      const delta=headlandCycle(t+.05,i)-phase
      assert.ok(delta>.005&&delta<.012)
      assert.ok(Number.isFinite(Math.sin(Math.PI*(phase-Math.floor(phase)))**.8))
    }
  }
})

test('distant roof repairs follow actual work and never cover a remnant',()=>{
  const w=advance(createWorld(0,45),3000000)
  for(const id of ['fold.cottage','fold.mill']){
    const b=w.structures.buildings[id],k=b.components.roof
    k.condition=.15
    assert.equal(roofCoverage(b,20),0)
    k.base={hour:10}
    k.work={kind:'repair',hours:20,amount:.6}
    assert.equal(roofCoverage(b,20),.5)
    assert.equal(roofCoverage({...b,remnant:true},30),0)
    assert.equal(roofCoverage(restoreProsperity(w).structures.buildings[id],30),1)
  }
})

test('mill lights and wheel respect Shore occupation independently of the cottage',()=>{
  const s=observe(advance(createWorld(0,45),11000000))
  const b=s.buildings['fold.mill']
  s.buildings['fold.cottage'].occupied=false
  assert.equal(hearthState(s).lit,0)
  assert.ok(hearthState(s,true).lit>.1)
  assert.ok(shoreWheel(s)>.9)
  b.components.wheel.condition=.1
  assert.equal(shoreWheel(s),0)
  b.components.wheel.condition=1
  for(const state of [{...b,occupied:false},{...b,remnant:true}]){
    s.buildings['fold.mill']=state
    assert.equal(shoreWheel(s),0)
    assert.equal(hearthState(s,true).lit,0)
  }
})

test('Fold approach covers all four frame edges throughout the linear zoom',()=>{
  for(const [a,b] of [[views[0],views[1]],[views[1],views[2]]]){
    const z=b.scale/a.scale
    for(const [i,size] of [800,450].entries()){
      const shift=b.anchor[i]-z*a.anchor[i]
      assert.ok(shift<=0&&shift+z*size>=size)
    }
  }
})
