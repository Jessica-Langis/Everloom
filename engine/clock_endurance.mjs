// Accelerated history/replay check. No rendering or persistent browser storage.
import assert from 'node:assert/strict'
import {createWorld,advance,observe,recover} from './world.mjs'
import {duskOwl} from '../art/grove/owl.mjs'
import {gateFox} from '../art/fox/visit.mjs'

const origin=createWorld(0,1)
const day=86400000
for(const [name,species] of [['owl',duskOwl],['fox',gateFox]]){
  let visits=0,daylight=0,dark=0
  for(let block=0;block*species.interval<28*86400;block++){
    const visit=species.plan(1,block).find(a=>!a.hidden)
    if(!visit || visit.start>=28*86400)continue
    const {sky}=observe(advance(origin,Math.round((visit.start-1)*1000)))
    visits++
    if(!sky.shade)daylight++
    if(sky.night===1)dark++
  }
  console.log({name,visits,daylight,dark})
}

for(const seed of [0,1,4294967295]){
  const first=createWorld(0,seed)
  let current=first
  for(let n=1;n<=365*6;n++){
    // Vary the phase at each checkpoint and include the exact year boundary.
    const now=n===365*6?365*day:n*day/6-(n*7919)%14400*1000
    const backup=JSON.stringify(current)
    current=advance(current,now)
    const snapshot=observe(current)
    assert.ok(Object.values(snapshot.sky).every(Number.isFinite))
    assert.equal(advance(current,now-1),current)
    const damage=n%17===0
    const restored=recover(damage?'corrupt':JSON.stringify(current),backup)
    assert.equal(restored.status,damage?'recovered':'current')
    current=advance(restored.world,now)
    assert.deepEqual(current,advance(first,now))
    if(n%30===0){
      observe(first)
      assert.deepEqual(observe(current),snapshot)
    }
  }
  console.log({seed,age:current.age,checkpoints:365*6})
}
