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
  const scene=observe(createWorld(0,0))
  camera.tick(1,0,scene)
  camera.tick(15,0,scene)
  assert.equal(camera.target,1)
  camera.tick(100,.3,scene)
  camera.tick(1,1,scene)
  assert.equal(camera.target,1)
})
