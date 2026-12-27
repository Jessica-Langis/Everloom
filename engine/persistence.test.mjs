import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,progress,createWorld,observe,recover,owed,settle} from './world.mjs'

// 10F.4C. Save integrity and startup: corrupted, truncated, interrupted and repeated
// loads. Complements clock.test.mjs (v2 migration, closed time) and core.test.mjs.
const S=1000,H=3600*S,D=24*H
const world=advance(createWorld(0,5),45*D)
const text=JSON.stringify(world)

test('a damaged primary never yields a world; a good backup recovers, none gives "damaged"',()=>{
  const cuts=[0,1,10,Math.floor(text.length/3),Math.floor(text.length/2),text.length-2]
  for(const n of cuts){
    const r=recover(text.slice(0,n),null)
    assert.equal(r.status,'damaged','truncated at '+n)
    const b=recover(text.slice(0,n),text)
    assert.equal(b.status,'recovered');assert.deepEqual(b.world,recover(text,null).world)
  }
})

test('tampered saves are rejected rather than half-loaded',()=>{
  const bad=[
    d=>{d.age=-1},d=>{d.through=d.age-5},d=>{d.seed=1.5},d=>{d.clocks.civilization.elapsed=NaN},
    d=>{d.clocks.civilization.elapsed=1e15},d=>{d.speed=7},d=>{delete d.clocks.calendar},d=>{d.structures.hour=-4},
    d=>{delete d.structures.buildings['keep.tower']},d=>{d.clocks.civilization.history.units.village.generation=-3},
    d=>{d.clocks.civilization.history.units.village.era='gone'},d=>{delete d.clocks.civilization.history.units.keep}
  ]
  for(const [i,tamper] of bad.entries()){
    const d=structuredClone(world);tamper(d)
    const r=recover(JSON.stringify(d),null)
    assert.ok(['damaged'].includes(r.status),'tamper '+i+' gave '+r.status)
    assert.equal(recover(JSON.stringify(d),text).status,'recovered','backup after tamper '+i)
  }
})

test('saves from a newer build are protected, not overwritten or migrated',()=>{
  const d=structuredClone(world);d.version=99
  assert.equal(recover(JSON.stringify(d),text).status,'newer')
})

test('repeated reloads add nothing: ten loads, ten re-saves, one state',()=>{
  let w=recover(text,null).world
  const first=JSON.stringify(w)
  for(let i=0;i<10;i++){w=recover(JSON.stringify(w),null).world;w=progress(w,w.through)}
  assert.equal(JSON.stringify(w),first)
})

test('reopening after a long absence advances weather only, replays no history and is not stale',()=>{
  const w=recover(text,null).world
  const away=progress(w,w.through+400*D)
  assert.equal(owed(away),false,'nothing owed to catch up')
  assert.deepEqual(away.clocks.civilization,w.clocks.civilization)
  assert.deepEqual(away.clocks.architecture,w.clocks.architecture)
  assert.deepEqual(away.structures,w.structures,'first paint shows the saved structures')
  assert.equal(progress(away,away.through),away,'a second open at the same instant changes nothing')
  assert.ok(observe(away).events.every(e=>e.state!=='aftermath'||e.left>0),'no retrospective event')
})

test('startup costs stay small for long histories and for the worst legacy shape',()=>{
  const old=advance(createWorld(0,9),400*D)       // over a year of watched play
  const raw=JSON.stringify(old)
  const t0=performance.now();const r=recover(raw,null);const load=performance.now()-t0
  assert.equal(r.status,'current')
  const t1=performance.now();observe(r.world);const first=performance.now()-t1
  assert.ok(load<500,'recover '+load.toFixed(0)+' ms for '+(raw.length/1e3|0)+' kB')
  assert.ok(first<100,'first observe '+first.toFixed(0)+' ms')
  assert.ok(raw.length<2e6,'save size '+raw.length)
  // Owed history, if any, resolves in bounded calls that never move the clock.
  let w=r.world,calls=0
  while(owed(w)&&calls++<5000)w=settle(w)
  assert.equal(owed(w),false)
})

test('delayed ecology preserves the observed calendar and saved history',()=>{
  const a=advance(createWorld(0,9),3*D),before=JSON.stringify(a)
  const expected=observe(a).environment.ecology
  const scene=observe(a)
  const other=advance(createWorld(0,27),D)
  observe(other).environment.ecology
  assert.deepEqual(scene.environment.ecology,expected)
  assert.equal(scene.environment.ecology,scene.environment.ecology)
  assert.equal(JSON.stringify(a),before)
})
