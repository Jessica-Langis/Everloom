import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,advance,observe,recover} from './world.mjs'
import {director} from './director.mjs'

test('one long absence agrees with many checkpoints',()=>{
  const initial=createWorld(100,413)
  const end=10**12
  const final=advance(initial,end)
  assert.deepEqual(final,advance(advance(initial,7777),end))
  assert.equal(advance(final,0),final)
  assert.equal(advance(final,end),final)
  assert.equal(advance(final,end+1).age,final.age+1)
  assert.throws(()=>advance(final,NaN))
})

test('growth precedes roof loss across the seeded range',()=>{
  for(const seed of [0,1,23,71,0xffffffff]){
    const world=createWorld(0,seed)
    assert.equal(observe(world).growth,false)
    const twoDays=observe(advance(world,48*3600000))
    assert.ok(twoDays.growth && !twoDays.roof)
    assert.equal(observe(advance(world,240*3600000)).roof,true)
  }
})

test('missing, damaged, recovered and future histories stay distinct',()=>{
  const good=JSON.stringify(createWorld(100,3))
  assert.equal(recover(null,null).status,'empty')
  assert.equal(recover('oops',good).status,'recovered')
  assert.equal(recover(good,'oops').status,'current')
  assert.equal(recover('{"version":2}',good).status,'newer')
  assert.equal(recover('oops','oops').status,'damaged')
  assert.equal(recover(good.replace('"age":0','"age":101'),null).status,'damaged')
})

test('manual selection holds indefinitely and resumed visits cover all depths',()=>{
  const camera=director()
  const frame=Object.freeze(observe(createWorld(0,1)))
  camera.manual(2)
  for(let i=0;i<500;i++) camera.tick(1,2,frame)
  assert.equal(camera.target,2)
  camera.resume()
  const visits=new Set()
  for(let i=0;i<500;i++){
    camera.tick(1,camera.target,frame)
    visits.add(camera.target)
  }
  assert.equal(visits.size,3)
})

test('travel consumes no destination dwell time',()=>{
  const camera=director()
  const scene=observe(createWorld(0,1)) // No imminent crossing
  camera.tick(1,0,scene)
  camera.tick(15,0,scene)
  assert.equal(camera.target,1)
  camera.tick(100,.3,scene)
  camera.tick(1,1,scene)
  assert.equal(camera.target,1)
})

import {crossing,wildlife} from './ecology.mjs'
import {levels} from './sound.mjs'
import {coastalWeather} from '../study/weather.js'

test('visits stay inside their window and gusts shorten exposed crossings',()=>{
  const stops=new Set()
  for(let n=0;n<512;n++){
    const v=crossing(23,n)
    assert.ok(v.start>44*n && v.end<44*(n+1))
    assert.equal(wildlife(23,v.start-.01).hare,null)
    assert.equal(wildlife(23,v.end).hare,null)
    assert.equal(wildlife(23,v.start).hare.elapsed,0)
    if(v.pause===0) assert.ok(coastalWeather(v.start-4).gust(280)>.66)
    else assert.ok(coastalWeather(v.start).gust(280)<=.66)
    stops.add(v.pause?v.stop:0)
  }
  assert.equal(stops.size,6)
})

test('observer anticipates a crossing and lets it finish',()=>{
  const camera=director()
  const scene=Object.freeze(observe(createWorld(0,0)))
  camera.tick(1,0,scene)
  camera.tick(14,0,scene)
  assert.equal(camera.target,2)
  const visit=crossing(0,0)
  const active={...scene,seconds:visit.end-1,hare:visit}
  camera.tick(1,2,active)
  camera.tick(20,2,active)
  assert.equal(camera.target,2)
  camera.tick(2,2,{...scene,arrival:30})
  assert.equal(camera.target,1)
})

test('restoring a save during a crossing reproduces the same pose clock',()=>{
  const world=advance(createWorld(0,0),4000)
  const scene=observe(world)
  assert.ok(scene.hare)
  assert.deepEqual(scene,observe(recover(JSON.stringify(world),null).world))
})

test('surf peaks at coast and foliage follows wind at the yard',()=>{
  const coast=levels(1,5,0)
  const yard=levels(2,5,0)
  assert.ok(coast[0]>yard[0] && coast[2]<yard[2])
  assert.ok(levels(2,5,1)[2]>yard[2])
})

test('wind carries a leaf into the pool with a continuous landing',()=>{
  let landings=0
  for(let i=0;i<28*50;i++){
    const leaf=wildlife(17,i).leaf
    if(!leaf || leaf.floating!==1) continue
    const touch=wildlife(17,i-1).leaf
    const before=wildlife(17,i-1.001).leaf
    assert.equal(touch.y,416)
    assert.ok(Math.abs(before.x-touch.x)<.1 && Math.abs(before.y-touch.y)<.1)
    assert.ok(touch.x>=715 && touch.x<=756)
    landings++
  }
  assert.ok(landings>0 && landings<50)
})
