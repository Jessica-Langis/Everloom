import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,createWorld,observe,recover} from './world.mjs'
import {environmentalInterest} from './environment.mjs'
import {yardDoe} from '../art/doe/visit.mjs'

const at=(t,seed=1)=>observe(advance(createWorld(0,seed),Math.round(t*1000)))
test('environment reconstructs after absence, intervening seeds and recovery',()=>{
  for(const seed of [0,1,997,4294967295]){
    const start=createWorld(0,seed)
    const end=97*86400000+123456
    const world=advance(start,end)
    const direct=observe(world)
    at(30000,(seed^1)>>>0)
    const saved=recover(JSON.stringify(advance(start,end/2)),null)
    assert.deepEqual(observe(advance(saved.world,end)),direct)
    assert.deepEqual(Object.keys(world),['seed','age','through','version','speed','clocks','structures'])
    assert.ok(direct.environment.history.sapling>.95)
  }
})

test('ground and weather remain continuous over history cache boundaries',()=>{
  for(const span of [240,210,86400,28*86400]){
    for(let i=1;i<28;i++){
      const a=at(i*span-1.001).environment,b=at(i*span-.999).environment
      for(const key in a.history)assert.ok(Math.abs(a.history[key]-b.history[key])<.001,key)
      for(const key of ['track','bright','strength','direction'])assert.ok(Math.abs(a[key]-b[key])<.01,key)
    }
  }
})

test('visits wear a path, absence restores it and future visits leave no early trace',()=>{
  const crossing=yardDoe.plan(1,0).find(a=>a.kind==='walk'&&a.to>=155)
  assert.ok(crossing)
  assert.equal(at(crossing.start-1).environment.track,0)
  assert.ok(at(crossing.end+12).environment.track>.5)
  let recovered=false
  for(let block=5;block<700;block++){
    if(at(block*yardDoe.interval).environment.track===0){recovered=true;break}
  }
  assert.ok(recovered)
})

test('weather partitions precipitation, shelters woodland and evolves through seasons',()=>{
  let snow=0,storm=0,clear=0,mist=0
  for(let t=0;t<86400*56;t+=1973){
    const scene=at(t),e=scene.environment
    const [,coast,yard,grove]=e.sites
    assert.ok(Math.abs(coast.rain+coast.snow-scene.rain)<1e-9)
    assert.ok(grove.wind<yard.wind && yard.wind<coast.wind)
    assert.ok(grove.temperature<coast.temperature)
    for(let i=0;i<4;i++){
      const score=environmentalInterest(scene,i)
      assert.ok(score>=0 && score<=.19)
    }
    snow=Math.max(snow,coast.snow)
    clear=Math.max(clear,e.clearing)
    storm=Math.max(storm,e.history.storm)
    mist=Math.max(mist,grove.mist)
  }
  assert.ok(Math.min(snow,storm,clear,mist)>.5)
  assert.notEqual(at(4*86400).environment.oak.bud,at(4*86400).environment.thorn.bud)
})
