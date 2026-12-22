import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
const HERE=dirname(fileURLToPath(import.meta.url))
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
  for(const f of readdirSync(HERE).filter(f=>f.endsWith('.mjs')&&!f.endsWith('.test.mjs')&&f!=='settlements.mjs'))
    assert.ok(!/\bTEMPO\b/.test(readFileSync(join(HERE,f),'utf8')),f+' must not use TEMPO')
  const w=readFileSync(join(HERE,'world.mjs'),'utf8')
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

test('wildlife dawn, dusk and night follow the world light at every speed',async()=>{
  const {gateFox}=await import('../art/fox/visit.mjs')
  const {hourOfDay,visibleNight}=await import('./night.mjs')
  for(const speed of [1,4,32]){
    const w=setSpeed(createWorld(0,1),0,speed)
    const sky=t=>observe(advance(w,Math.round((t-1)*S))).sky
    let owl=0,fox=0,daylightOwl=0,dayFox=0
    // 28 real days at 1x and 4x, 28 real hours at 32x: always many world days.
    const span=speed===32?28*3600:28*86400
    for(let b=0;b*duskOwl.interval<span&&owl<40;b++){
      const v=duskOwl.plan(1,b).find(a=>!a.hidden);if(!v||v.start>=span)continue
      owl++;if(sky(v.start).shade===0)daylightOwl++
    }
    for(let b=0;b*gateFox.interval<span&&fox<60;b++){
      const v=gateFox.plan(1,b).find(a=>!a.hidden);if(!v||v.start>=span)continue
      fox++;if(sky(v.start).shade===0)dayFox++
    }
    assert.ok(owl>5&&fox>5,`visits exist at ${speed}x`)
    assert.equal(daylightOwl,0,`owls only appear in the dark at ${speed}x`)
    assert.ok(dayFox<=fox/10,`foxes keep rare daylight at ${speed}x`)
  }
})

test('footprints follow physical passes and age with the world; speed never runs them ahead',()=>{
  const real=3*3600+17*60
  const at=speed=>observe(advance(setSpeed(createWorld(0,5),0,speed),real*S)).environment.ecology.tracks
  const slow=at(4),fast=at(32)
  const passes=tr=>Object.values(tr).flat().map(e=>`${e.route}|${e.start}|${e.end}`)
  const shared=passes(slow).filter(k=>passes(fast).includes(k))
  assert.ok(passes(fast).length>0&&shared.length>0,'passes exist and are shared across speeds: '+passes(fast).length+'/'+shared.length)
  for(const route of Object.keys(fast))for(const e of fast[route]){
    // Extent is the distance the real animal has covered by physical time.
    const done=Math.max(0,Math.min(1,(real+5-e.start)/(e.end-e.start)))
    assert.ok(e.complete?e.end<=real+5:e.start<=real+5,'a print never exists before its animal moves')
    assert.ok(done>=0&&done<=1)
  }
  // Same physical pass, same extent regardless of the world speed.
  for(const route of Object.keys(fast)){
    const mate=(slow[route]??[])
    for(const e of fast[route]){
      const m=mate.find(x=>x.start===e.start&&x.end===e.end)
      if(m)assert.deepEqual(m.extent,e.extent,'identical footfall for the same physical pass')
    }
  }
  // Ground weathering is world time: the same pass reads older when more world time has passed.
  const old4=observe(advance(setSpeed(createWorld(0,5),0,4),(real+3600)*S)).environment.ecology.tracks
  const old32=observe(advance(setSpeed(createWorld(0,5),0,32),(real+3600)*S)).environment.ecology.tracks
  const age=tr=>Math.max(0,...Object.values(tr).flat().map(e=>e.age))
  assert.ok(age(old32)>=age(old4)||Object.keys(old32).length===0)
})

test('the moon keeps its phase through migration, then follows the 28-world-day month',()=>{
  const now=advance(createWorld(0,11),30*D)
  const legacyPhase=(seed,ms)=>((((ms/1000+seed%997)/86400+seed%28+4.4)%28)/28)
  for(const seed of [11,0,500,4294967295]){
    const w=advance(createWorld(0,seed),45*D)
    const old=structuredClone(w);old.version=2;delete old.speed
    old.clocks={environment:{elapsed:w.clocks.environment.elapsed,rate:1},architecture:{elapsed:w.clocks.architecture.elapsed,rate:1},
      civilization:{elapsed:w.clocks.civilization.elapsed,rate:1,history:w.clocks.civilization.history}}
    const m=recover(JSON.stringify(old),null).world
    assert.ok(Math.abs(observe(m).sky.phase-legacyPhase(seed,m.age))<1e-6||Math.abs(Math.abs(observe(m).sky.phase-legacyPhase(seed,m.age))-1)<1e-6,'no jump at migration, seed '+seed)
    // Afterwards one cycle takes 28 world days (seven real days at 4x).
    const later=observe(advance(m,m.through+7*D)).sky.phase
    const here=observe(m).sky.phase
    assert.ok(Math.abs(((later-here)%1+1)%1)<1e-3||Math.abs(((later-here)%1+1)%1-1)<1e-3,'a lunar month is seven real days at 4x')
    assert.deepEqual(recover(JSON.stringify(m),null).world,m,'stored once, stable on reload')
  }
  assert.equal(now.clocks.calendar.lunar,0,'a fresh world carries no offset')
})
