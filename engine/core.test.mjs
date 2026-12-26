import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,advance,observe,recover} from './world.mjs'
import {director} from './director.mjs'

test('one long absence agrees with many checkpoints',()=>{
  const initial=createWorld(100,413)
  const end=10**12
  const final=advance(initial,end)
  assert.deepEqual(final,advance(advance(initial,7777),end))
  assert.equal(advance(final,0),final)
  assert.equal(advance(final,end),final)
  assert.equal(advance(final,end+1).age,final.age+1)
  assert.throws(()=>advance(final,NaN))
})

test('growth precedes roof loss across the seeded range for a ruined Homestead; a new one is established',()=>{
  for(const seed of [0,1,23,71,0xffffffff]){
    // The original ruin (a save from before 10G.1, rebuilt from its age) keeps its seeded decay.
    const ruin=recover(JSON.stringify({version:1,seed,age:0,through:0}),null).world
    assert.equal(observe(ruin).growth,false)
    const twoDays=observe(advance(ruin,48*3600000))
    assert.ok(twoDays.growth && !twoDays.roof)
    // The ruin visibly loses its roof within the first ten days, after growth, before any repair completes.
    const lost=[144,168,192,216,240].filter(h=>observe(advance(ruin,h*3600000)).roof)
    assert.ok(lost.length>0,`seed ${seed} loses its roof`)
    // 10G.1: a new world starts the Homestead repaired and maintained.
    const fresh=createWorld(0,seed)
    const later=observe(advance(fresh,240*3600000))
    assert.equal(later.roof,false)
    assert.equal(later.growth,false)
  }
})

test('missing, damaged, recovered and future histories stay distinct',()=>{
  const good=JSON.stringify(createWorld(100,3))
  assert.equal(recover(null,null).status,'empty')
  assert.equal(recover('oops',good).status,'recovered')
  assert.equal(recover(good,'oops').status,'current')
  assert.equal(recover('{"version":4}',good).status,'newer')
  assert.equal(recover('oops','oops').status,'damaged')
  assert.equal(recover(good.replace('"age":0','"age":101'),null).status,'damaged')
})

test('manual selection holds indefinitely and resumed visits cover all depths',()=>{
  const camera=director()
  const frame=Object.freeze(observe(createWorld(0,1)))
  camera.manual(2)
  for(let i=0;i<500;i++) camera.tick(1,2,frame)
  assert.equal(camera.target,2)
  camera.resume()
  // The clock moves, as it does in the application: a frozen clock freezes every
  // time-varying term of the Director's scoring, so the ranking never changes.
  const visits=new Set()
  for(let i=0;i<900;i++){
    camera.tick(1,camera.target,{...frame,seconds:frame.seconds+i})
    visits.add(camera.target)
  }
  assert.equal(visits.size,views.length)
})

test('travel consumes no destination dwell time',()=>{
  const camera=director()
  const scene=observe(createWorld(0,1)) // No imminent crossing
  camera.tick(1,0,scene)
  camera.tick(20,0,scene)
  assert.equal(camera.target,0)
  camera.tick(4,0,scene)
  assert.equal(camera.target,1)
  camera.tick(100,.3,scene)
  camera.tick(1,1,scene)
  assert.equal(camera.target,1)
})

import {wildlife} from './ecology.mjs'
import {levels} from './sound.mjs'
import {hareLife} from './hare-life.mjs'
import {clearRoute,yardSites} from './habitat.mjs'
import {heronPose} from './heron.mjs'

test('habitat excludes the pond, walls, rocks and tree base',()=>{
  for(const [x,y] of [[680,408],[430,250],[220,303],[80,318]]){
    assert.ok(!clearRoute({x:390,y:345},{x,y}))
  }
  assert.ok(yardSites.every(s=>clearRoute(s,s)))
})

test('observer does not seek out the hare and finishes active travel',()=>{
  const camera=director()
  const scene=observe(createWorld(0,0))
  camera.tick(1,0,scene)
  camera.tick(23,0,scene)
  assert.equal(camera.target,1)
  camera.manual(2)
  camera.resume()
  camera.tick(1,2,scene)
  const moving=hareLife.plan(0,0).find(a=>a.to)
  // Independent of hold length: every reconsideration waits for the bound.
  for(let i=0;i<90;i++){
    camera.tick(1,2,{...scene,seconds:moving.end-.7,hare:moving})
    assert.equal(camera.target,2)
  }
  // Once the hare rests, ordinary comparison resumes and the view changes.
  let left=false
  for(let i=0;i<120 && !left;i++){
    camera.tick(1,2,{...scene,hare:{kind:'rest'}})
    left=camera.target!==2
  }
  assert.ok(left)
})

test('restoring a save mid-outing reproduces position and posture',()=>{
  const world=advance(createWorld(0,0),25800)
  const scene=observe(world)
  assert.ok(scene.hare)
  hareLife.plan(3,75)
  assert.deepEqual(scene,observe(recover(JSON.stringify(world),null).world))
})

test('surf peaks at coast and foliage follows wind at the yard',()=>{
  const coast=levels(1,5,0)
  const yard=levels(2,5,0)
  assert.ok(coast[0]>yard[0] && coast[2]<yard[2])
  assert.ok(levels(2,5,1)[2]>yard[2])
})

test('wind carries a leaf into the pool with a continuous landing',()=>{
  let landings=0
  for(let i=0;i<28*50;i++){
    const leaf=wildlife(17,i).leaf
    if(!leaf || leaf.floating!==1) continue
    const touch=wildlife(17,i-1).leaf
    const before=wildlife(17,i-1.001).leaf
    assert.equal(touch.y,416)
    assert.ok(Math.abs(before.x-touch.x)<.1 && Math.abs(before.y-touch.y)<.1)
    assert.ok(touch.x>=715 && touch.x<=756)
    landings++
  }
  assert.ok(landings>0 && landings<50)
})

import {rainfall} from './rainfall.mjs'

test('showers remain bounded and continuous across schedule boundaries',()=>{
  for(const seed of [0,1,42,0xffffffff]){
    for(let t=0;t<86400;t+=240){
      const a=rainfall(seed,t-.001)
      const b=rainfall(seed,t+.001)
      for(const key of ['rain','damp']){
        assert.ok(a[key]>=0 && a[key]<=1)
        // Storm showers may overlap a boundary; the bound covers their slope.
        assert.ok(Math.abs(a[key]-b[key])<.001)
      }
    }
  }
})

test('a simulated day includes dry breaks, rain and lingering wet ground',()=>{
  let wet=0,dry=0,clearing=0
  for(let t=0;t<86400;t++){
    const {rain,damp}=rainfall(42,t)
    assert.ok(rain>=0 && rain<=1 && damp>=0 && damp<=1)
    if(rain) wet++
    else if(damp) clearing++
    else dry++
  }
  assert.ok(wet && dry && clearing)
})

test('rain influences safety while offline progress preserves the same animal',()=>{
  const world=advance(createWorld(0,0),109000)
  const scene=observe(world)
  assert.ok(scene.rain>.45 && scene.hare)
  assert.deepEqual(scene,observe(recover(JSON.stringify(world),null).world))
  assert.deepEqual(scene,observe(advance(advance(createWorld(0,0),45000),109000)))
  const wet=[],dry=[]
  for(let n=0;n<500;n++)for(const a of hareLife.plan(0,n)){
    if(!a.needs)continue
    const rain=rainfall(0,a.start).rain
    if(rain>.5)wet.push(a.needs.safety)
    if(rain===0)dry.push(a.needs.safety)
  }
  const mean=xs=>xs.reduce((a,b)=>a+b)/xs.length
  assert.ok(mean(wet)<mean(dry))
})

test('the pool dries after the shower and the rain channel falls silent',()=>{
  // Seed-0 moment re-surveyed for the synoptic weather model (was 99/125/255).
  const during=rainfall(0,100)
  const after=rainfall(0,126)
  assert.ok(during.rain>.8 && after.rain===0 && after.damp>.5)
  const gain=(state)=>levels(2,100,.5,state.rain,state.damp)[3]
  assert.ok(gain(during)>gain(after) && gain(after)>0)
  assert.equal(gain(rainfall(0,256)),0)
})

import {meadow,visitors,seasonFor} from './meadow.mjs'

test('three years of hourly seasonal values are bounded and smooth at winter rollover',()=>{
  for(const seed of [0,13,425,0xffffffff]){
    for(let t=0;t<86400*84;t+=3600){
      const {bloom,foliage,seedheads,winter}=meadow(seed,t)
      for(const n of [bloom,foliage,seedheads,winter]) assert.ok(n>=0 && n<=1)
    }
  }
  for(let seed=0;seed<50;seed++){
    for(let year=1;year<=10;year++){
      const t=(year*28-seed%7)*86400
      const a=meadow(seed,t-.001),b=meadow(seed,t+.001)
      for(const key of ['bloom','foliage','seedheads','winter'])
        assert.ok(Math.abs(a[key]-b[key])<1e-6)
    }
  }
})

test('patches flower asynchronously, vary by year and persist through offline catch-up',()=>{
  const day=86400000
  const initial=createWorld(0,0)
  const live=observe(advance(initial,7*day))
  assert.equal(new Set(live.plants.map(p=>p.bloom)).size,3)
  assert.notEqual(live.plants[0].bloom,meadow(0,35*86400).bloom)
  const {world}=recover(JSON.stringify(advance(initial,day)),null)
  assert.deepEqual(observe(advance(world,7*day)),live)
  assert.deepEqual(seasonFor(live,0,live.seconds).plants,live.plants)
})

test('pollinators respond to the hare, weather and flowers',()=>{
  const summer=meadow(0,7*86400)
  const calm=visitors(summer,0,0,0,null)
  const near=visitors(summer,0,0,0,{x:155,y:358})
  assert.ok(near[0].rise>calm[0].rise+20)
  assert.ok(visitors(summer,0,0,1,null)[0].opacity<calm[0].opacity)
  assert.equal(visitors(summer,0,.6,0,null).length,0)
  assert.equal(visitors(meadow(0,24*86400),0,0,0,null).length,0)
})

import {coastalSeason} from './woodland.mjs'

test('coastal keys use the approved summer painting and wrap continuously',()=>{
  for(const [day,name] of [[4,'spring'],[8,'fold'],[17,'autumn'],[24,'winter']]){
    assert.equal(coastalSeason(day).from,name)
    assert.equal(coastalSeason(day).mix,0)
    assert.equal(coastalSeason(day-.001).to,name)
    assert.ok(coastalSeason(day-.001).mix>.99999)
  }
  assert.deepEqual(coastalSeason(0),coastalSeason(28))
})

test('bounded excursions use safe edges, varied routes, pauses and grounded poses',()=>{
  const kinds=new Set(),routes=new Set()
  let quiet=0,longRest=0
  for(let n=0;n<1000;n++){
    const list=hareLife.plan(19,n)
    if(!list.length){quiet++;continue}
    assert.ok(list[0].hidden)
    assert.ok(list.at(-1).end<(n+1)*330)
    assert.ok(['west','east'].includes(list.at(-1).to.name))
    assert.equal(wildlife(19,list.at(-1).end).hare,null)
    routes.add(list.slice(1).map(a=>a.site.name).join())
    for(const [i,a] of list.entries()){
      if(a.hidden)continue
      kinds.add(a.kind)
      const prior=list[i-1]
      assert.equal(prior.end,a.start)
      if(!prior.hidden)assert.equal(prior.to??prior.site,a.site)
      if(a.to)assert.ok(clearRoute(a.site,a.to))
      const pose=hareLife.sample(19,(a.start+a.end)/2)
      assert.ok(Number.isFinite(pose.x+pose.y))
      if(a.kind==='dig')assert.ok(a.site.soil>0)
      if(a.kind==='hide')assert.ok(a.site.cover>.69)
      if(a.kind==='rest' && a.end-a.start>40)longRest++
      if(a.needs)assert.ok(Object.values(a.needs).every(v=>v>=0&&v<=1))
    }
  }
  assert.ok(quiet>50 && quiet<300 && longRest>0 && routes.size>400)
  assert.equal(kinds.size,10)
})

test('heron rests, dips and steps without raising both feet',()=>{
  let raised=0
  for(let t=0;t<500;t+=.1){
    const p=heronPose(t)
    assert.ok(p.liftA*p.liftB<1e-8)
    if(p.liftA>.1)raised++
  }
  assert.ok(raised && heronPose(15).dip>.9)
  assert.equal(heronPose(0).watch,0)
})

import {navigation,travelSeconds} from './navigation.mjs'
import {views} from './destinations.mjs'

test('every pair is a single trip, including future levels and unrelated landmarks',()=>{
  const catalog=[...views,{id:'future',level:4,landmark:'fold',scale:3.2,anchor:[400,220]},
    {id:'bay',level:2,landmark:'other',scale:1}]
  for(let from=0;from<catalog.length;from++)for(let to=0;to<catalog.length;to++){
    if(from===to)continue
    const nav=navigation(catalog)
    nav.advance(travelSeconds(catalog[0],catalog[from]),from)
    const frame=nav.advance(.1,to)
    assert.equal(nav.current,null)
    assert.equal(frame.from,from)
    assert.equal(frame.to,to)
    const a=catalog[from],b=catalog[to]
    const route=[a.id,b.id].sort().join('/')
    const surveyed=['grove/tapestry','grove/overview','coast/grove','ancientSpring/grove','coast/sunkenSanctuary']
    assert.equal(frame.aligned,surveyed.includes(route)||Boolean(a.landmark && a.landmark===b.landmark))
    let last=0
    while(nav.current===null){
      const f=nav.advance(.1,to)
      if(typeof f==='number')assert.equal(f,to)
      else{
        assert.ok(f.mix>last)
        last=f.mix
        assert.deepEqual([f.from,f.to],[from,to])
      }
    }
  }
})

test('quiet holds, readiness and discovery are independent of hierarchy',()=>{
  const scene=Object.freeze({seconds:0})
  const catalog=[{id:'one',appeal:1},{id:'two',appeal:0},{id:'three',appeal:2,ready:false}]
  const d=director(catalog)
  for(let i=0;i<300;i++)d.tick(1,0,scene)
  assert.equal(d.target,0)
  d.manual(2)
  assert.ok(d.automatic)
  catalog[2].ready=true
  d.tick(20,0,scene)
  assert.equal(d.target,2)
  d.tick(100,null,scene)
  assert.equal(d.target,2)
  d.tick(1,2,scene)
  catalog[0].appeal=5
  d.tick(10,2,scene)
  assert.equal(d.target,2)
  d.manual(0)
  assert.equal(d.target,0)
})

test('route changes use one interruption snapshot and never add a Coast sound peak',()=>{
  const nav=navigation()
  const first=nav.advance(travelSeconds(views[0],views[2])/2,2)
  const mixed=levels(first,5,0)
  assert.equal(mixed[0],(levels(0,5,0)[0]+levels(2,5,0)[0])/2)
  const redirect=nav.advance(.01,1)
  assert.ok(redirect.capture && redirect.interrupted)
  assert.equal(nav.advance(.01,1).capture,false)
  assert.equal(nav.advance(2,1),1)
})

test('automatic routes include skips, revisits and varied holds with no forced circuit',()=>{
  const routes=new Set()
  const jumps=new Set()
  let lingered=false
  for(let seed=0;seed<views.length**2;seed++){
    const world=createWorld(0,seed),d=director(),nav=navigation()
    let prior=0,route='',since=0
    for(let t=0;t<900;t++){
      const scene=Object.freeze(observe(advance(world,t*1000)))
      d.tick(1,nav.current,scene)
      nav.advance(1,d.target)
      if(d.target===prior)continue
      assert.ok(t-since>=16)
      lingered ||= t-since>45
      jumps.add(prior+'>'+d.target)
      prior=d.target
      since=t
      route+=prior
    }
    routes.add(route)
  }
  assert.ok(routes.size>=10 && lingered)
  // Hidden worlds open only from and return only to their parent or shoreline.
  let allowed=0
  for(const a of views)for(const b of views){
    const enters=(water,land)=>water.parent===land.id||water.shore===land.id
    if(a===b || (b.water && !enters(b,a)) || (a.water && !enters(a,b)))continue
    allowed++
  }
  assert.equal(jumps.size,allowed)
})

import {faceWash} from './hare-painter.mjs'

test('face wash advances at 1.25x and always enters and exits paws down',()=>{
  for(const tempo of [.75,.96,1,1.22]){
    for(let duration=4;duration<=13;duration+=.13){
      for(const t of [0,duration-.001]){
        assert.deepEqual(faceWash(t,duration,tempo),{from:3,to:3,mix:0})
      }
      for(let t=0;t<duration;t+=1/60){
        const p=faceWash(t,duration,tempo)
        assert.ok(p.mix>=0 && p.mix<=1 && Math.abs(p.from-p.to)<=1)
      }
    }
    for(const [t,pose] of [[.3,3],[1.08,4],[1.46,5],[1.76,4],[2.03,3]]){
      assert.equal(faceWash(t/(1.25*tempo),9,tempo).from,pose)
    }
  }
})

test('registered places resolve their parent and preserve the world across camera stops',()=>{
  const world=Object.freeze(createWorld(0,41))
  const scene=observe(world),nav=navigation()
  assert.equal(new Set(views.map(v=>v.id)).size,views.length)
  for(const [i,view] of views.entries()){
    if(view.level>1){
      const parent=views.find(v=>v.id===view.parent)
      if(view.id==='sunkenSanctuary')assert.equal(parent.id,'coast')
      else assert.equal(parent.level,view.level-1)
      assert.equal(parent.territory,view.territory)
    }
    if(view.offset!=null)assert.ok(view.offset+(view.span??800)<=1350)
    assert.ok(view.border && view.art)
    assert.ok(scene.environment.sites[view.climate??i])
    assert.equal(nav.advance(travelSeconds(views[nav.current],view),i),i)
  }
  assert.deepEqual(world,createWorld(0,41))
})
