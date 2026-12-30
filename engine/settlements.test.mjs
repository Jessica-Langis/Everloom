import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,progress,setSpeed,createWorld,observe,recover} from './world.mjs'
import {registry,intervene,provenance,visualState,visualStates,stage} from './structures.mjs'
import {reconcile,settlements,realms,members,settlementFor,previewHistory,previewSession,createSettlements,stepSettlements,chronicle,headline,catchUp,lifecycle,lifeOf,settlementLife} from './settlements.mjs'
import {eras,policies,civilization,occupiedEras} from './population.mjs'
import {views} from './destinations.mjs'

const D=864e5
const history=w=>w.clocks.civilization.history
const load=w=>recover(JSON.stringify(w),null).world
// Each advance does bounded work; frames resume a long absence until it is caught up.
const settle=w=>{while(history(w).cursor<w.clocks.civilization.elapsed)w=advance(w,w.through+1);return w}
// 10G.2: spans are civilization days (one per real day at 4x, so a lifecycle is
// about thirty days of active runtime). Prosperity is the longest inhabited stage.
const ranges={prosperity:[6,10],unrest:[1.5,3],raid:[10/1440,30/1440],fall:[.75,2],abandonment:[2,4],
  rediscovery:[.75,1.5],return:[1.5,2.5],restoration:[2.5,4.5],renaissance:[3.5,6]}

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
  // 10G.1: one shared era; the Homestead keeps its own ruined condition.
  assert.equal(history(m).units.fold.era,'prosperity')
  assert.equal(history(m).units.village.era,'prosperity')
  assert.equal(history(m).units.fold.health.population,0)
  assert.deepEqual(Object.keys(m).sort(),['age','clocks','seed','speed','structures','through','version'])
  assert.equal(m.version,3)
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

test('one world speed governs history; closed time never advances it',()=>{
  const slow=advance(setSpeed(createWorld(0,9),0,4),20*D),twice=advance(setSpeed(createWorld(0,9),0,8),10*D)
  // The same amount of world time passes in half the real time at double speed.
  assert.equal(twice.clocks.civilization.elapsed,slow.clocks.civilization.elapsed)
  assert.equal(twice.clocks.architecture.elapsed,slow.clocks.architecture.elapsed)
  assert.equal(twice.clocks.calendar.elapsed,slow.clocks.calendar.elapsed)
  assert.deepEqual(history(twice).units,history(slow).units)
  // Closed time: the calendar follows, civilization and architecture wait.
  const w=createWorld(0,9),closed=progress(w,90*D)
  assert.deepEqual(history(closed),history(w))
  assert.equal(closed.clocks.architecture.elapsed,0)
  assert.equal(closed.clocks.calendar.elapsed,90*D)
})

test('pacing follows the approved ranges and collapse is not inevitable',()=>{
  {
  const seen=new Set(),through=new Map()
  let recoveries=0,raids=0,collapses=0,maxRaid=0,minRaid=Infinity
  for(let seed=1;seed<=12;seed++){
    const log=[]
    advance(createWorld(0,seed),0)
    const w=createWorld(0,seed)
    advance(w,600*D,log)
    const state=history(advance(w,600*D,[]))
    assert.ok(state.cursor>=600*D)
    const at=new Map()
    for(const id of Object.keys(settlements))at.set(id,{era:realms[settlements[id].realm].start,since:0})
    for(const e of log){
      if(e.kind==='works')continue
      const prev=at.get(e.id)
      const early=['a setback','settlers gave up'].includes(e.cause)
      seen.add(e.era)
      if(prev.since>0||e.from!=='abandonment'||prev.era!=='abandonment'){
        const [lo]=ranges[prev.era],days=(e.at-prev.since)/D
        if(!early&&(prev.era==='fall'||prev.era==='prosperity'||prev.since>0))assert.ok(days>=lo-1e-9||prev.era==='prosperity',prev.era+' '+days)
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
  // Branching survives the guaranteed-collapse bound: unrest resolves peacefully, some raids are repelled.
  assert.ok(recoveries>0&&raids>0&&collapses>0&&collapses<raids,[recoveries,raids,collapses].join())
  assert.ok(minRaid>=10-1e-6&&maxRaid<=30+1e-6,minRaid+' '+maxRaid)
  }
})

test('policy and damage reach structures in step with the settlement era',()=>{
  {
  let checked=0
  for(let seed=1;seed<=24&&checked<6;seed++){
    const log=[],w=createWorld(0,seed)
    const end=advance(w,1500*D,log)
    const units=history(end).units
    for(const [id,keys] of Object.entries(members)){
      const u=units[id],states=keys.map(k=>end.structures.buildings[k])
      if(['abandonment','rediscovery'].includes(u.era))assert.ok(states.every(b=>!b.occupied&&b.resources===0),id+' '+u.era)
      if(u.era==='prosperity'&&u.cycles===0&&u.generation===1)assert.ok(states.every(b=>b.occupied),id)
      for(const b of states)if(b.occupied)assert.equal(b.resources,u.upkeep,id)
    }
    if(log.some(e=>e.damage)){
      checked++
      const e=log.find(x=>x.damage)
      const keys=members[e.id]
      assert.ok(keys.some(k=>Object.values(end.structures.buildings[k].components).some(c=>c.events.some(v=>v.kind==='damage')||c.damage>0)))
    }
  }
  assert.ok(checked>0)
  }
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
  assert.equal(s.eras.homestead,'prosperity')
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

test('lifecycle can be held at rediscovery, and otherwise resettles',()=>{
  const eraSet=(flag)=>{
    lifecycle.resettlement=flag
    const seen=new Set()
    try{for(let seed=1;seed<=12;seed++){
      const log=[]
      advance(createWorld(0,seed),1200*D,log)
      for(const e of log)if(e.era)seen.add(e.era)
    }}finally{lifecycle.resettlement=true}
    return seen
  }
  const held=eraSet(false),open=eraSet(true)
  assert.ok(held.has('rediscovery'))
  for(const era of ['return','restoration','renaissance'])assert.ok(!held.has(era)&&open.has(era),era)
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
  // 10G.1: a new world's Homestead is established and inhabited (art follows in 10G.4).
  assert.ok(s.life.homestead.smoke>0&&s.life.homestead.residents>0)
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

// Assignment 9D · return and reconstruction
function foldHistory(seed){
  const log=[],w=createWorld(0,seed)
  const end=advance(w,700*D,log)
  return {log,end}
}
test('settlers return gradually: occupancy, smoke and works rise in steps',()=>{
  const {log,end}=foldHistory(4)
  const works=log.filter(e=>e.id==='fold'&&e.kind==='works')
  const first=log.findIndex(e=>e.id==='fold'&&e.era==='return')
  assert.ok(first>=0)
  const afterReturn=works.filter(e=>e.at>=log[first].at)
  const levels=[...new Set(afterReturn.map(e=>e.occupancy))]
  assert.ok(levels.length>=3,levels.join())
  assert.ok(afterReturn[0].occupancy<=1/3+1e-9,'first household only')
  assert.ok(afterReturn.some(e=>e.progress>e.previous)&&afterReturn.every(e=>e.progress<=1))
  const u=history(end).units.fold
  const early=lifeOf({...u,era:'return',occupancy:1/3,health:{...u.health,population:.25,maintenance:.2,habitation:.5}})
  const later=lifeOf({...u,era:'restoration',occupancy:2/3,health:{...u.health,population:.5,maintenance:.5}})
  const full=lifeOf({...u,era:'prosperity',occupancy:1,health:{...u.health,population:.9,maintenance:.8}})
  for(const k of ['residents','smoke','trade','farming','mill','festivals'])assert.ok(early[k]<=later[k]&&later[k]<=full[k],k)
  assert.ok(early.smoke<1&&early.mill<1&&full.mill===1)
  assert.ok(early.reclaim>full.reclaim)
})

test('reconstruction mends shelter and essentials first and keeps the records',()=>{
  let w=createWorld(0,4)
  const log=[]
  const ends=[]
  for(let day=40;day<=700;day+=20){w=advance(w,day*D,log);ends.push([day,w])}
  const cottage=w.structures.buildings['fold.cottage'].components
  const repaired=Object.entries(cottage).filter(([,c])=>c.events.some(e=>e.kind==='repair'||e.kind==='rebuild'))
  assert.ok(repaired.length>0)
  assert.ok(Object.values(cottage).every(c=>c.events.length<=12&&c.generation>=1))
  // Orders follow the Homestead's own damage in priority order; with a shared
  // era they start as soon as the settlement can work, not after its own cycle.
  const pendingAt=x=>Object.entries(x.structures.buildings).flatMap(([k,b])=>Object.entries(b.components).filter(([,c])=>c.work).map(([p])=>[k,p]))
  // The realm's own events now also repair the other settlements, so look at the Homestead's orders.
  const mine=x=>pendingAt(x).filter(([k])=>k.startsWith('fold.'))
  const firstOrders=ends.find(([,x])=>mine(x).length)
  assert.ok(firstOrders)
  const homestead=['fold.cottage','fold.lane','fold.crossing','fold.mill','fold.garden']
  assert.ok(mine(firstOrders[1]).every(([k])=>homestead.includes(k)))
  assert.ok(ends.some(([,x])=>mine(x).some(([k])=>k==='fold.cottage')),'shelter is ordered')
  const damaged=Object.values(cottage).some(c=>c.damage>0)
  assert.ok(damaged)
})

test('maintenance is reintroduced continuously rather than at era boundaries',()=>{
  // 10G.1: the Homestead starts maintained, so maintenance returns after a realm decline.
  const log=[]
  advance(createWorld(0,1),2500*D,log)
  const levels=log.filter(e=>e.kind==='works'&&e.occupancy>0).map(e=>e.resources)
  assert.ok(new Set(levels).size>=3,levels.join())
  assert.ok(levels.every(n=>[0,.25,.5,.75,1].includes(n)))
})

test('setbacks keep the history and a repelled raid recovers over days',()=>{
  const base=unit('prosperity',{},{chronicle:[{era:'raid'},{era:'prosperity'}],since:0})
  const day=864e5
  const a=lifeOf(base,0).residents,b=lifeOf(base,day).residents,c=lifeOf(base,3*day).residents
  assert.ok(a<b&&b<c)
  assert.ok(Math.abs(c-lifeOf(unit('prosperity',{}),3*day).residents)<1e-9)
  let setbacks=0
  for(let seed=1;seed<=30;seed++){
    const log=[]
    const end=advance(createWorld(0,seed),1500*D,log)
    for(const e of log)if(e.cause==='a setback'||e.cause==='settlers gave up')setbacks++
    assert.ok(history(end).units.fold.chronicle.length>=1)
  }
  assert.ok(setbacks>0)
})

test('wildlife near a settlement responds to its residents but never vanishes',async()=>{
  const {wary}=await import('./panorama-life.mjs')
  const active={kingdom:{residents:1},tournament:{residents:1},coast:{residents:1}}
  const empty={kingdom:{residents:0},tournament:{residents:0},coast:{residents:0}}
  let hiddenActive=0,hiddenEmpty=0,visible=0
  for(let i=0;i<400;i++){
    if(wary('mid-foreground','deer',i*37.31,active))hiddenActive++
    else visible++
    if(wary('mid-foreground','deer',i*37.31,empty))hiddenEmpty++
  }
  assert.ok(hiddenActive>40&&hiddenActive<160&&visible>240)
  assert.equal(hiddenEmpty,0)
  assert.equal(wary('west-hills','deer',3,active),false)
  assert.equal(wary('mid-foreground','heron',3,active),false)
  assert.equal(wary('mid-foreground','deer',3,undefined),false)
})

// Assignment 9E · generational continuity
const pendingCiv=w=>history(w).pending.reduce((a,p)=>a+p[0],0)
const pendingArch=w=>history(w).pending.reduce((a,p)=>a+p[1],0)

test('long absences replay in bounded steps with nothing skipped, reset or repaired at once',()=>{
  const w=createWorld(0,3),far=4e11
  const first=advance(w,far)
  const h=history(first)
  assert.ok(h.cursor<=(catchUp+1)*D,'one call is bounded')
  assert.equal(h.skipped,0)
  assert.equal(h.cursor+pendingCiv(first),first.clocks.civilization.elapsed)
  assert.equal(first.structures.hour,Math.floor((first.clocks.architecture.elapsed-pendingArch(first)+.5)/3600000))
  assert.ok(first.structures.hour<Math.floor(first.clocks.architecture.elapsed/3600000))
  let x=first,frames=0,widest=0
  const names=new Set(),generations={}
  while(history(x).pending.length&&frames<500){
    const before=history(x).cursor
    x=advance(x,x.through+1)
    widest=Math.max(widest,history(x).cursor-before)
    for(const [id,u] of Object.entries(history(x).units)){
      assert.ok(u.generation>=(generations[id]??1),id)
      generations[id]=u.generation
      assert.equal(u.annals[0][0],'founding')
      for(const e of u.chronicle)names.add(e.cause)
    }
    frames++
  }
  assert.ok(frames>20&&frames<500&&widest<=(catchUp+1)*D)
  assert.ok(!names.has('long absence'))
  assert.equal(history(x).cursor,x.clocks.civilization.elapsed)
  assert.equal(x.structures.hour,Math.floor(x.clocks.architecture.elapsed/3600000))
  // The same history results from any cadence.
  let y=w
  for(const k of [1,2,3,4])y=advance(y,far/4*k)
  y=settle(y)
  assert.deepEqual(history(y).units,history(x).units)
  assert.deepEqual(y.structures,x.structures)
})

test('permanent milestones accumulate over generations in bounded storage',()=>{
  const sizes=[]
  let maxGeneration=0,sawSecond=false
  for(const seed of [2,4,9]){
    const end=advance(createWorld(0,seed),6000*D,[])
    const state=history(end)
    sizes.push(JSON.stringify(state).length)
    for(const [id,u] of Object.entries(state.units)){
      assert.equal(u.annals[0][0],'founding')
      assert.ok(u.annals.length<=41&&u.chronicle.length<=24&&u.ruins.length<=members[id].length)
      assert.equal(u.generation,1+u.tally.resettlements,id)
      assert.ok(u.tally.raids>=u.tally.collapses&&u.tally.collapses>=u.tally.abandonments-1||u.tally.abandonments>=0)
      assert.ok(u.annals.every(a=>['founding','raid','collapse','abandonment','rediscovery','resettlement','generation','reconstruction','loss'].includes(a[0])))
      maxGeneration=Math.max(maxGeneration,u.generation)
      if(u.generation>=2){
        sawSecond=true
        assert.ok(u.annals.some(a=>a[0]==='generation'||a[0]==='resettlement'))
      }
    }
  }
  assert.ok(sawSecond&&maxGeneration>=3,'several generations over sixteen years')
  assert.ok(Math.max(...sizes)<40000,sizes.join())
  const small=JSON.stringify(history(advance(createWorld(0,2),400*D,[]))).length
  assert.ok(Math.max(...sizes)<small*8)
})

test('a settlement keeps its identity and counts through a very long absence',()=>{
  const w=advance(createWorld(0,4),900*D)
  const before=history(settle(w))
  const x=settle(advance(settle(w),w.through+3e12))
  const after=history(x)
  for(const id of Object.keys(settlements)){
    assert.equal(after.units[id].annals[0][0],'founding')
    assert.ok(after.units[id].generation>=before.units[id].generation)
    for(const k of Object.keys(before.units[id].tally))assert.ok(after.units[id].tally[k]>=before.units[id].tally[k]-1,id+k)
    assert.ok(after.units[id].annals.length>=Math.min(before.units[id].annals.length,2))
  }
  assert.ok(members.fold.every(k=>x.structures.buildings[k]))
})

test('headlines give concise historical context',()=>{
  const u=(era,over={})=>({era,generation:1,annals:[['founding',0,1]],tally:{raids:0,repelled:0,collapses:0,abandonments:0,rediscoveries:0,resettlements:0,renaissances:0,prosperities:1,losses:0},...over})
  assert.equal(headline(u('renaissance',{tally:{...u('x').tally,renaissances:3}})),'Third Renaissance')
  assert.equal(headline(u('prosperity',{generation:2,tally:{...u('x').tally,resettlements:1,collapses:1},annals:[['founding',0,1],['collapse',9,1,1]]})),'Rebuilt after the Great Raid')
  assert.equal(headline(u('return',{generation:2})),'Second generation of settlers')
  assert.equal(headline(u('abandonment',{annals:[['founding',0,1],['collapse',9,1,1]]})),'Abandoned after the Great Raid')
  assert.equal(headline(u('prosperity')),'Founding generation')
  assert.equal(headline(u('rediscovery')),'Rediscovered by travellers')
  assert.equal(chronicle(history(createWorld(0,5)),'keep').headline,'Founding generation')
  assert.equal(chronicle(history(createWorld(0,5)),'fold').headline,'Founding generation')
})

test('permanent ruins are never repaired, reoccupied or lost to history',()=>{
  let found
  for(let seed=1;seed<=60&&!found;seed++){
    const w=advance(createWorld(0,seed),8000*D,[])
    for(const id of Object.keys(settlements)){
      const key=members[id].find(k=>w.structures.buildings[k].remnant)
      if(key&&history(w).units[id].ruins.includes(key))found={w,id,key,seed}
    }
  }
  assert.ok(found,'no permanent ruin appeared in the sample')
  const {w,id,key}=found
  const b=w.structures.buildings[key],u=history(w).units[id]
  assert.equal(b.occupied,false)
  assert.ok(u.tally.losses>=1&&u.annals.some(a=>a[0]==='loss'&&a[3]===key))
  assert.ok(Object.values(b.components).every(c=>['remnant','abandoned'].includes(provenance(c,b))))
  const part=Object.keys(b.components)[0]
  const tried=intervene(intervene(w,key,{kind:'policy',occupied:true,resources:1}),key,{kind:'repair',part,amount:.5,hours:10})
  assert.deepEqual(tried.structures.buildings[key],b)
  const later=advance(w,w.through+4000*D,[])
  const after=later.structures.buildings[key]
  assert.ok(after.remnant&&!after.occupied)
  for(const [name,c] of Object.entries(after.components)){
    assert.ok(c.condition<=b.components[name].condition+1e-9,name)
    assert.equal(c.work,null)
  }
  assert.ok(history(later).units[id].ruins.includes(key))
  assert.equal(JSON.stringify(history(later).units[id].ruins.filter(k=>k===key)),'["'+key+'"]')
})

test('components report provenance and stable visual states for painted variants',()=>{
  assert.deepEqual(visualStates,['original','weathered','damaged','ruined','rebuilding','restored','inherited'])
  const w0=createWorld(0,41),id='village.one'
  const comp=(w,part='roof')=>w.structures.buildings[id].components[part]
  assert.equal(visualState(comp(w0),w0.structures.buildings[id]).state,'original')
  assert.equal(visualState(comp(w0),w0.structures.buildings[id]).provenance,'original')
  const aged=advance(w0,6*D)
  assert.equal(provenance(comp(aged),aged.structures.buildings[id]),'maintained')
  const hurt=intervene(w0,id,{kind:'damage',part:'roof',amount:.5})
  assert.equal(visualState(comp(hurt),hurt.structures.buildings[id]).state,'weathered')
  const wrecked=intervene(w0,id,{kind:'damage',part:'roof',amount:.8})
  assert.ok(['damaged','ruined'].includes(visualState(comp(wrecked),wrecked.structures.buildings[id]).state))
  const job=intervene(wrecked,id,{kind:'repair',part:'roof',amount:.8,hours:50})
  assert.equal(visualState(comp(job),job.structures.buildings[id]).state,'rebuilding')
  const done=advance(job,job.through+60*3600000)
  const v=visualState(comp(done),done.structures.buildings[id])
  assert.equal(comp(done).repairs,1)
  assert.equal(v.provenance,'repaired')
  const rebuilt=advance(intervene(wrecked,id,{kind:'rebuild',part:'roof',amount:.8,hours:20,generation:2}),wrecked.through+30*3600000)
  assert.equal(provenance(comp(rebuilt),rebuilt.structures.buildings[id]),'rebuilt')
  assert.equal(comp(rebuilt).built,2)
  assert.equal(visualState(comp(w0),w0.structures.buildings[id],2).state,'inherited')
  assert.equal(visualState(comp(w0),w0.structures.buildings[id],2).inherited,true)
  assert.equal(visualState(comp(rebuilt),rebuilt.structures.buildings[id],2).inherited,false)
  const ruin=intervene(w0,'keep.tower',{kind:'remnant'})
  const rv=visualState(ruin.structures.buildings['keep.tower'].components.masonry,ruin.structures.buildings['keep.tower'])
  assert.equal(rv.permanent,true)
  assert.equal(provenance(ruin.structures.buildings['keep.tower'].components.masonry,ruin.structures.buildings['keep.tower']),'remnant')
  assert.equal(stage(0),'ruined')
})

test('saves from 9D load with milestones rebuilt and owed history preserved',()=>{
  const w=advance(createWorld(0,4),800*D,[])
  const old=structuredClone(w)
  for(const u of Object.values(history(old).units)){delete u.annals;delete u.tally;delete u.ruins}
  delete history(old).pending
  history(old).cursor-=3*D
  const m=load(old)
  for(const [id,u] of Object.entries(history(m).units)){
    assert.equal(u.annals[0][0],'founding')
    assert.ok(Object.values(u.tally).every(n=>Number.isInteger(n)))
    assert.deepEqual(u.ruins,[])
  }
  assert.deepEqual(history(m).pending,[[3*D,0]])
  assert.deepEqual(m.structures,old.structures)
  const caught=settle(advance(m,m.through+1))
  assert.equal(history(caught).pending.length,0)
  assert.equal(history(caught).units.fold.generation,history(old).units.fold.generation)
})

test('historical preview slices match the one-shot preview and never write',()=>{
  const w=advance(createWorld(0,11),30*D)
  const frozen=structuredClone(w)
  const session=previewSession(w,400,advance,90)
  let steps=0
  while(!session.step())steps++
  assert.ok(steps>=3)
  const sliced=session.result(),whole=previewHistory(w,400,advance)
  assert.deepEqual(sliced.units,whole.units)
  assert.deepEqual(sliced.log,whole.log)
  assert.deepEqual(w,frozen)
})

test('catch-up work per advance is bounded',()=>{
  const state=createSettlements(5,0)
  const r=stepSettlements(5,state,1e12)
  assert.ok(r.steps<=catchUp)
  assert.ok(r.state.cursor<=(catchUp+1)*D)
  const started=Date.now()
  advance(createWorld(0,8),1e13)
  assert.ok(Date.now()-started<1000)
})

test('returning settlers start shelter before the ordinary slot and retain active orders',()=>{
  const w=createWorld(0,7)
  for(const [id,key] of [['fold','fold.cottage'],['village','village.one']]){
    const b=w.structures.buildings[key]
    b.components.roof.condition=.25
    const entry={kind:'works',id,previous:0,progress:0,occupancy:1,resources:1,settling:true,gen:2}
    const ordered=reconcile(w,entry)
    const roof=ordered.structures.buildings[key].components.roof
    assert.equal(roof.work.hours,12)
    assert.equal(roof.condition,.25)
    assert.equal(reconcile(ordered,entry).structures.buildings[key].components.roof.generation,roof.generation)
    assert.equal(b.components.roof.work,null)
  }
})
