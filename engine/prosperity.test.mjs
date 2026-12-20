import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,advance,observe,recover,restoreProsperity,setSpeed} from './world.mjs'
import {interveneAll} from './structures.mjs'
import {eras,policies} from './population.mjs'
import {historicalEvents} from './events.mjs'
import {settlementLife,settlementEras,stepSettlements} from './settlements.mjs'
import {propsOf,sitesFor,activity} from './works.mjs'

const day=864e5
const history=w=>w.clocks.civilization.history
const initial=createWorld(0,7)
const live=advance(setSpeed(initial,0,8),day)
function fixture(era){
  const w=structuredClone(live)
  const h=history(w)
  for(const u of Object.values(h.units)){
    Object.assign(u,{era,generation:4,cycles:3,occupancy:0,progress:0,upkeep:0,
      since:h.cursor-1000,until:h.cursor+1,fateAt:h.cursor-1})
    u.tally.collapses=3
    u.annals.push(['generation',1,4])
    u.chronicle.push({era,at:u.since,generation:4,cause:'fixture'})
    for(const key in u.health)u.health[key]=0
  }
  return w
}

for(const era of eras)test('prosperity from '+era+' across the whole realm',()=>{
  const w=fixture(era),before=structuredClone(w),next=restoreProsperity(w)
  assert.deepEqual(w,before)
  const h=history(next),old=history(w),lead=h.units.village
  assert.deepEqual(settlementEras(h),settlementEras(history(initial)))
  assert.deepEqual(settlementLife(h,h.cursor),settlementLife(history(initial),0))
  assert.deepEqual(historicalEvents(h),[])
  assert.deepEqual(h.pending,[])
  assert.ok(lead.until>=h.cursor+6*day&&lead.fateAt>=h.cursor+8*day)
  for(const [id,u] of Object.entries(h.units)){
    assert.equal(u.since,h.cursor)
    assert.equal(u.until,lead.until)
    for(const k of ['cycles','generation','tally','annals','ruins'])assert.deepEqual(u[k],old.units[id][k])
    assert.deepEqual(u.chronicle.slice(0,-1),old.units[id].chronicle)
    assert.equal(u.chronicle.at(-1).cause,'viewer restored prosperity')
    for(const k of ['health','progress','upkeep','occupancy'])assert.deepEqual(u[k],history(initial).units[id][k])
  }
  assert.deepEqual(restoreProsperity(next),next)
  assert.deepEqual(recover(JSON.stringify(next),null).world,next)
})

test('repair, rebase and remove work while preserving lineage, weather exposure and permanent ruins',()=>{
  const ordered=interveneAll(fixture('restoration'),[
    ['keep.garden',{kind:'remnant'}],
    ['fold.mill',{kind:'policy',occupied:false,resources:0}],
    ['fold.mill',{kind:'damage',part:'wheel',amount:.7}],
    ['fold.cottage',{kind:'damage',part:'roof',amount:.7}],
    ['valley.crossing',{kind:'damage',part:'arch',amount:.6}],
    ['valley.crossing',{kind:'rebuild',part:'arch',generation:4,amount:.6,hours:20}]
  ])
  const w=advance(ordered,ordered.through+3600000)
  history(w).units.keep.ruins.push('keep.garden')
  const next=restoreProsperity(w)
  for(const [id,b] of Object.entries(next.structures.buildings)){
    const original=w.structures.buildings[id]
    if(id==='keep.garden'){assert.deepEqual(b,original);continue}
    assert.ok(b.occupied&&b.resources===1)
    for(const [part,c] of Object.entries(b.components)){
      assert.equal(c.condition,1)
      assert.equal(c.work,null)
      assert.equal(c.base.hour,w.structures.hour)
      for(const key of ['generation','built','exposure','events','damage','maintenance'])
        assert.deepEqual(c[key],original.components[part][key])
    }
  }
  assert.deepEqual(history(next).units.keep.ruins,['keep.garden'])
  const a=observe(w),b=observe(next)
  const props=s=>propsOf(s,'kingdom',policies[s.eras.kingdom],s.life.kingdom)
  assert.ok(props(a).length>0)
  assert.equal(props(b).length,0)
  for(const site of sitesFor('kingdom'))
    assert.equal(activity(site,b,b.life.kingdom,policies.prosperity),undefined)
  for(const key of ['age','through','seed','speed'])assert.equal(w[key],next[key])
  for(const key of ['calendar','architecture','environment'])assert.deepEqual(w.clocks[key],next.clocks[key])
  for(const key of ['seconds','plants','sky','hare','leaf','rain','wind'])assert.deepEqual(a[key],b[key])
  const natural=s=>{
    const e=structuredClone(s.environment)
    delete e.ecology.reclamation // moss and ivy on the repaired surfaces
    return e
  }
  assert.deepEqual(natural(a),natural(b))
  const later=advance(next,next.through+3600000)
  assert.ok(later.structures.buildings['fold.cottage'].components.roof.condition>.99)
  assert.deepEqual(restoreProsperity(next),next)
})

test('fresh seeded deadlines permit later autonomous decline without immediate relapse',()=>{
  const w=restoreProsperity(fixture('raid')),h=history(w)
  assert.equal(stepSettlements(w.seed,h,h.cursor+day).state.units.village.era,'prosperity')
  const {log}=stepSettlements(w.seed,h,h.cursor+35*day)
  for(const era of ['unrest','raid','fall'])assert.ok(log.some(e=>e.era===era))
})

test('owed time is resolved before intervention without advancing the date',()=>{
  const w=fixture('abandonment'),c=w.clocks.civilization
  c.history.pending=[[1000,1000]]
  c.history.cursor-=1000
  const next=restoreProsperity(w)
  assert.equal(history(next).cursor,c.elapsed)
  assert.equal(history(next).units.village.since,c.elapsed)
  assert.deepEqual(history(next).pending,[])
  assert.equal(next.through,w.through)
})
