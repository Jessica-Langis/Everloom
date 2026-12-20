// 10G.1 · one civilization per realm: shared era, local conditions, migration.
import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,advance,observe,recover,owed,settle} from './world.mjs'
import {settlements,realms,unifyRealms,validSettlements,realmEra,completeHistory,createSettlements} from './settlements.mjs'

const D=864e5
const hist=w=>w.clocks.civilization.history
const settled=w=>{while(owed(w))w=settle(w);return w}
const ids=Object.keys(settlements)
const districts=['coast','kingdom','panorama','tournament','homestead']

test('every settlement reports the realm era, from the first moment and through a whole cycle',()=>{
  const union=new Set()
  for(const seed of [1,4,7,23]){
    let w=createWorld(0,seed)
    assert.equal(new Set(Object.values(observe(w).eras)).size,1)
    const seen=new Set()
    for(let d=30;d<=1200;d+=30){
      w=settled(advance(w,d*D))
      const eras=Object.values(observe(w).eras)
      assert.equal(new Set(eras).size,1,`seed ${seed} day ${d}: ${eras}`)
      assert.equal(observe(w).eras.homestead,realmEra(hist(w)))
      seen.add(eras[0])
      for(const id of ids)assert.equal(hist(w).units[id].until,hist(w).units[realms.western.authority].until)
    }
    assert.ok(seen.size>=2,'the realm moves between eras: '+[...seen])
    seen.forEach(e=>union.add(e))
  }
  assert.ok(union.size>=4,'several eras occur across seeds: '+[...union])
})

test('local condition stays independent of the shared era',()=>{
  let diverse=0
  for(const seed of [2,5,9]){
    let w=createWorld(0,seed)
    // The Homestead begins as a ruin even though the realm is in prosperity.
    assert.equal(hist(w).units.fold.health.population,0)
    assert.equal(hist(w).units.fold.occupancy,0)
    assert.ok(hist(w).units.village.occupancy>0)
    for(let d=20;d<=600;d+=20){
      w=settled(advance(w,d*D))
      const u=hist(w).units,pop=ids.map(id=>u[id].health.population.toFixed(4))
      if(new Set(pop).size>1)diverse++
      assert.ok(new Set(ids.map(id=>u[id].progress)).size>=1)
    }
  }
  assert.ok(diverse>20,'health values differ between settlements: '+diverse)
})

test('a raid or fall is one realm event that damages every settlement',()=>{
  let found=false
  for(let seed=1;seed<=40&&!found;seed++){
    const log=[]
    advance(createWorld(0,seed),1500*D,log)
    const raid=log.find(e=>e.era==='raid')
    if(!raid)continue
    const same=log.filter(e=>e.era==='raid'&&e.at===raid.at)
    assert.deepEqual(same.map(e=>e.id).sort(),[...ids].sort())
    const fall=log.find(e=>e.era==='fall')
    if(fall)assert.deepEqual(log.filter(e=>e.era==='fall'&&e.at===fall.at).map(e=>e.id).sort(),[...ids].sort())
    found=true
  }
  assert.ok(found)
})

// A version 1 save as 9B to 10E wrote it: no realms, every unit with its own era.
function legacy(seed,days,eras){
  const w=settled(advance(createWorld(0,seed),days*D))
  const old=structuredClone(w)
  const h=hist(old)
  h.version=1
  delete h.realms
  for(const [id,era] of Object.entries(eras)){h.units[id].era=era;h.units[id].since=Math.max(0,h.cursor-9*D);h.units[id].until=h.cursor+20*D}
  return old
}
const divergent={fold:'rediscovery',shore:'unrest',village:'restoration',keep:'abandonment'}

test('divergent saves migrate to the Mill Village era and keep every local record',()=>{
  const old=legacy(6,300,divergent)
  const before=hist(old)
  const r=recover(JSON.stringify(old),null)
  assert.equal(r.status,'current')
  const w=r.world,h=hist(w)
  assert.equal(h.version,2)
  assert.equal(h.realms.western.authority,'village')
  for(const id of ids){
    assert.equal(h.units[id].era,'restoration')
    for(const k of ['health','generation','cycles','ruins','annals','tally','occupancy','progress','upkeep'])
      assert.deepEqual(h.units[id][k],before.units[id][k],id+' '+k)
    assert.ok(h.units[id].chronicle.length>=before.units[id].chronicle.length||h.units[id].chronicle.length===24)
  }
  assert.deepEqual(h.units.village,{...before.units.village,chronicle:before.units.village.chronicle})
  assert.deepEqual(h.realms.western.legacy.map(e=>[e.id,e.era]),[['fold','rediscovery'],['shore','unrest'],['keep','abandonment']])
  assert.equal(h.units.fold.chronicle.at(-1).cause,'joined the shared era')
  // Time, clocks and structures are untouched by the migration.
  for(const k of ['age','through','seed'])assert.equal(w[k],old[k])
  assert.deepEqual(w.structures,old.structures)
  for(const k of ['environment','architecture'])assert.deepEqual(w.clocks[k],old.clocks[k])
  assert.equal(w.clocks.civilization.elapsed,old.clocks.civilization.elapsed)
  assert.deepEqual(h.pending,before.pending)
})

test('migration is deterministic and idempotent',()=>{
  const old=legacy(8,200,divergent)
  const a=recover(JSON.stringify(old),null).world,b=recover(JSON.stringify(old),null).world
  assert.equal(JSON.stringify(a),JSON.stringify(b))
  const again=recover(JSON.stringify(a),null).world
  assert.equal(JSON.stringify(again),JSON.stringify(a))
  assert.equal(JSON.stringify(unifyRealms(hist(a))),JSON.stringify(hist(a)))
  // And the migrated world keeps running, converging on the same state either way.
  const x=settled(advance(a,a.through+100*D)),y=settled(advance(b,b.through+100*D))
  assert.equal(JSON.stringify(x),JSON.stringify(y))
  assert.equal(new Set(Object.values(observe(x).eras)).size,1)
})

test('migration falls back to the first sound settlement when the Mill Village is unusable',()=>{
  const old=legacy(3,120,divergent)
  const h=hist(old)
  h.units.village.until=h.units.village.since-1
  const m=unifyRealms(h)
  assert.equal(m.realms.western.authority,'shore')
  for(const id of ids)assert.equal(m.units[id].era,'unrest')
  assert.equal(validSettlements(m,3),true)
})

test('older legacy shapes still load: 9A saves without history and 9B saves without a queue',()=>{
  const w=createWorld(0,12),noHistory=structuredClone(w)
  delete noHistory.clocks.civilization.history
  const m=recover(JSON.stringify(noHistory),null).world
  assert.equal(hist(m).version,2)
  assert.equal(new Set(Object.values(observe(m).eras)).size,1)
  const old=legacy(12,90,divergent)
  delete hist(old).pending
  const n=recover(JSON.stringify(old),null).world
  assert.equal(hist(n).units.keep.era,'restoration')
})

test('reloading preserves the shared state exactly',()=>{
  let w=settled(advance(createWorld(0,10),500*D))
  const saved=JSON.stringify(w)
  const back=recover(saved,null).world
  assert.equal(JSON.stringify(back),saved)
  assert.deepEqual(observe(back).eras,observe(w).eras)
  assert.deepEqual(observe(back).life,observe(w).life)
})

test('a corrupted realm is rejected instead of half-loaded',()=>{
  const w=settled(advance(createWorld(0,11),100*D)),backup=JSON.stringify(w)
  const bad=structuredClone(w)
  hist(bad).units.shore.era=hist(bad).units.shore.era==='unrest'?'prosperity':'unrest'
  assert.equal(recover(JSON.stringify(bad),backup).status,'recovered')
  const lost=structuredClone(w);delete hist(lost).realms
  assert.equal(validSettlements(hist(lost),11),false)
})

test('a long absence is resolved before drawing, and drawing it never changes the state',()=>{
  for(const [seed,years] of [[1,2],[9,5]]){
    const cold=advance(createWorld(0,seed),years*365*D)
    assert.equal(owed(cold),true,'history is still owed on a cold arrival')
    const stale=observe(cold)
    let w=cold,calls=0
    while(owed(w)){w=settle(w);calls++}
    assert.ok(calls>1&&calls<200)
    const first=observe(w)
    // What the first frame shows is exactly what steady viewing converges to.
    const later=observe(advance(w,w.through+16))
    assert.deepEqual(first.environment.ecology.reclamation,later.environment.ecology.reclamation)
    assert.deepEqual(first.eras,later.eras)
    assert.ok(stale.eras!==undefined)
    // Settling never moves the clock.
    assert.equal(w.through,cold.through)
    assert.equal(w.age,cold.age)
  }
})

test('the realm record is keyed so another civilization can be added without migration',()=>{
  assert.deepEqual(Object.keys(realms),['western'])
  const s=createSettlements(1,0)
  assert.deepEqual(Object.keys(s.realms),Object.keys(realms))
  assert.deepEqual(s.realms.western.members.sort(),[...ids].sort())
  assert.deepEqual(completeHistory(s),s)
  assert.deepEqual(districts.map(d=>observe(createWorld(0,1)).eras[d]),districts.map(()=>'prosperity'))
})

test('a ruined settlement keeps its ruin until its settlers arrive, then restores under the shared era',()=>{
  let restored=0
  for(const seed of [3,6,77]){
    const w0=createWorld(0,seed),arrival=hist(w0).units.fold.arrival
    assert.ok(arrival>=60*D&&arrival<=120*D)
    assert.equal(hist(w0).units.village.arrival,undefined)
    const before=settled(advance(w0,arrival-D)),after=settled(advance(w0,arrival+40*D))
    assert.equal(hist(before).units.fold.progress,0)
    assert.equal(hist(before).units.fold.occupancy,0)
    assert.equal(observe(before).life.homestead.residents,0)
    assert.equal(hist(after).units.fold.arrival,undefined)
    assert.ok(hist(after).units.fold.generation===2)
    // Whatever the realm is doing, restoring only happens in an occupied era.
    if(observe(after).eras.homestead==='prosperity'){restored++;assert.ok(hist(after).units.fold.progress>0)}
    assert.equal(observe(after).eras.homestead,observe(after).eras.kingdom)
  }
  assert.ok(restored>=2)
})
