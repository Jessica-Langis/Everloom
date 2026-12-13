import test from 'node:test'
import assert from 'node:assert/strict'
import {resident} from './resident.mjs'
import {red,tit} from '../art/grove/visitors.mjs'
import {meadow} from './meadow.mjs'
import {rainfall} from './rainfall.mjs'
import {views} from './destinations.mjs'

test('residents retain traits across time jumps and director probes',()=>{
  const before=resident(1,'oak','red',971)
  const meal=red.sample(1,1375726)
  assert.ok(meal.gather && meal.frame===3)
  const scene={seed:1,seconds:1375722.25,wind:0,damp:0}
  assert.ok(views[3].activity(scene)>=.19)
  red.sample(42,8000000)
  assert.deepEqual(red.sample(1,1375726),meal)
  assert.deepEqual(resident(1,'oak','red',971),before)
  assert.notEqual(resident(2,'oak','red',971).id,before.id)
})

test('year of departures respects shelter, oak fruit, nest season and route capacity',()=>{
  let nuts=0,nests=0,quiet=0
  for(const animal of [tit,red]){
    for(let i=0;i*animal.interval<28*86400;i++){
      const plan=animal.plan(1,i).filter(a=>!a.hidden)
      if(!plan.length){quiet++;continue}
      const t=plan[0].start,hour=(t/3600+8)%24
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
