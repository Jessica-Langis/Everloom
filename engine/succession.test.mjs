import test from 'node:test'
import assert from 'node:assert/strict'
import {successionAt,disturbedSoil} from './succession.mjs'
import {red} from '../art/animals/visitors.mjs'
import {createWorld,advance,recover,observe} from './world.mjs'
const day=86400

test('saved worlds regain the same ground after absence, rollback and backup recovery',()=>{
  for(const seed of [0,1,997,0xffffffff]){
    const start=createWorld(5000,seed)
    const later=advance(start,5000+36*day*1000)
    const from=world=>[2,3].map(i=>successionAt(seed,observe(world).seconds,i))
    const expected=from(later)
    const saved=JSON.stringify(advance(start,350000000))
    const restored=recover('bad',saved).world
    from(start)
    successionAt(12,887503,3)
    assert.deepEqual(from(advance(restored,later.through)),expected)
    assert.deepEqual(from(advance(later,15)),expected)
    assert.deepEqual(Object.keys(later),['seed','age','through','version','speed','clocks','structures'])
    assert.equal(expected[0].recruits.length,0)
    assert.equal(expected[1].wear,0)
  }
})

test('a viable cache follows an actual burial, survives winter and germinates in spring',()=>{
  const [a]=successionAt(1,23*day,3).recruits
  const visit=red.sample(1,a.when-.01)
  assert.ok(visit.bury && Math.abs(a.x-visit.x-37)<2)
  assert.equal(successionAt(1,a.when-.01,3).recruits.length,0)
  assert.ok(!disturbedSoil(1,a.when-.01).some(m=>m.when===a.when))
  assert.ok(disturbedSoil(1,a.when+3).some(m=>m.when===a.when && m.weight>.99))
  assert.ok(!disturbedSoil(1,a.when+722).some(m=>m.when===a.when))
  assert.equal(a.cover,1)
  assert.equal(a.sprout,0)
  const next=successionAt(1,a.spring+8*day,3).recruits[0]
  assert.equal(next.x,a.x)
  assert.equal(next.sprout,1)
  assert.equal(next.cover,0)
  assert.deepEqual(successionAt(1,a.spring-.001,3).recruits,successionAt(1,a.spring+.001,3).recruits)
})

test('litter builds and recedes, wood rots and the lane wears only after passage',()=>{
  const sample=d=>successionAt(1,1+d*day,2)
  const load=d=>sample(d).deposits.reduce((n,a)=>n+a.litter,0)
  assert.ok(load(20)>load(27)*2)
  const wood=sample(10).deposits.find(a=>a.wood>.1 && a.rot<.1)
  assert.ok(wood)
  assert.ok(sample(13).deposits.find(a=>a.id===wood.id).rot>wood.rot)
  assert.equal(sample(23).deposits.some(a=>a.id===wood.id),false)
  assert.equal(sample(0).wear,0)
  assert.ok(sample(5).wear>.28)
  assert.equal(sample(1).ivy,0)
  assert.equal(sample(7).tiles,0)
  assert.ok(sample(20).ivy>sample(10).ivy && sample(53).tiles===1)
})

test('new worlds have no invented history, old worlds retain bounded detail',()=>{
  for(const seed of [0,1,996,3999,0xffffffff]){
    for(const view of [2,3]){
      const initial=successionAt(seed,seed%997,view)
      assert.deepEqual(initial.deposits,[])
      assert.equal(initial.moss+initial.fern+initial.fungi+initial.wear+initial.ivy+initial.tiles,0)
      for(const t of [54222,100*day,1e11]){
        const s=successionAt(seed,t,view)
        assert.ok(s.recruits.length<=2 && s.deposits.length<=25)
        for(const v of Object.values(s))if(typeof v==='number')assert.ok(v>=0 && v<=1)
      }
    }
  }
})
