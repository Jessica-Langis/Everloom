import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,advance,observe} from './world.mjs'
import {hearthState} from './hearth.mjs'
import {hourOfDay,civilDay} from './night.mjs'

const D=864e5,S=1000
const log=[];advance(createWorld(0,2),40*D,log)
const at=era=>log.find(e=>e.id==='fold'&&e.era===era)?.at??log.find(e=>e.id==='village'&&e.era===era).at
const world=ms=>advance(createWorld(0,2),ms)
const scene=(ms,seconds)=>({...observe(world(ms)),seconds})
// Find real seconds for a given hour of a night / day.
const find=(hours,from=0)=>{for(let t=from;t<from+86400;t+=60){const h=hourOfDay(t);if(h>=hours[0]&&h<hours[1])return t}}
const sample=(s,t0,span,step=120)=>{const out=[];for(let t=t0;t<t0+span;t+=step)out.push(hearthState({...s,seconds:t}));return out}

test('an established household lights windows only in the evening and early night',()=>{
  const s=scene(3*D,0)
  const day=sample(s,find([11,12]),1800)
  assert.ok(day.every(h=>h.lit===0),'no window light at midday')
  const eve=sample(s,find([19.5,20]),3600)
  assert.ok(eve.some(h=>h.lit>.02&&h.lit<1.1),'warm evening light')
  assert.ok(Math.max(...eve.map(h=>h.lit))<1.1)
  const nights=new Set()
  for(let d=0;d<12;d++){const t=find([22.5,23],d*86400);nights.add(sample(s,t,3600,300).some(h=>h.lit>.02))}
  assert.ok(nights.size===2,'some nights stay dark, naturally variable')
})

test('abandonment shows no light and no smoke; return brings the hearth back gradually',()=>{
  const lit=(ms)=>{const s=scene(ms,0);let best={lit:0,smoke:0};for(let d=0;d<8;d++)for(const h of sample(s,find([19,20],d*86400),3600,200))best={lit:Math.max(best.lit,h.lit),smoke:Math.max(best.smoke,h.smoke)};return best}
  const aband=lit(at('abandonment')+3600e3)
  assert.equal(aband.lit,0);assert.equal(aband.smoke,0)
  const early=lit(at('return')+60*S),late=lit(at('renaissance')+60*S)
  assert.ok(late.lit>=early.lit&&late.smoke>=early.smoke)
  assert.ok(late.lit>0)
})

test('smoke grows with cold, falls with decline, and is physical-time driven',()=>{
  const s=scene(3*D,0),t=find([6,7])
  const mild={...s,seconds:t,plants:[{winter:0}],sky:{shade:0},rain:0}
  const cold={...mild,plants:[{winter:1}]}
  assert.ok(hearthState(cold).smoke>hearthState(mild).smoke)
  const half={...cold,life:{...cold.life,homestead:{...cold.life.homestead,smoke:cold.life.homestead.smoke*.3}}}
  assert.ok(hearthState(half).smoke<hearthState(cold).smoke)
  // pure function of scene: same inputs, same state; no hidden accumulation
  assert.deepEqual(hearthState(cold),hearthState(cold))
})

import {litShare,windowLit} from './hearth.mjs'
test('valley lights follow settlement occupancy and thin one window at a time',()=>{
  const s=scene(3*D,0)
  assert.equal(litShare(s,'village'),1)
  const sample=occ=>Array.from({length:17},(_,i)=>windowLit({...s,settlements:{village:{occupancy:occ}}},'village',i))
  assert.ok(sample(0).every(x=>x===0),'abandoned: dark')
  const some=sample(.3),more=sample(.5)
  assert.ok(some.filter(x=>x>.01).length>0&&some.filter(x=>x>.01).length<17,'partial occupancy lights some')
  assert.ok(more.filter(x=>x>.01).length>=some.filter(x=>x>.01).length,'return restores in the same order')
  for(let i=0;i<17;i++)if(some[i]>.01)assert.ok(more[i]>.01)
  assert.ok(sample(1).every(x=>x===1))
})

test('no household light or smoke before shelter, then a damaged flue stays cold',()=>{
  const components={roof:{condition:.2},chimney:{condition:.3}}
  const s={...observe(createWorld(0,7)),lightHour:19,sky:{shade:.9},buildings:{'fold.cottage':{occupied:true,components}}}
  assert.equal(hearthState(s).lit,0)
  assert.equal(hearthState(s).smoke,0)
  components.roof.condition=.85
  assert.ok(hearthState(s).lit>0)
  assert.equal(hearthState(s).smoke,0)
  components.chimney.condition=.8
  assert.ok(hearthState(s).smoke>0)
})

test('the Fold follows western weather while the inland front lags',async()=>{
  const {foldWeather}=await import('./hearth.mjs')
  const {pastureVisibility}=await import('./horses.mjs')
  const yard={rain:.8,wind:.7}
  const scene={environment:{sites:[{},{},yard],valley:{rain:0}}}
  assert.equal(foldWeather(scene),yard)
  assert.equal(pastureVisibility(scene),1)
  scene.environment.valley={snow:.47}
  assert.ok(Math.abs(pastureVisibility(scene)-.5)<1e-6)
  scene.environment.valley={storm:.4}
  assert.equal(pastureVisibility(scene),0)
})

test('household lamps and hearths share waking hours across views',async()=>{
  const {householdRhythm}=await import('./hearth.mjs')
  const at=(lightHour,key=4)=>householdRhythm({seed:7,seconds:50,lightHour},key)
  assert.deepEqual(at(2),{lamp:0,fire:0})
  assert.equal(at(12).lamp,0)
  assert.ok(at(6.5).fire>at(12).fire)
  assert.equal(at(20).lamp,1)
  assert.ok(Array.from({length:20},(_,i)=>17+i/10).some(h=>at(h).lamp!==at(h,5).lamp))
})
