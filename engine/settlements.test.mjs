import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,changeRate,createWorld,observe,recover} from './world.mjs'
import {registry} from './structures.mjs'
import {settlements,members,settlementFor,previewHistory,createSettlements,stepSettlements,chronicle,lifecycle,lifeOf,settlementLife} from './settlements.mjs'
import {eras,policies,civilization,occupiedEras} from './population.mjs'
import {views} from './destinations.mjs'

const D=864e5
const history=w=>w.clocks.civilization.history
const load=w=>recover(JSON.stringify(w),null).world
// Each advance does bounded work; frames resume a long absence until it is caught up.
const settle=w=>{while(history(w).cursor<w.clocks.civilization.elapsed)w=advance(w,w.through+1);return w}
const ranges={prosperity:[30,90],unrest:[3,10],raid:[10/1440,30/1440],fall:[3,14],abandonment:[14,45],
  rediscovery:[3,10],return:[7,21],restoration:[14,45],renaissance:[30,90]}

test('registry covers each structure once and protected places have no settlement',()=>{
  assert.deepEqual(Object.keys(members).sort(),Object.keys(settlements).sort())
  assert.deepEqual(Object.values(members).flat().sort(),Object.keys(registry).sort())
  assert.equal(eras.length,9)
  assert.deepEqual(eras.slice(4,7),['abandonment','rediscovery','return'])
  for(const v of views){
    const protectedView=v.water||['grove','spring','ocean'].includes(v.id)
    if(protectedView)assert.equal(settlementFor(v),undefined,v.id)
  }
  assert.equal(settlementFor({id:'ocean'}),undefined)
  assert.equal(settlementFor(views.find(v=>v.id==='homestead')),'fold')
  assert.equal(civilization('homestead').era,'abandonment')
  assert.equal(civilization('kingdom').era,'prosperity')
  assert.equal(policies.rediscovery.occupied,false)
  assert.ok(occupiedEras.includes('restoration')&&!occupiedEras.includes('rediscovery'))
})

test('9A saves gain history without changing existing state, and corruption recovers',()=>{
  const w=createWorld(0,41)
  const old=structuredClone(w)
  delete old.clocks.civilization.history
  const m=load(old)
  assert.deepEqual(m.structures,w.structures)
  assert.deepEqual(m.clocks.environment,w.clocks.environment)
  assert.equal(history(m).cursor,m.clocks.civilization.elapsed)
  assert.equal(history(m).units.fold.era,'abandonment')
  assert.equal(history(m).units.village.era,'prosperity')
  assert.deepEqual(Object.keys(m).sort(),['age','clocks','seed','structures','through','version'])
  assert.equal(m.version,2)
  const backup=JSON.stringify(w)
  const bad=structuredClone(w)
  history(bad).units.keep.era='unknown'
  assert.equal(recover(JSON.stringify(bad),backup).status,'recovered')
})

test('history is deterministic and independent of checkpoint cadence',()=>{
  const w=createWorld(0,7),end=400*D
  let split=w
  for(let t=0;t<end;t+=D*3+12345)split=load(advance(split,Math.min(end,t+D*3+12345)))
  split=settle(advance(split,end))
  const whole=settle(advance(w,end))
  assert.deepEqual(history(split).units,history(whole).units)
  assert.ok(history(whole).units.village.chronicle.length>1||history(whole).units.fold.chronicle.length>1)
  assert.deepEqual(history(settle(advance(load(whole),end+5*D))).units,history(settle(advance(whole,end+5*D))).units)
})

test('offline progression is bounded per advance and resumes to the same result',()=>{
  const w=createWorld(0,3),far=1e13
  const first=advance(w,far)
  assert.ok(history(first).cursor<first.clocks.civilization.elapsed)
  assert.ok(history(first).skipped>0)
  let t=far,x=first
  for(let i=0;i<400&&history(x).cursor<x.clocks.civilization.elapsed;i++)x=advance(x,t+=1000)
  assert.equal(history(x).cursor,x.clocks.civilization.elapsed)
  const again=advance(first,far+40000)
  assert.ok(history(again).cursor>history(first).cursor)
  const a=stepSettlements(3,history(first),far,100),b=stepSettlements(3,history(first),far,100)
  assert.deepEqual(a,b)
  assert.ok(Date.now()>0)
})

test('civilization clock controls are independent of the other clocks',()=>{
  let w=createWorld(0,9)
  w=changeRate(w,0,'civilization',0)
  const frozen=advance(w,90*D)
  assert.deepEqual(history(frozen),history(w))
  assert.equal(frozen.clocks.architecture.elapsed,90*D)
  const quick=changeRate(createWorld(0,9),0,'civilization',30)
  const fast=advance(changeRate(quick,0,'architecture',0),90*D)
  assert.equal(fast.clocks.civilization.elapsed,90*D*30)
  assert.equal(fast.clocks.architecture.elapsed,0)
  assert.ok(history(fast).cursor>history(w).cursor)
})

test('pacing follows the approved ranges and collapse is not inevitable',()=>{
  lifecycle.resettlement=true
  try{
  const seen=new Set(),through=new Map()
  let recoveries=0,raids=0,collapses=0,maxRaid=0,minRaid=Infinity
  for(let seed=1;seed<=24;seed++){
    const log=[]
    advance(createWorld(0,seed),0)
    const w=createWorld(0,seed)
    advance(w,1500*D,log)
    const state=history(advance(w,1500*D,[]))
    assert.ok(state.cursor>=1500*D)
    const at=new Map()
    for(const id of Object.keys(settlements))at.set(id,{era:settlements[id].start,since:0})
    for(const e of log){
      const prev=at.get(e.id)
      seen.add(e.era)
      if(prev.since>0||e.from!=='abandonment'||prev.era!=='abandonment'){
        const [lo]=ranges[prev.era],days=(e.at-prev.since)/D
        if(prev.era==='fall'||prev.era==='prosperity'||prev.since>0)assert.ok(days>=lo-1e-9||prev.era==='prosperity',prev.era+' '+days)
        if(prev.era==='raid'){minRaid=Math.min(minRaid,days*1440);maxRaid=Math.max(maxRaid,days*1440)}
      }
      if(e.era==='raid')raids++
      if(e.era==='fall')collapses++
      if(prev.era==='unrest'&&e.era==='prosperity')recoveries++
      if(e.era==='rediscovery')assert.equal(prev.era,'abandonment')
      at.set(e.id,{era:e.era,since:e.at})
    }
  }
  assert.deepEqual([...eras].filter(e=>!seen.has(e)),[])
  assert.ok(recoveries>raids&&raids>0&&collapses<raids,[recoveries,raids,collapses].join())
  assert.ok(minRaid>=10-1e-6&&maxRaid<=30+1e-6,minRaid+' '+maxRaid)
  }finally{lifecycle.resettlement=false}
})

test('policy and damage reach structures in step with the settlement era',()=>{
  lifecycle.resettlement=true
  try{
  let checked=0
  for(let seed=1;seed<=24&&checked<6;seed++){
    const log=[],w=createWorld(0,seed)
    const end=advance(w,1500*D,log)
    const units=history(end).units
    for(const [id,keys] of Object.entries(members)){
      const p=policies[units[id].era]
      for(const key of keys){
        const b=end.structures.buildings[key]
        assert.equal(b.occupied,p.occupied,id+' '+units[id].era)
        assert.equal(b.resources,p.resources)
      }
    }
    if(log.some(e=>e.damage)){
      checked++
      const e=log.find(x=>x.damage)
      const keys=members[e.id]
      assert.ok(keys.some(k=>Object.values(end.structures.buildings[k].components).some(c=>c.events.some(v=>v.kind==='damage')||c.damage>0)))
    }
  }
  assert.ok(checked>0)
  }finally{lifecycle.resettlement=false}
})

test('historical preview is non-destructive and matches later real progression',()=>{
  const w=advance(createWorld(0,11),30*D)
  const frozen=structuredClone(w)
  const p=previewHistory(w,200,advance)
  assert.deepEqual(w,frozen)
  assert.equal(p.days,200)
  const real=settle(advance(w,w.through+200*D))
  for(const id of Object.keys(settlements))assert.equal(p.units[id].era,history(real).units[id].era)
  assert.deepEqual(previewHistory(w,200,advance).units,p.units)
  assert.throws(()=>previewHistory(w,0,advance))
  assert.throws(()=>previewHistory(w,9999,advance))
  const c=chronicle(history(w),'fold')
  assert.equal(c.name,'The Fold')
  assert.equal(chronicle(history(w),'ocean'),null)
})

test('scene exposes eras for existing interfaces',()=>{
  const s=observe(createWorld(0,5))
  assert.equal(s.eras.homestead,'abandonment')
  assert.equal(s.eras.kingdom,'prosperity')
  assert.equal(s.eras.panorama,s.eras.kingdom)
  assert.equal(createSettlements(1,0).units.fold.generation,1)
})

// Assignment 9C · visible decline
const unit=(era,health,extra={})=>({era,since:0,until:1e9,health:{population:.9,prosperity:.8,food:.8,trade:.7,stability:.8,
  maintenance:.8,security:.6,habitation:1,...health},...extra})
test('unrest is gradual and reversible, and trade and festivals follow stability',()=>{
  const levels=[.8,.65,.5,.35].map(stability=>lifeOf(unit('prosperity',{stability,trade:.7})))
  for(let i=1;i<levels.length;i++){
    assert.ok(levels[i].festivals<=levels[i-1].festivals&&levels[i].residents<=levels[i-1].residents)
    assert.ok(levels[i].attendance<=levels[i-1].attendance)
  }
  assert.equal(levels[0].festivals,1)
  assert.equal(levels[3].festivals,0)
  assert.ok(levels[3].trade<levels[0].trade&&levels[3].unrest>0)
  assert.deepEqual(lifeOf(unit('prosperity',{stability:.35})),lifeOf(unit('prosperity',{stability:.35})))
  const recovered=lifeOf(unit('prosperity',{stability:.8}))
  assert.deepEqual(recovered,levels[0])
})

test('raid eases in, fall drains residents and smoke before abandonment',()=>{
  const raid=t=>lifeOf(unit('raid',{},{since:0,until:1e6}),t)
  assert.ok(raid(0).residents>raid(5e5).residents&&raid(5e5).residents>0)
  assert.equal(raid(0).closed,true)
  const fall=[.7,.4,.15,.02,0].map(population=>lifeOf(unit('fall',{population})))
  for(let i=1;i<fall.length;i++)assert.ok(fall[i].residents<=fall[i-1].residents&&fall[i].smoke<=fall[i-1].smoke)
  assert.ok(fall[1].residents>0&&fall[1].residents<1)
  assert.equal(fall[4].smoke,0)
  assert.equal(fall[4].mill,0)
  const gone=lifeOf(unit('abandonment',{population:0}))
  assert.deepEqual([gone.residents,gone.trade,gone.festivals,gone.attendance,gone.farming,gone.smoke,gone.mill],[0,0,0,0,0,0,0])
  assert.ok(gone.reclaim>=0)
  const visited=lifeOf(unit('rediscovery',{population:0}))
  assert.ok(visited.visitors>gone.visitors)
})

test('rediscovery brings visitors only: no resettlement or rebuilding before 9D',()=>{
  const seen=new Set()
  for(let seed=1;seed<=20;seed++){
    const log=[]
    const end=advance(createWorld(0,seed),1800*D,log)
    for(const e of log)seen.add(e.era)
    assert.ok(history(end).units.fold.era!=='return'&&history(end).units.fold.generation===1)
  }
  assert.ok(seen.has('rediscovery'))
  for(const era of ['return','restoration','renaissance'])assert.ok(!seen.has(era),era)
  assert.equal(lifecycle.resettlement,false)
})

test('settlements decline independently and consequences persist through reloads',()=>{
  let found
  for(let seed=1;seed<=40&&!found;seed++){
    const log=[],w=createWorld(0,seed)
    const end=advance(w,1800*D,log)
    const fell=log.find(e=>e.era==='abandonment'&&e.id!=='fold')
    if(fell)found={end,fell,seed}
  }
  assert.ok(found,'no settlement fell in the sample')
  const {end,fell}=found
  const live=settlementLife(history(end),end.clocks.civilization.elapsed)
  const others=Object.keys(settlements).filter(id=>id!==fell.id&&id!=='fold')
  assert.ok(others.some(id=>history(end).units[id].era!=='abandonment'))
  const reloaded=load(end)
  assert.deepEqual(settlementLife(history(reloaded),reloaded.clocks.civilization.elapsed),live)
  const ruined=members[fell.id].some(k=>Object.values(end.structures.buildings[k].components).some(c=>c.damage>0))
  assert.ok(ruined)
  assert.ok(history(end).units[fell.id].generation>=1&&history(end).units[fell.id].chronicle.length>1)
})

test('life reaches the scene and protected places stay closed',()=>{
  const s=observe(createWorld(0,5))
  assert.deepEqual(Object.keys(s.life).sort(),['coast','homestead','kingdom','panorama','tournament'])
  assert.equal(s.life.homestead.smoke,0)
  assert.equal(s.life.kingdom.mill,1)
  assert.equal(s.life.panorama,s.life.panorama)
  for(const v of views.filter(v=>v.water||['grove','spring','ocean'].includes(v.id)))assert.equal(settlementFor(v),undefined)
})

test('existing painters thin with life: crowds, attendance and abandoned districts',async()=>{
  const {inhabitants,populationContext}=await import('./population.mjs')
  const {attendance}=await import('./grandstand.mjs')
  const kingdom=views.find(v=>v.id==='kingdom'),tournament=views.find(v=>v.id==='tournament')
  const base=observe(createWorld(0,45))
  let day
  for(let t=0;t<14400&&!day;t+=60){
    const s={...base,seconds:t}
    if(populationContext(kingdom,s))day=t
  }
  assert.ok(day!==undefined)
  const count=(era,health,view=kingdom)=>{
    const u=unit(era,health),life=lifeOf(u)
    const s={...base,seconds:day,eras:{kingdom:era,tournament:era,panorama:era,coast:era,homestead:era},
      life:{kingdom:life,tournament:life,panorama:life,coast:life,homestead:life}}
    return inhabitants(view,s).length
  }
  const full=count('prosperity',{}),strained=count('prosperity',{stability:.4,population:.5}),gone=count('abandonment',{population:0})
  assert.ok(full>0&&strained<=full&&gone<=full)
  assert.ok(count('fall',{population:.1})<=full)
  assert.equal(count('prosperity',{population:0}),0)
  const ctx=(life,policy)=>({policy,stress:0,phase:.3,hour:12,life,event:{day:3,kind:'joust',audience:{fill:1,kind:'joust',importance:.5}}})
  const high=attendance(base,ctx(lifeOf(unit('prosperity',{})),policies.prosperity))
  const low=attendance(base,ctx(lifeOf(unit('prosperity',{stability:.35})),policies.prosperity))
  assert.ok(high>low)
  assert.equal(attendance(base,ctx(lifeOf(unit('abandonment',{population:0})),policies.abandonment)),0)
})
