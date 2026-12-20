import test from 'node:test'
import assert from 'node:assert/strict'
import {resident} from './resident.mjs'
import {red,tit} from '../art/animals/visitors.mjs'
import {meadow} from './meadow.mjs'
import {rainfall} from './rainfall.mjs'
import {hourOfDay} from './night.mjs'
import {views} from './destinations.mjs'

test('residents retain traits across time jumps and director probes',()=>{
  const before=resident(1,'oak','red',971)
  const meal=red.sample(1,1056938.6408246493)
  assert.ok(meal.gather && meal.frame===3)
  const scene={seed:1,seconds:1056934.89,wind:0,damp:0}
  assert.ok(views[3].activity(scene)>=.19)
  red.sample(42,8000000)
  assert.deepEqual(red.sample(1,1056938.6408246493),meal)
  assert.deepEqual(resident(1,'oak','red',971),before)
  assert.notEqual(resident(2,'oak','red',971).id,before.id)
})

test('year of departures respects shelter, oak fruit, nest season and route capacity',()=>{
  let nuts=0,nests=0,quiet=0
  for(const animal of [tit,red]){
    for(let i=0;i*animal.interval<28*86400;i++){
      const plan=animal.plan(1,i).filter(a=>!a.hidden)
      if(!plan.length){quiet++;continue}
      const t=plan[0].start,hour=hourOfDay(t)
      const {phase}=meadow(1,t)
      assert.ok(hour>=6 && hour<19 && rainfall(1,t).rain<.85)
      assert.ok(plan.at(-1).end<(i+1)*animal.interval)
      if(plan[0].frame===2){
        assert.ok(phase>.08 && phase<.32 && plan.at(-1).frame===2)
        nests++
      }
      const meal=plan.filter(a=>a.gather)
      if(meal.length){
        assert.ok(Math.abs(phase-.595)<.14 && meal.every(a=>!a.limb))
        assert.deepEqual(meal.map(a=>a.frame),[5,4,3])
        nuts++
      }
    }
  }
  assert.ok(quiet>10000 && nuts>0 && nests>0)
})

// Blocks re-surveyed for the 21,600 s world day (10G.2.1): wildlife follows the world light.
test('root fork bound has grounded ends and reversible lift',()=>{
  const [out,back]=red.plan(1,9).filter(a=>a.travel)
  let highest=0
  for(let i=1;i<100;i++){
    const pose=(a,u)=>red.sample(1,a.start+(a.end-a.start)*u)
    const a=pose(out,i/100),b=pose(back,1-i/100)
    assert.ok(Math.abs(a.lift-b.lift)<.0001)
    assert.ok(a.lift>=0 && a.lift<=20)
    if(a.distance<5)assert.equal(a.lift,0)
    highest=Math.max(highest,a.lift)
  }
  assert.ok(highest>19)
})

test('only a gathered nut can be buried and the branch remains a climbing route',()=>{
  const plan=red.plan(1,8439)
  const i=plan.findIndex(a=>a.bury)
  assert.ok(i>1 && plan[i-2].gather && plan[i-1].store)
  assert.equal(plan[i].limb,false)
  const branch=red.plan(1,8438)
  assert.ok(branch.some(a=>a.travel && a.limb))
  assert.ok(branch.every(a=>!a.bury && !a.bound))
  assert.deepEqual(red.plan(1,8439),plan)
})
