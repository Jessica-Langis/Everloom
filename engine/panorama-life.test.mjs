import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {habitats,protectedAreas,panoramaLife,panoramaActivity,panoramaInterest,perspective,maxAnimals,viewRange} from './panorama-life.mjs'
import {visibleNight} from './night.mjs'
import {meadow} from './meadow.mjs'

const seeds=[1,7,42]
const step=29,span=86400
function* samples(stride=step){
  for(const seed of seeds)for(let t=0;t<span;t+=stride)yield [seed,t]
}
const inside=([,x0,y0,x1,y1],x,y)=>x>=x0 && x<=x1 && y>=y0 && y<=y1
function distanceToRoute(route,x,y){
  let best=Infinity
  for(let i=1;i<route.length;i++){
    const [ax,ay]=route[i-1],[bx,by]=route[i]
    const dx=bx-ax,dy=by-ay
    const u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)))
    best=Math.min(best,Math.hypot(ax+dx*u-x,ay+dy*u-y))
  }
  return best
}

test('habitat routes and every sampled ground animal stay off protected medieval spaces',()=>{
  for(const zone of habitats){
    for(let i=1;i<zone.route.length;i++){
      const [ax,ay]=zone.route[i-1],[bx,by]=zone.route[i]
      for(let u=0;u<=1;u+=.05)for(const area of protectedAreas)
        assert.ok(!inside(area,ax+(bx-ax)*u,ay+(by-ay)*u),zone.id+' crosses '+area[0])
    }
  }
  for(const [seed,t] of samples(53))for(const a of panoramaActivity(seed,t))
    for(const m of a.members)if(!m.airborne)
      for(const area of protectedAreas)assert.ok(!inside(area,m.x,m.y),a.id+' in '+area[0])
})

test('ground animals keep to their surveyed habitat and species',()=>{
  const byId=Object.fromEntries(habitats.map(z=>[z.id,z]))
  const wet=new Set(['estuary','marsh','lake','riverbank'])
  for(const [seed,t] of samples())for(const a of panoramaActivity(seed,t)){
    const zone=byId[a.id]
    if(!zone)continue
    assert.ok(zone.species.some(([n])=>n===a.species),a.id+' '+a.species)
    if(a.species==='heron')assert.ok(wet.has(zone.habitat))
    if(a.species==='horse')assert.equal(zone.habitat,'pasture')
    for(const m of a.members)if(!m.airborne)
      assert.ok(distanceToRoute(zone.route,m.x,m.y)<=a.H*1.2+.01,a.id+' strays from its route')
  }
})

test('night, season and weather gate the eligible species',()=>{
  for(const engine of panoramaLife){
    for(const seed of seeds)for(let block=0;block<500;block++){
      // Gates apply on arrival; an animal may finish its visit into dusk.
      for(const a of engine.life.plan(seed,block).filter(a=>!a.hidden).slice(0,1)){
        const night=visibleNight(a.start),season=meadow(seed,a.start).phase
        if(a.species==='owl')assert.ok(night>.55)
        if(a.species==='swallow')assert.ok(night<.3 && season>.2 && season<.7)
        if(a.species==='hawk' || a.species==='squirrel' || a.species==='kingfisher')assert.ok(night<.7,a.species)
        if(a.species==='horse')assert.ok(night<.4)
      }
    }
  }
})

test('independent encounters overlap across each panorama with quiet spells',()=>{
  for(const id of ['tapestry','east','overview']){
    const [left,right]=viewRange(id)
    let busy=0,quiet=0,day=0
    for(const [seed,t] of samples()){
      if(visibleNight(t)>.2)continue
      day++
      const n=panoramaActivity(seed,t,left,right).length
      if(n>=3)busy++
      if(n<=1)quiet++
    }
    assert.ok(busy/day>(id==='overview'?.55:.3),id+' busy '+busy/day)
    assert.ok(quiet/day>.01,id+' never quiet')
  }
  // Encounters are spread across the painting, not around one focal point.
  const thirds=[0,0,0]
  for(const [seed,t] of samples(97))for(const a of panoramaActivity(seed,t))
    for(const m of a.members)thirds[Math.min(2,Math.max(0,Math.floor(m.x/450)))]++
  const total=thirds.reduce((s,n)=>s+n)
  for(const n of thirds)assert.ok(n/total>.2,'uneven '+thirds)
})

test('active encounters and drawn animals stay bounded',()=>{
  let most=0
  for(const [seed,t] of samples(17)){
    const a=panoramaActivity(seed,t)
    assert.ok(a.length<=panoramaLife.length)
    most=Math.max(most,a.reduce((s,e)=>s+e.members.length,0))
    for(const e of a)assert.ok(e.members.length<=9)
  }
  assert.ok(most<=maxAnimals,'animals '+most)
})

test('the three panorama views share one world: same animals, same places',()=>{
  for(const [seed,t] of samples(211)){
    const whole=panoramaActivity(seed,t)
    const west=panoramaActivity(seed,t,...viewRange('tapestry'))
    const east=panoramaActivity(seed,t,...viewRange('east'))
    for(const part of [west,east])for(const a of part){
      const same=whole.find(b=>b.id===a.id)
      assert.ok(same)
      for(const m of a.members)assert.ok(same.members.some(n=>n.x===m.x && n.y===m.y))
    }
  }
})

test('plans are deterministic and reconstruct after any absence',()=>{
  const times=[5,3600,86400*3+17,86400*400+901]
  const fresh=times.map(t=>JSON.stringify(panoramaActivity(9,t)))
  // Disturb every cache with other seeds and times, then return.
  for(let t=0;t<5000;t+=13)panoramaActivity(3,t)
  const again=[...times].reverse().map(t=>JSON.stringify(panoramaActivity(9,t))).reverse()
  assert.deepEqual(again,fresh)
  assert.notEqual(JSON.stringify(panoramaActivity(9,4000)),JSON.stringify(panoramaActivity(10,4000)))
})

test('perspective scales distant animals down and director interest stays bounded',()=>{
  assert.ok(perspective(150)<perspective(240) && perspective(240)<perspective(380))
  for(const [seed,t] of samples(301))for(const id of ['tapestry','east','overview']){
    const v=panoramaInterest(seed,t,...viewRange(id))
    assert.ok(v>=0 && v<=.12)
  }
})

test('new routes generate no footprints, trail wear or grazing pressure',()=>{
  for(const file of ['continuity.mjs','memory.mjs','traces.mjs','ecology.mjs'])
    assert.ok(!readFileSync(new URL(file,import.meta.url),'utf8').includes('panorama-life'),file)
})

test('departing groups clear cover and horses pivot before reversing',()=>{
  let turns=0,groups=0
  for(const {kind,life} of panoramaLife){
    if(kind!=='ground')continue
    for(let block=0;block<200;block++){
      for(const a of life.plan(42,block)){
        if(a.tail>0){
          groups++
          for(const m of life.sample(42,a.end-.001).members){
            assert.ok(m.cover<.001)
            assert.equal(m.alpha,1)
          }
        }
        if(a.species!=='horse'||a.kind!=='feed'||a.inDir===a.outDir)continue
        const before=life.sample(42,a.end-3.5).members
        const after=life.sample(42,a.end-.1).members
        assert.equal(before.length,after.length)
        for(const [i,m] of before.entries()){
          turns++
          const during=life.sample(42,a.end-1.55-(a.members[i].phase%1)*.7).members[i]
          assert.ok(during.turn>.99)
          assert.equal(m.facing,-after[i].facing)
          assert.equal(m.x,after[i].x)
          assert.equal(m.y,after[i].y)
        }
      }
    }
  }
  assert.ok(groups>0 && turns>0)
})

test('flights enter beyond the frame or under a bank at full scale',()=>{
  for(const {kind,life} of panoramaLife){
    if(['ground','fish','whale'].includes(kind))continue
    for(let block=0;block<60;block++){
      for(const a of life.plan(1,block)){
        if(a.hidden)continue
        for(const t of [a.start,a.end-.00001]){
          for(const m of life.sample(1,t).members){
            assert.equal(m.alpha,1)
            assert.equal(m.h,a.size)
            assert.ok(m.x<0 || m.x>1350 || m.y<0 || m.bank<.001,kind)
          }
        }
      }
    }
  }
})

test('7D: herds vary in size, stagger their moves and every member departs',()=>{
  const sizes=new Set(),hareSizes=new Set()
  let staggered=0,young=0,sentinels=0
  for(const {life,kind} of panoramaLife){
    if(kind!=='ground')continue
    for(let b=0;b<1200;b++){
      const plan=life.plan(11,b)
      for(const a of plan){
        if(a.hidden)continue
        if(a.species==='deer')sizes.add(a.flock)
        if(a.species==='hare')hareSizes.add(a.flock)
        if(a.species==='deer' && a.stagger>0 && a.kind==='move')staggered++
        young+=a.members.some(m=>m.young)?1:0
        sentinels+=a.members.some(m=>m.sentinel)?1:0
      }
      // The last movement ends with every member out of cover.
      const last=plan.filter(a=>!a.hidden).at(-1)
      if(last?.kind==='move' && last.species==='deer'){
        const end=life.sample(11,last.end-.001)
        assert.ok(!end || end.members.every(m=>m.cover<.35),'a herd member is still exposed at the end')
      }
    }
  }
  assert.ok([...sizes].includes(1) && Math.max(...sizes)>=4)
  assert.ok(hareSizes.has(1) && hareSizes.has(2) && hareSizes.has(3))
  assert.ok(staggered>20 && young>20 && sentinels>20)
})
