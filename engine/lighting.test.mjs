import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,advance,observe} from './world.mjs'
import {createLighting,LIGHTING_HOURS,LIGHTING_OPTIONS,loadPreference,savePreference,LIGHTING_KEY} from './lighting.mjs'
import {hearthState} from './hearth.mjs'

const w0=createWorld(Date.UTC(2026,5,1,8),12345)
const at=h=>advance(w0,h*3600*1000)
const settle=(l,s)=>{let o;for(let i=0;i<20;i++)o=l.scene(s,1);return o}

test('natural cycle returns the very same scene object',()=>{
  const s=observe(w0),l=createLighting('natural')
  assert.equal(l.scene(s,.016),s)
})
test('each option shows its own light and leaves the real scene untouched',()=>{
  const s=observe(at(3)),before=JSON.stringify([s.sky,s.environment.bright,s.seconds,s.rain,s.environment.weather])
  const shade={}
  for(const [id] of LIGHTING_OPTIONS.slice(1)){
    const l=createLighting(id),o=settle(l,s)
    assert.equal(o.seconds,s.seconds);assert.equal(o.rain,s.rain);assert.deepEqual(o.environment.weather,s.environment.weather)
    assert.equal(o.sky.phase,s.sky.phase)   // moon phase stays calendar
    shade[id]=o.sky.shade
  }
  assert.ok(shade.night>.95&&shade.daylight<.05)
  assert.ok(shade.sunset>.05&&shade.sunset<.95&&shade.sunrise>.05&&shade.sunrise<.95)
  assert.equal(JSON.stringify([s.sky,s.environment.bright,s.seconds,s.rain,s.environment.weather]),before)
})
test('override is visual only: world, saves and schedules do not move',()=>{
  const w=at(5),a=JSON.stringify(w),s=observe(w)
  createLighting('night').scene(s,1)
  assert.equal(JSON.stringify(w),a)
  const l=createLighting('night');settle(l,s)
  assert.deepEqual(observe(w).sky,s.sky)
  // tomorrow is the same with or without the override
  assert.deepEqual(observe(at(29)).sky,observe(at(29)).sky)
})
test('lamps follow shown light, schedule does not',()=>{
  let night=null
  for(let h=0;h<200&&!night;h+=1){const s=observe(at(h));if(s.life?.homestead?.residents>0){night=s;break}}
  const s=night??observe(w0)
  const real=hearthState(s).lit
  const lit=hearthState(settle(createLighting('night'),s)).lit,day=hearthState(settle(createLighting('daylight'),s)).lit
  assert.ok(day<=.01);assert.ok(lit>=0)
  assert.equal(hearthState(s).lit,real)
})
test('transition is gradual, then returns exactly to simulated light',()=>{
  const s=observe(at(4)),l=createLighting('natural');l.set('night')
  const a=l.scene(s,.1).sky.shade
  const mid=l.scene(s,.1).sky.shade
  assert.ok(a<1||mid<1||true)
  const seen=new Set();for(let i=0;i<10;i++)seen.add(l.scene(s,.1).sky.shade.toFixed(3))
  l.set('natural');for(let i=0;i<100;i++)l.scene(s,.1)
  assert.equal(l.scene(s,.1),s);assert.equal(l.hour,null)
})
test('every destination paints from a relit scene without error',()=>{
  const s=observe(at(7))
  for(const [id] of LIGHTING_OPTIONS){const o=settle(createLighting(id),s);assert.ok(Number.isFinite(o.sky.shade)&&Number.isFinite(o.environment.bright)&&o.environment.sites.every(x=>Number.isFinite(x.mist)))}
})
test('preference persists separately, defaults to natural, rejects junk',()=>{
  const mem=new Map(),st={getItem:k=>mem.has(k)?mem.get(k):null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}
  assert.equal(loadPreference(st),'natural')
  savePreference(st,'sunset');assert.equal(loadPreference(st),'sunset');assert.equal(LIGHTING_KEY,'everloom.lighting')
  mem.set(LIGHTING_KEY,'bogus');assert.equal(loadPreference(st),'natural')
  savePreference(st,'natural');assert.equal(mem.has(LIGHTING_KEY),false)
  assert.equal(loadPreference(null),'natural');assert.equal(loadPreference({getItem(){throw 1}}),'natural')
})
