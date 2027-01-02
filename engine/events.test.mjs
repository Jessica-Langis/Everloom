import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,advance,progress,setSpeed,observe,recover} from './world.mjs'
import {historicalEvents,eventPull,coverageNeed} from './events.mjs'
import {director} from './director.mjs'
import {views} from './destinations.mjs'

const D=864e5,S=1000
const load=w=>recover(JSON.stringify(w),null).world
const ids=views.map(v=>v.id)
// Seed 2 (deterministic): unrest from day 14, raid at day 16, collapse 14 minutes later.
const log=[];advance(createWorld(0,2),40*D,log)
const at=era=>log.find(e=>e.id==='village'&&e.era===era&&e.kind!=='works').at
const world=ms=>advance(createWorld(0,2),ms)
const events=(ms,speed)=>observe(speed?setSpeed(world(ms),ms,speed):world(ms)).events

test('events expose only what the Director needs and rank raids and collapse first',()=>{
  const raid=events(at('raid')+60*S)
  const e=raid.find(x=>x.type==='raid')
  assert.ok(e&&e.tier===1&&e.state==='active'&&e.views.length>1&&['keep','village'].includes(e.location))
  assert.deepEqual(Object.keys(e).sort(),['end','eta','id','lead','left','location','start','state','tier','type','views'])
  const fall=events(at('fall')+30*S)
  assert.ok(fall.some(x=>x.type==='collapse'&&x.tier===1))
  assert.ok(events(at('rediscovery')+30*S).some(x=>x.type==='rediscovery'&&x.tier===2))
  assert.ok(events(at('return')+30*S).some(x=>x.type==='return'&&x.tier===2))
  assert.ok(events(at('restoration')+30*S).some(x=>x.type==='reconstruction'&&x.tier===2))
  assert.ok(events(at('renaissance')+30*S).some(x=>x.type==='celebration'&&x.tier===3))
  assert.ok(events(at('unrest')+30*S).some(x=>x.type==='unrest'))
  assert.deepEqual(events(3*D),[],'quiet prosperity has no event')
  for(const list of [raid,fall])assert.deepEqual(list.map(x=>x.tier),[...list.map(x=>x.tier)].sort(),'sorted by priority')
})

test('a raid is anticipated before it begins and aftermath follows it',()=>{
  const before=events(at('raid')-5)
  const e=before.find(x=>x.type==='raid')
  assert.ok(e&&e.state==='anticipated'&&e.eta<=e.lead,'late unrest expects the raid')
  const after=events(at('abandonment')+20*S)
  assert.ok(after.some(x=>x.state==='aftermath'),'the ended stage stays worth a look')
})

test('significant events stay observable at every supported speed',()=>{
  for(const speed of [1,4,8,16,32]){
    const t=at('raid')+1
    const e=events(t,speed).find(x=>x.type==='raid')
    assert.ok(e,'raid visible at '+speed)
    assert.ok(e.left>=30||e.state!=='active','a raid leaves real seconds to watch at '+speed+': '+e.left)
    // Attention windows are real seconds, so they never shrink with speed.
    const f=events(at('fall')+1,speed).find(x=>x.type==='collapse')
    assert.ok(f&&f.left>=60,'collapse window at '+speed+': '+(f&&f.left))
  }
})

test('events are saved history: identical after reload, across perspectives, and never advanced while closed',()=>{
  const w=world(at('raid')+90*S)
  assert.deepEqual(observe(load(w)).events,observe(w).events)
  const closed=progress(w,w.through+30*D)   // closed for a month
  assert.deepEqual(closed.clocks.civilization,w.clocks.civilization)
  assert.deepEqual(observe(closed).events,observe(w).events,'nothing happened while closed, nothing is replayed')
  // The same event answers every perspective; only the pull differs.
  const list=observe(w).events,e=list[0]
  for(const id of ids)assert.equal(eventPull(list,id).id===e.id||eventPull(list,id).score===0,true)
  // Ids are stable while the stage lasts (no restart) and new for a new stage.
  const a=observe(world(at('raid')+30*S)).events.find(x=>x.type==='raid').id
  const b=observe(world(at('raid')+200*S)).events.find(x=>x.type==='raid')?.id
  assert.equal(a,b)
  assert.notEqual(a,observe(world(at('fall')+10*S)).events.find(x=>x.tier===1&&x.type==='collapse').id)
})

test('the Director goes to a major event, arrives before it, then relaxes and returns to scenery',()=>{
  const live=observe(world(at('raid')-45*S))
  const cam=director(),start=ids.indexOf('homestead')
  cam.manual(start);cam.resume()
  let scene={...live},t=0,seen=new Set(),arrivedAt
  for(;t<600;t++){
    // Re-observe a world moving in real time so eta counts down.
    scene=observe(world(at('raid')-45*S+t*S))
    cam.tick(1,cam.target,scene)
    const e=scene.events.find(x=>x.type==='raid')
    if(e&&e.views.includes(ids[cam.target])&&arrivedAt===undefined)arrivedAt={t,state:e.state}
    seen.add(ids[cam.target])
  }
  assert.ok(arrivedAt,'the Director reached a suitable perspective')
  assert.ok(arrivedAt.t<=60,'and did so promptly: '+arrivedAt.t)
  assert.ok(seen.size>=2)
})

test('manual observation is never overridden',()=>{
  const cam=director()
  cam.manual(ids.indexOf('homestead'))
  for(let t=0;t<400;t++){
    const scene=observe(world(at('raid')-30*S+t*S))
    cam.tick(1,cam.target,scene)
  }
  assert.equal(ids[cam.target],'homestead')
  assert.equal(cam.automatic,false)
})

test('interest relaxes once an event has been watched, so there is no repetitive coverage',()=>{
  const list=observe(world(at('raid')+30*S)).events.filter(x=>x.type==='raid')
  const fresh=eventPull(list,list[0].views[0],0,{}).score
  const seen=eventPull(list,list[0].views[0],0,{[list[0].id]:coverageNeed[1]}).score
  assert.ok(fresh>1&&seen<fresh*.2)
})

test('every destination, Sunken Sanctuary included, is reachable manually and automatically',()=>{
  // Manual: previous/next cycle all of them.
  const cam=director();let i=cam.target;const via=new Set()
  for(let n=0;n<views.length;n++){cam.manual((i+1)%views.length);i=cam.target;via.add(ids[i])}
  assert.equal(via.size,views.length);assert.ok(via.has('sunkenSanctuary')&&via.has('ancientSpring'))
  // Automatic: with the clock moving, every destination is visited within fifteen minutes.
  const base=observe(createWorld(0,1)),auto=director(),seen=new Set()
  for(let n=0;n<900;n++){auto.tick(1,auto.target,{...base,seconds:base.seconds+n});seen.add(ids[auto.target])}
  assert.equal(seen.size,views.length,[...seen].join())
})

import {communityEvents} from './events.mjs'
test('fairs and jousts are calendar events that follow the authoritative calendar and the realm\'s mood (10F.2F)',()=>{
  const s=observe(world(3*D)),found=new Set()
  let anticipated=0,active=0
  for(let t=0;t<21600*8;t+=15){
    const e=communityEvents({...s,seconds:t,plants:[{phase:.3}]})
    for(const x of e){found.add(x.type);if(x.state==='anticipated'){anticipated++;assert.ok(x.eta<=60)}else active++
      assert.ok(x.tier===3&&x.views.includes(x.type==='procession'?'kingdom':'tournament')&&x.left>=0)}
  }
  assert.ok(found.has('joust')&&anticipated>0&&active>0,[...found].join())
  // No festival while the realm is in unrest-to-fall conditions (festivals policy off)
  const fall=observe(world(at('fall')+30*S))
  for(let t=0;t<21600*8;t+=60)assert.deepEqual(communityEvents({...fall,seconds:t,plants:[{phase:.3}]}),[])
  // Same inputs, same answer (reload safe)
  const a=communityEvents({...s,seconds:123456,plants:[{phase:.3}]}),b=communityEvents({...s,seconds:123456,plants:[{phase:.3}]})
  assert.deepEqual(a,b)
})

test('a development that has begun in view is watched before the camera leaves (10F.3B.6)',()=>{
  const first=observe(world(at('raid')+5*S)).events.find(x=>x.type==='raid'&&x.state==='active')
  assert.ok(first,'the raid is active')
  const place=first.views[0],cam=director()
  cam.manual(ids.indexOf(place));cam.resume()
  let moved=null
  for(let t=0;t<200;t++){
    const scene=observe(world(at('raid')+(5+t)*S))
    cam.tick(1,cam.target,scene)
    if(ids[cam.target]!==place&&moved===null)moved=t
  }
  assert.ok(moved===null||moved>=coverageNeed[first.tier]-6,'left a raid after '+moved+' s (needs '+coverageNeed[first.tier]+')')
})

test('processions guide the observer to the bridge only when visible',()=>{
  const life={festivals:1,residents:1}
  const s={seconds:22951,seed:0,plants:[{phase:.3}],life:{kingdom:life,tournament:life}}
  assert.deepEqual(communityEvents(s).map(e=>[e.type,e.views]),[['procession',['kingdom']]])
  assert.deepEqual(communityEvents({...s,rain:1}),[])
})

test('camera favors reachable events without dropping a local event',()=>{
  const list=[{views:['kingdom'],tier:1,state:'active',id:'raid',left:3}]
  assert.equal(eventPull(list,'kingdom',3).score,0)
  assert.ok(eventPull(list,'kingdom',2).score>0)
  assert.ok(eventPull(list,'kingdom').score>0)
})

import {populationContext} from './population.mjs'
test('the live joust owns its audience and camera booking at every world speed',()=>{
  for(const speed of [1,4,8,16,32]){
    const w=setSpeed(createWorld(0,7),0,speed)
    const at=t=>observe(progress(w,Math.round(t*1000)))
    const first=at((46350-7)*4/speed+20)
    const show=populationContext({id:'tournament'},first)?.event
    assert.equal(show?.kind,'joust')
    assert.equal(show.audience?.kind,show.kind)
    const cue=communityEvents(first)[0]
    assert.equal(cue?.type,'joust')
    assert.equal(cue.state,'active')
    const storm={...first,environment:{...first.environment,valley:{...first.environment.valley,rain:1}}}
    assert.deepEqual(communityEvents(storm),[])
    const second=at((48150-7)*4/speed+20)
    const later=communityEvents(second)[0]
    assert.equal(later?.type,'joust')
    assert.notEqual(later.id,cue.id)
  }
})

import {countsAsCoverage} from './director.mjs'
import {panoramaWeather} from './kingdom.mjs'
test('only the live lists count as watching the joust',()=>{
  const w=createWorld(0,7)
  const cue=t=>communityEvents(observe(progress(w,t*1000)))[0]
  const live=cue(46363)
  assert.equal(live.type,'joust')
  assert.ok(countsAsCoverage(live,'tournament'))
  for(const id of ['overview','east','kingdom'])assert.ok(!countsAsCoverage(live,id))
  for(const t of [46330,46403])assert.ok(!countsAsCoverage(cue(t),'tournament'))
  assert.ok(countsAsCoverage({type:'raid',views:['east'],state:'active'},'east'))
})

test('panorama rain and snow follow the camera between regional endpoints',()=>{
  const west={rain:.5,snow:.2,wind:.25,mist:.5,damp:.5}
  const valley={rain:1,snow:0,wind:.75,mist:.1,damp:.9}
  const env={sites:[west],valley}
  assert.equal(panoramaWeather(env,0),west)
  assert.equal(panoramaWeather(env,550),valley)
  const halfway=panoramaWeather(env,275)
  assert.equal(halfway.rain,.75)
  assert.equal(halfway.snow,.1)
  assert.equal(west.rain,.5)
})

test('mounted sessions respect both clocks and reuse the original lane budget',async()=>{
  const {inhabitants,budgets}=await import('./population.mjs')
  const w=createWorld(0,7),v={id:'tournament'}
  for(const [start,kind] of [[450,'training'],[1350,'practice'],[43650,'joust'],
                             [46350,'joust'],[48150,'joust'],[50850,'joust']]){
    const current=advance(w,(start+17-7)*1000)
    for(const h of [6,7,18,19,23]){
      const s=observe(current,h),open=h>=7&&h<19
      const actors=inhabitants(v,s)
      const riders=actors.filter(a=>a.person.occupation==='knight')
      assert.equal(riders.length,open?(kind==='training'?1:2):0)
      assert.equal(populationContext(v,s).event.kind,open?kind:null)
      assert.equal(communityEvents(s).length,Number(open))
      assert.ok(actors.length<=budgets.tournament)
      if(riders.length===2)assert.notEqual(riders[0].left,riders[1].left)
    }
    const s=observe(current,12)
    assert.equal(populationContext(v,{...s,plants:[{phase:.9}]}).event.kind,null)
    assert.equal(populationContext(v,{...s,environment:{...s.environment,valley:{rain:1}}}),null)
  }
})
