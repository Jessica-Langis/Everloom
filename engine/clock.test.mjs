import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {advance,progress,setSpeed,createWorld,observe,recover,worldSpeeds} from './world.mjs'
import {speeds,defaultSpeed,dayLength,yearDays} from './timeline.mjs'
import {duskOwl} from '../art/grove/owl.mjs'

const S=1000,H=3600*S,D=24*H
const load=w=>recover(JSON.stringify(w),null).world
const history=w=>w.clocks.civilization.history

test('fresh worlds run at 4x and the calendar matches the design',()=>{
  const w=createWorld(0,3)
  assert.equal(w.speed,4);assert.equal(defaultSpeed,4)
  assert.deepEqual([...speeds],[1,4,8,16,32]);assert.deepEqual([...worldSpeeds],[1,4,8,16,32])
  assert.deepEqual(Object.keys(w.clocks).sort(),['architecture','calendar','civilization','environment'])
  // 24 world hours in 21,600 s: six real hours at 4x; 28-day seasons; 112-day years.
  assert.equal(dayLength/3600,6);assert.equal(yearDays,112)
  assert.equal(28*dayLength/86400,7,'a season is seven real days')
  assert.equal(yearDays*dayLength/86400,28,'a year is twenty-eight real days')
  const sky=t=>observe(advance(w,t*S)).sky
  assert.equal(sky(3*3600).night,sky(3*3600+dayLength).night,'the day repeats every six real hours')
  assert.equal(sky(5000).night,sky(5000+dayLength*3).night)
})

test('every world system follows one speed; physical time does not',()=>{
  const a=advance(createWorld(0,3),20*D),b=advance(setSpeed(createWorld(0,3),0,8),10*D)
  for(const k of ['calendar','environment','architecture','civilization'])assert.equal(b.clocks[k].elapsed,a.clocks[k].elapsed,k)
  const sa=observe(a),sb=observe(b)
  assert.equal(sb.sky.night,sa.sky.night);assert.equal(sb.sky.phase,sa.sky.phase)
  assert.deepEqual(history(b).units,history(a).units)
  // The animation clock is real time: same real age, same wildlife, whatever the speed.
  const fast=advance(setSpeed(createWorld(0,3),0,32),3*H),slow=advance(setSpeed(createWorld(0,3),0,1),3*H)
  assert.equal(observe(fast).seconds,observe(slow).seconds)
  assert.deepEqual(duskOwl.sample(1,observe(fast).seconds),duskOwl.sample(1,observe(slow).seconds))
})

test('a speed change is continuous, never resets and is not duplicated by reloads',()=>{
  let w=advance(createWorld(0,3),2*D)
  const before=observe(w).sky
  const sped=setSpeed(w,2*D,32)
  assert.deepEqual(observe(sped).sky,before)
  assert.equal(sped.clocks.calendar.elapsed,w.clocks.calendar.elapsed)
  assert.deepEqual(history(sped),history(w))
  // The past keeps the speed it had: the earlier sky is unchanged by the later speed.
  const later=advance(sped,2*D+H)
  const rewound=observe(setSpeed(advance(createWorld(0,3),2*D),2*D,32))
  assert.deepEqual(rewound.sky,before)
  assert.ok(later.clocks.calendar.elapsed-sped.clocks.calendar.elapsed===H*8)
  for(let i=0;i<3;i++)w=load(setSpeed(load(w),2*D,4))
  assert.deepEqual(w,load(w))
  assert.throws(()=>setSpeed(w,2*D,5),RangeError)
})

test('closed time moves the calendar and environment but never civilization; reopening resumes',()=>{
  const open=advance(createWorld(0,7),3*D)
  const away=progress(open,open.through+40*D)
  assert.equal(away.clocks.calendar.elapsed,open.clocks.calendar.elapsed+40*D)
  assert.equal(away.clocks.environment.elapsed,open.clocks.environment.elapsed+40*D)
  for(const k of ['architecture','civilization'])assert.deepEqual(away.clocks[k],open.clocks[k],k)
  assert.equal(history(away).pending?.length??0,0,'no major event is replayed')
  // Reopened and watched: only the time actually watched advances history.
  const watched=advance(away,away.through+2*H)
  assert.equal(watched.clocks.civilization.elapsed,open.clocks.civilization.elapsed+2*H)
  assert.deepEqual(progress(load(away),away.through),load(away))
})

test('v2 saves migrate deterministically with the calendar, structures and generations intact',()=>{
  const now=advance(createWorld(0,11),30*D)
  const old=structuredClone(now)
  old.version=2;delete old.speed
  old.clocks={environment:{elapsed:now.clocks.environment.elapsed,rate:1},architecture:{elapsed:now.clocks.architecture.elapsed,rate:1},
    civilization:{elapsed:now.clocks.civilization.elapsed,rate:1,history:now.clocks.civilization.history}}
  const text=JSON.stringify(old)
  const a=recover(text,null).world,b=recover(text,null).world
  assert.deepEqual(a,b,'deterministic')
  assert.equal(a.version,3);assert.equal(a.speed,4)
  assert.equal(a.clocks.calendar.elapsed,a.age,'calendar continuity')
  assert.deepEqual(a.structures,old.structures)
  assert.deepEqual(history(a).units.village.generation,history(now).units.village.generation)
  assert.deepEqual(load(a),a,'idempotent: reloading adds nothing')
  assert.equal(JSON.stringify(load(load(a))),JSON.stringify(load(a)))
})

test('the pacing factor stays inside settlements and no animation reads it',()=>{
  for(const f of readdirSync('.').filter(f=>f.endsWith('.mjs')&&!f.endsWith('.test.mjs')&&f!=='settlements.mjs'))
    assert.ok(!/\bTEMPO\b/.test(readFileSync(f,'utf8')),f+' must not use TEMPO')
  const w=readFileSync('world.mjs','utf8')
  assert.ok(!/TEMPO/.test(w))
})

test('lifecycles last about thirty active days, vary, and always end in collapse',()=>{
  const spans=[]
  for(const seed of [1,2,3,4,5,6]){
    const log=[]
    const w=createWorld(0,seed)
    advance(w,150*D,log)
    const falls=log.filter(e=>e.id==='village'&&e.era==='fall').map(e=>e.at/D)
    assert.ok(falls.length>=2,'collapse arrives for seed '+seed)
    for(let i=1;i<falls.length;i++)spans.push(falls[i]-falls[i-1])
  }
  spans.sort((x,y)=>x-y)
  const median=spans[spans.length>>1]
  assert.ok(median>=22&&median<=45,'median lifecycle '+median)
  assert.ok(spans.at(-1)-spans[0]>8,'cycles differ')
  assert.ok(Math.min(...spans)>=10,'no cycle is a blink')
})
